import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

const badges = [
  { name: "Helpful Human", description: "Earned your first 50 XP", minXP: 50 },
  { name: "Reviewer", description: "Reached 200 XP reviewing resumes", minXP: 200 },
  { name: "ATS Expert", description: "Reached 500 XP", minXP: 500 },
  { name: "Resume Mentor", description: "Reached 1000 XP", minXP: 1000 },
  { name: "Career Coach", description: "Reached 2500 XP", minXP: 2500 },
  { name: "Top 1%", description: "Reached 5000 XP", minXP: 5000 },
];

async function main() {
  for (const b of badges) {
    await prisma.badge.upsert({
      where: { name: b.name },
      update: { description: b.description, minXP: b.minXP },
      create: b,
    });
  }
  console.log(`Seeded ${badges.length} badges.`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
