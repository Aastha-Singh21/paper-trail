import { PrismaClient } from "@prisma/client";

// Reuse one client while Next.js reloads files in development.
const saved = globalThis as unknown as { db?: PrismaClient };
export const db = saved.db ?? (saved.db = new PrismaClient());
