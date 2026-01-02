const { PrismaClient } = require('@prisma/client');
const bcrypt = require('bcryptjs');

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Starting database seed...');

  // Create a test user
  const hashedPassword = await bcrypt.hash('password123', 10);
  
  const user = await prisma.user.upsert({
    where: { email: 'test@example.com' },
    update: {},
    create: {
      email: 'test@example.com',
      username: 'testuser',
      password: hashedPassword,
    },
  });

  console.log('✅ Created test user:', user);

  // Create a test wallet for the user
  const wallet = await prisma.wallet.upsert({
    where: { address: '0x1234567890123456789012345678901234567890' },
    update: {},
    create: {
      userId: user.id,
      address: '0x1234567890123456789012345678901234567890',
      blockchain: 'ethereum',
      encryptedKey: 'encrypted_private_key_here',
      isActive: true,
    },
  });

  console.log('✅ Created test wallet:', wallet);

  console.log('🎉 Database seed completed successfully!');
}

main()
  .catch((e) => {
    console.error('❌ Error during seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
