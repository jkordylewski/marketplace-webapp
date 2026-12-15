import "dotenv/config";

import { PrismaPg } from "@prisma/adapter-pg";
import bcrypt from "bcrypt";

import { PrismaClient } from "../src/generated/prisma/client";

const adapter = new PrismaPg({ connectionString: process.env.DATABASE_URL });
const db = new PrismaClient({ adapter });

async function main() {
  const passwordHash = await bcrypt.hash("password123", 12);

  const alice = await db.user.upsert({
    where: { email: "alice@example.com" },
    update: {},
    create: { name: "Alice", email: "alice@example.com", passwordHash },
  });

  const bob = await db.user.upsert({
    where: { email: "bob@example.com" },
    update: {},
    create: { name: "Bob", email: "bob@example.com", passwordHash },
  });

  await db.listing.createMany({
    data: [
      {
        title: "Mid-century armchair",
        description: "Comfortable reupholstered armchair, light wear on the arms.",
        priceCents: 12000,
        category: "Furniture",
        condition: "GOOD",
        location: "Oakland, CA",
        images: [],
        ownerId: alice.id,
      },
      {
        title: "iPad Air (2022)",
        description: "64GB, space gray, includes case and charger. Great condition.",
        priceCents: 32000,
        category: "Electronics",
        condition: "LIKE_NEW",
        location: "Berkeley, CA",
        images: [],
        ownerId: alice.id,
      },
      {
        title: "Kids bike, 16-inch wheels",
        description: "Outgrown but still has a lot of life left. Minor scratches.",
        priceCents: 4000,
        category: "Other",
        condition: "FAIR",
        location: "Oakland, CA",
        images: [],
        ownerId: bob.id,
      },
      {
        title: "Free moving boxes",
        description: "About 15 boxes, various sizes, flattened and ready to go.",
        priceCents: 0,
        category: "Free",
        condition: "GOOD",
        location: "San Francisco, CA",
        images: [],
        ownerId: bob.id,
      },
    ],
    skipDuplicates: true,
  });

  console.log("Seeded users:", alice.email, bob.email, "(password: password123)");
}

main()
  .catch((error) => {
    console.error(error);
    process.exitCode = 1;
  })
  .finally(async () => {
    await db.$disconnect();
  });
