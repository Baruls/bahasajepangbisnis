import { PrismaClient, Role } from "../src/generated/prisma";
import bcrypt from "bcryptjs";
import { toSlug } from "../src/lib/slug";

const prisma = new PrismaClient();

const topics = [
  { title: "Topik 1", titleJa: "トピック1", color: "#1B84CC" },
  { title: "Topik 2", titleJa: "トピック2", color: "#D96470" },
  { title: "Topik 3", titleJa: "トピック3", color: "#8F668B" },
  { title: "Topik 4", titleJa: "トピック4", color: "#18B5B2" },
  { title: "Topik 5", titleJa: "トピック5", color: "#28A370" },
  { title: "Topik 6", titleJa: "トピック6", color: "#4A6FA9" },
  { title: "Topik 7", titleJa: "トピック7", color: "#4C8EE2" },
];

async function main() {
  const passwordHash = await bcrypt.hash("Admin123!", 10);
  const testerPasswordHash = await bcrypt.hash("test123", 10);

  const admin = await prisma.user.upsert({
    where: { email: "admin@pbj.local" },
    update: {},
    create: {
      email: "admin@pbj.local",
      username: "admin",
      passwordHash,
      firstName: "PBJ",
      lastName: "Admin",
      role: Role.ADMIN,
      country: "Indonesia",
      city: "Jakarta",
    },
  });

  await prisma.user.upsert({
    where: { username: "tester123" },
    update: {
      email: "tester123@pbj.local",
      passwordHash: testerPasswordHash,
      firstName: "Tester",
      lastName: "User",
      role: Role.ADMIN,
    },
    create: {
      email: "tester123@pbj.local",
      username: "tester123",
      passwordHash: testerPasswordHash,
      firstName: "Tester",
      lastName: "User",
      role: Role.ADMIN,
      country: "Indonesia",
      city: "Jakarta",
    },
  });

  for (const [index, topic] of topics.entries()) {
    const slug = toSlug(topic.title);
    await prisma.module.upsert({
      where: { slug },
      update: {
        titleJa: topic.titleJa,
        heroColor: topic.color,
      },
      create: {
        title: topic.title,
        titleJa: topic.titleJa,
        slug,
        description:
          "Materi pembelajaran bisnis Jepang berbasis gambar, latihan pengucapan, dan kuis singkat.",
        heroColor: topic.color,
        coverImage:
          "https://images.unsplash.com/photo-1540959733332-eab4deabeeaf?auto=format&fit=crop&w=1000&q=80",
        isPublished: true,
        authorId: admin.id,
        sections: {
          create: [
            {
              sectionOrder: 1,
              heading: "Visual Materi",
              imageUrl:
                "https://images.unsplash.com/photo-1536098561742-ca998e48cbcc?auto=format&fit=crop&w=1200&q=80",
              contentText:
                "Perhatikan contoh percakapan bisnis pada visual. Fokus pada salam pembuka, perkenalan, dan penutupan.",
              audioText:
                "Hajimemashite. Watashi wa Sinta desu. Douzo yoroshiku onegaishimasu.",
            },
          ],
        },
        quizzes: {
          create: [
            {
              quizOrder: 1,
              question: `Bagaimana salam bisnis formal pada ${topic.title}?`,
              answer: "Gunakan: Hajimemashite. Douzo yoroshiku onegaishimasu.",
            },
            {
              quizOrder: 2,
              question: "Apa arti yoroshiku onegaishimasu dalam konteks bisnis?",
              answer: "Ungkapan sopan saat memperkenalkan diri dan meminta kerja sama.",
            },
          ],
        },
      },
    });

    console.log(`Seeded ${index + 1}/${topics.length}: ${topic.title}`);
  }
}

main()
  .then(async () => {
    await prisma.$disconnect();
  })
  .catch(async (error) => {
    console.error(error);
    await prisma.$disconnect();
    process.exit(1);
  });
