import bcrypt from "bcryptjs";
import { PrismaClient } from "@prisma/client";
const prisma = new PrismaClient();
async function main() {
 const email = process.env.ADMIN_EMAIL; const password = process.env.ADMIN_PASSWORD;
 if (!email || !password) throw new Error("Set ADMIN_EMAIL and ADMIN_PASSWORD before seeding.");
 const hash = password.startsWith("$2") ? password : await bcrypt.hash(password, 12);
 await prisma.$executeRaw`SELECT 1`;
 console.log(`Database is ready for manager ${email}. Store this password hash as ADMIN_PASSWORD: ${hash}`);
 console.log("Add manager-issued booking codes from the protected /admin dashboard after signing in.");
}
main().finally(() => prisma.$disconnect());
