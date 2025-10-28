/* eslint-disable no-undef */
import { PrismaClient } from "@prisma/client";
import { logConsole } from "../utils/log.console.js";
import { logError } from "../utils/log.error.js";

let prisma;

if (!global.prisma) {
  prisma = new PrismaClient({
    log:
      process.env.NODE_ENV === "development"
        ? [
            { emit: "event", level: "query" },
            { emit: "event", level: "error" },
            { emit: "event", level: "warn" },
            { emit: "event", level: "info" },
          ]
        : [
            { emit: "event", level: "error" },
            { emit: "event", level: "warn" },
          ],
  });

  // Event listeners
  if (process.env.NODE_ENV === "development") {
    prisma.$on("query", (e) => {
      logConsole(`Query: ${e.query}`);
      logConsole(`Params: ${e.params}`);
      logConsole(`Duration: ${e.duration}ms`);
    });
  }

  prisma.$on("error", (e) => {
    logError(`Prisma Error: ${e.message}`);
  });

  prisma.$on("warn", (e) => {
    logConsole(`Prisma Warning: ${e.message}`);
  });

  global.prisma = prisma;
} else {
  prisma = global.prisma;
}

export default prisma;
