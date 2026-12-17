import { HeroPage, PrismaClient } from '@prisma/client';
import 'dotenv/config';

const prisma = new PrismaClient();

const defaults = [
  {
    page: HeroPage.HOME,
    eyebrow: null,
    title: 'Better Farming',
    highlightedText: 'Starts Here',
    description: 'Quality agricultural products and trusted farming solutions — all in one place.',
    desktopImage: '/uploads/banners/agriera_home_banner_1.png',
    mobileImage: null,
    imageAlt: 'Farmer working in a green agricultural field',
    primaryButtonText: 'Shop Products',
    primaryButtonLink: '/products',
    secondaryButtonText: 'Explore Services',
    secondaryButtonLink: '/services',
    overlayOpacity: 0,
  },
  {
    page: HeroPage.ABOUT,
    eyebrow: 'ABOUT AgriEra',
    title: 'Growing Better,',
    highlightedText: 'Together',
    description: 'We help farmers access trusted agricultural products, expert guidance and practical solutions for healthier crops and better yields.',
    desktopImage: '/uploads/banners/about-hero-farmer-plant.png',
    mobileImage: null,
    imageAlt: 'Farmer holding a healthy young crop',
    primaryButtonText: 'Explore Our Products',
    primaryButtonLink: '/products',
    secondaryButtonText: null,
    secondaryButtonLink: null,
    overlayOpacity: 0,
  },
  {
    page: HeroPage.SERVICES,
    eyebrow: 'EXPERT FARMING SERVICES',
    title: 'Practical Solutions',
    highlightedText: 'for Better Farming',
    description: 'From soil health to crop protection, our agriculture experts provide the right guidance and on-field support for every stage of your farm.',
    desktopImage: '/uploads/banners/services-hero-expert-tablet.png',
    mobileImage: null,
    imageAlt: 'Agriculture expert inspecting crops with tablet',
    primaryButtonText: 'Book a Consultation',
    primaryButtonLink: null,
    secondaryButtonText: 'Talk to an Expert',
    secondaryButtonLink: null,
    overlayOpacity: 0,
  },
  {
    page: HeroPage.PRODUCTS,
    eyebrow: 'AgriEra',
    title: 'Trusted Products for',
    highlightedText: 'Better Crops',
    description: 'Explore genuine crop nutrition, protection and growth solutions selected by agriculture experts.',
    desktopImage: '/uploads/banners/agri-era-products-banner.jpeg',
    mobileImage: null,
    imageAlt: 'Genuine agricultural products',
    primaryButtonText: 'Find Products',
    primaryButtonLink: '/products',
    secondaryButtonText: null,
    secondaryButtonLink: null,
    overlayOpacity: 0,
  },
];

async function main() {
  for (const data of defaults) {
    const existing = await prisma.heroBanner.findFirst({ where: { page: data.page } });
    if (!existing) {
      await prisma.heroBanner.create({
        data: { ...data, sortOrder: 0, isActive: true, autoplayDuration: 5000 },
      });
      console.log(`Created ${data.page} hero banner.`);
    } else {
      console.log(`Skipped ${data.page} hero banner (already exists).`);
    }
  }
}
main().finally(() => prisma.$disconnect());
