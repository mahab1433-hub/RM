const { PrismaClient } = require('@prisma/client');
const dotenv = require('dotenv');
dotenv.config();

const prisma = new PrismaClient();

async function main() {
    console.log('Seeding...');
    try {
        const material = await prisma.material.upsert({
            where: { barcode: 'blue-paint-qr' },
            update: {},
            create: {
                id: 'RM-BLUE-PAINT',
                barcode: 'blue-paint-qr',
                name: 'Blue Paint',
                category: 'Raw Material',
                stock: 100,
                unit: 'L',
                minLimit: 20,
                criticalLimit: 10,
                status: 'good',
                price: 25.50,
            },
        });
        console.log('Seeded Blue Paint:', material);
    } catch (e) {
        console.error('Error seeding Blue Paint:', e);
    }

    try {
        const material2 = await prisma.material.upsert({
            where: { barcode: 'Blue Paint' },
            update: {},
            create: {
                id: 'RM-BLUE-PAINT-TEXT',
                barcode: 'Blue Paint',
                name: 'Blue Paint (Text QR)',
                category: 'Raw Material',
                stock: 50,
                unit: 'L',
                minLimit: 10,
                criticalLimit: 5,
                status: 'good',
                price: 25.50
            },
        });
        console.log('Seeded Blue Paint (Text):', material2);
    } catch (e) {
        console.log("Blue Paint Text variant might already exist or conflict");
    }
}

main()
    .catch((e) => {
        console.error(e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
