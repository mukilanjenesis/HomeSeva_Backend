import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    console.log("🌱 Seeding Roles...");

    const roles = ['CUSTOMER', 'PROVIDER', 'ADMIN'];

    for (const name of roles) {
        await prisma.role.upsert({
            where: { name },
            update: {},
            create: {
                name,
                description: `${name} role`,
            },
        });

        console.log(`✅ Role inserted: ${name}`);
    }

    console.log("🎯 Roles seeding completed");
}

main()
    .catch((e) => {
        console.error("❌ Seed Error:", e);
        process.exit(1);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });