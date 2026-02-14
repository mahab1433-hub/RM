require('dotenv').config()
const { PrismaClient } = require('@prisma/client')

const prisma = new PrismaClient({
    datasourceUrl: process.env.DATABASE_URL
})

const initialMaterials = [
    { id: 'RM-TIO2-001', barcode: '8901234567890', name: 'Titanium Dioxide Rutile', category: 'Pigment', stock: 1250, unit: 'kg', minLimit: 500, criticalLimit: 200, status: 'good', image: 'https://images.unsplash.com/photo-1535050804459-05553a40237f?auto=format&fit=crop&q=80&w=200&h=200' },
    { id: 'RM-EPX-002', barcode: '8901234567891', name: 'Epoxy Resin E-05', category: 'Resin', stock: 45, unit: 'kg', minLimit: 50, criticalLimit: 15, status: 'low', image: 'https://images.unsplash.com/photo-1583002237989-22a30b561c27?auto=format&fit=crop&q=80&w=200&h=200' },
    { id: 'RM-SOL-003', barcode: '8901234567892', name: 'Solvent Naptha 100', category: 'Solvent', stock: 2000, unit: 'L', minLimit: 500, criticalLimit: 150, status: 'good' },
    { id: 'RM-PIG-004', barcode: '8901234567893', name: 'Phthalocyanine Blue', category: 'Pigment', stock: 10, unit: 'kg', minLimit: 20, criticalLimit: 5, status: 'critical' },
    { id: 'RM-ADD-005', barcode: '8901234567894', name: 'Anti-Settling Agent', category: 'Additives', stock: 850, unit: 'kg', minLimit: 200, criticalLimit: 50, status: 'good' },
    { id: 'RM-EXT-006', barcode: '8901234567895', name: 'Calcined Kaolin', category: 'Extenders', stock: 3200, unit: 'kg', minLimit: 1000, criticalLimit: 300, status: 'good' },
    { id: 'RM-MEC-007', barcode: '8901234567896', name: 'MEK (Methyl Ethyl Ketone)', category: 'Solvent', stock: 180, unit: 'L', minLimit: 200, criticalLimit: 50, status: 'low' },
    { id: 'RM-CAT-008', barcode: '8901234567897', name: 'Curing Agent H-10', category: 'Hardener', stock: 95, unit: 'kg', minLimit: 50, criticalLimit: 15, status: 'good' },
];

async function main() {
    console.log('Start seeding...')
    for (const m of initialMaterials) {
        const material = await prisma.material.upsert({
            where: { id: m.id },
            update: {},
            create: m,
        })
        console.log(`Created material with id: ${material.id}`)
    }
    console.log('Seeding finished.')
}

main()
    .catch((e) => {
        console.error(e)
        process.exit(1)
    })
    .finally(async () => {
        await prisma.$disconnect()
    })
