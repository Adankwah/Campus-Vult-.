import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  const adminPassword = await bcrypt.hash('Admin@12345', 12);
  await prisma.user.upsert({
    where: { email: 'admin@campusvault.edu' },
    update: {},
    create: {
      name: 'System Administrator',
      email: 'admin@campusvault.edu',
      password: adminPassword,
      role: 'ADMIN',
      storageLimitBytes: BigInt(10 * 1024 * 1024 * 1024),
    },
  });

  const categories = [
    { name: 'Lecture Notes', icon: 'book-open' },
    { name: 'Assignments', icon: 'clipboard-list' },
    { name: 'Presentations', icon: 'presentation' },
    { name: 'Past Questions', icon: 'file-question' },
    { name: 'Research Papers', icon: 'graduation-cap' },
    { name: 'Other', icon: 'folder' },
  ];

  for (const c of categories) {
    await prisma.category.upsert({ where: { name: c.name }, update: {}, create: c });
  }

  console.log('Seed complete. Admin login: admin@campusvault.edu / Admin@12345');
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
