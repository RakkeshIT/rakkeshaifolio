import { PrismaPg } from "@prisma/adapter-pg";
import { Pool } from "pg";
import { PrismaClient } from "@/generated/prisma/client";

const globalForPrisma = globalThis as unknown as {
  prisma?: PrismaClient;
  pgPool?: Pool;
};

function createPrismaClient(): PrismaClient {
  const connectionString = process.env.DATABASE_URL;

  if (!connectionString) {
    throw new Error(
      "DATABASE_URL environment variable is not set. Configure it in .env for local development or in Vercel Project Settings -> Environment Variables."
    );
  }

  const isProduction = process.env.NODE_ENV === "production";

  const pool =
    globalForPrisma.pgPool ??
    new Pool({
      connectionString,
      max: isProduction ? 5 : 10,
      idleTimeoutMillis: 30_000,
      connectionTimeoutMillis: 10_000,
      allowExitOnIdle: isProduction,
    });

  globalForPrisma.pgPool = pool;

  const adapter = new PrismaPg(pool);

  const client = new PrismaClient({
    adapter,
    log: isProduction ? ["error"] : ["warn", "error"],
  });

  globalForPrisma.prisma = client;

  return client;
}

export function getPrismaClient(): PrismaClient {
  return globalForPrisma.prisma ?? createPrismaClient();
}

export const prisma: PrismaClient = new Proxy({} as PrismaClient, {
  get(_target, prop) {
    const client = getPrismaClient();
    const value = Reflect.get(client, prop, client);
    return typeof value === "function" ? value.bind(client) : value;
  },
});

export default prisma;
