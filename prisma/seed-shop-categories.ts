import { PrismaClient } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

const DEFAULT_SHOP_CATEGORIES = [
  {
    name: 'Organic Farming',
    imageUrl: '/uploads/shop_by_categories/agri-era-natural-pest-repellent-bottle-clean.png',
    redirectUrl: '/products?category=organic-farming',
    displayOrder: 1,
    isActive: true,
  },
  {
    name: 'Chemical',
    imageUrl: '/uploads/shop_by_categories/agri-era-chemical-products.png',
    redirectUrl: '/products?category=chemical',
    displayOrder: 2,
    isActive: true,
  },
  {
    name: 'Traps',
    imageUrl: '/uploads/shop_by_categories/agri-era-traps.png',
    redirectUrl: '/products?category=traps',
    displayOrder: 3,
    isActive: true,
  },
  {
    name: 'Seedlings',
    imageUrl: '/uploads/shop_by_categories/seedlings.png',
    redirectUrl: '/products?category=seedlings',
    displayOrder: 4,
    isActive: true,
  },
  {
    name: 'Seeds',
    imageUrl: '/uploads/shop_by_categories/seeds.png',
    redirectUrl: '/products?category=seeds',
    displayOrder: 5,
    isActive: true,
  },
  {
    name: 'Farm Equipment',
    imageUrl: '/uploads/shop_by_categories/farm-equipment.png',
    redirectUrl: '/products?category=farm-equipment',
    displayOrder: 6,
    isActive: true,
  },
];

async function main() {
  for (const item of DEFAULT_SHOP_CATEGORIES) {
    const existing = await prisma.shopCategory.findFirst({
      where: {
        OR: [
          { name: { equals: item.name, mode: 'insensitive' } },
          { redirectUrl: item.redirectUrl },
        ],
      },
    });
    if (!existing) {
      await prisma.shopCategory.create({ data: item });
      console.log(`Created shop category: ${item.name}`);
    } else {
      console.log(`Skipped shop category (already exists): ${item.name}`);
    }
  }
}

main()
  .catch((err) => {
    console.error('Shop categories seed failed:', err);
    process.exitCode = 1;
  })
  .finally(() => prisma.$disconnect());
