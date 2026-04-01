// Prisma CLI config (ESM)
// Prisma CLI config (ESM)
import "dotenv/config";

export default {
  schema: './prisma/schema.prisma',
  migrations: {
    path: './prisma/migrations',
    seed: 'tsx prisma/seed.ts',
  },
};
