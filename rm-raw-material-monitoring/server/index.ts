import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';
import dotenv from 'dotenv';

dotenv.config();

const prisma = new PrismaClient({
    datasources: {
        db: {
            url: process.env.DATABASE_URL
        }
    }
});
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// --- Materials Endpoints ---

// Get all materials
app.get('/api/materials', async (req, res) => {
    try {
        const materials = await prisma.material.findMany();
        res.json(materials);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch materials' });
    }
});

// Get single material by ID
app.get('/api/materials/:id', async (req, res) => {
    const { id } = req.params;
    try {
        let material = await prisma.material.findUnique({ where: { id } });

        // If not found by ID, try finding by barcode (assuming barcode is unique)
        if (!material) {
            material = await prisma.material.findUnique({ where: { barcode: id } });
        }

        if (!material) return res.status(404).json({ error: 'Material not found' });

        res.json(material);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch material' });
    }
});

// Update stock
app.post('/api/materials/:id/stock', async (req, res) => {
    const { id } = req.params;
    const { amount, type, user } = req.body; // type: 'inward' | 'outward'

    try {
        const material = await prisma.material.findUnique({ where: { id } });
        if (!material) return res.status(404).json({ error: 'Material not found' });

        const newStock = type === 'inward' ? material.stock + amount : material.stock - amount;

        // Determine new status
        let newStatus = 'good';
        if (newStock <= material.criticalLimit) newStatus = 'critical';
        else if (newStock <= material.minLimit) newStatus = 'low';

        // Update Material
        const updatedMaterial = await prisma.material.update({
            where: { id },
            data: { stock: newStock, status: newStatus }
        });

        // Record Transaction
        const transaction = await prisma.transaction.create({
            data: {
                id: `TRX-${Date.now()}`,
                materialId: id,
                materialName: material.name,
                type,
                quantity: amount,
                user: user || 'Unknown',
                timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })
            }
        });

        // Create Alert if status changed to low/critical
        if (newStatus !== material.status && (newStatus === 'low' || newStatus === 'critical')) {
            await prisma.alert.create({
                data: {
                    type: newStatus === 'critical' ? 'critical' : 'warning',
                    title: newStatus === 'critical' ? 'Critical Stock Level' : 'Low Stock Warning',
                    message: `${material.name} stock has fallen to ${newStock} ${material.unit}.`,
                    time: 'Just now',
                    emailSent: newStatus === 'critical'
                }
            });
        }

        res.json({ material: updatedMaterial, transaction });
    } catch (error) {
        console.error(error);
        res.status(500).json({ error: 'Failed to update stock' });
    }
});

// Update Limits
app.put('/api/materials/:id/limits', async (req, res) => {
    const { id } = req.params;
    const { minLimit, criticalLimit } = req.body;

    try {
        const material = await prisma.material.findUnique({ where: { id } });
        if (!material) return res.status(404).json({ error: 'Material not found' });

        let newStatus = 'good';
        if (material.stock <= criticalLimit) newStatus = 'critical';
        else if (material.stock <= minLimit) newStatus = 'low';

        const updatedMaterial = await prisma.material.update({
            where: { id },
            data: { minLimit, criticalLimit, status: newStatus }
        });

        res.json(updatedMaterial);
    } catch (error) {
        res.status(500).json({ error: 'Failed to update limits' });
    }
});

// --- Alerts Endpoints ---

app.get('/api/alerts', async (req, res) => {
    try {
        const alerts = await prisma.alert.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(alerts);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch alerts' });
    }
});

app.post('/api/alerts/:id/acknowledge', async (req, res) => {
    const { id } = req.params;
    try {
        await prisma.alert.delete({ where: { id: parseInt(id) } });
        res.json({ success: true });
    } catch (error) {
        res.status(500).json({ error: 'Failed to acknowledge alert' });
    }
});

// --- Transactions Endpoints ---

app.get('/api/transactions', async (req, res) => {
    try {
        const transactions = await prisma.transaction.findMany({
            orderBy: { createdAt: 'desc' }
        });
        res.json(transactions);
    } catch (error) {
        res.status(500).json({ error: 'Failed to fetch transactions' });
    }
});

app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
