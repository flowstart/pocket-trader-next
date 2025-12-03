
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
    const user = await prisma.user.findFirst({
        select: {
            id: true,
            name: true,   // This should work if schema is updated
            avatar: true, // This should work if schema is updated
            email: true,
        },
    });
    console.log('Successfully fetched user:', user);
}

main()
    .catch((e) => {
        console.error('Error:', e.message);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
