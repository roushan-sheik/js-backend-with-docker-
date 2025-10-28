import { defineConfig } from "@prisma/config";
import "dotenv/config";

export default defineConfig({
  schema: "./prisma/schema/schema.prisma",
  datasources: {
    db: {
      // eslint-disable-next-line no-undef
      url: process.env.DATABASE_URL,
    },
  },
});
