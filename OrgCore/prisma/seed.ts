import { PrismaClient, UnitType } from "@prisma/client";

const prisma = new PrismaClient();

async function main(): Promise<void> {
  const existingRoot = await prisma.organizationalUnit.findFirst({
    where: { parentId: null },
  });

  if (existingRoot) {
    console.log(
      `Seed skipped: root already exists (${existingRoot.name}, ${existingRoot.id}).`
    );
    return;
  }

  const root = await prisma.organizationalUnit.create({
    data: {
      name: "Gerencia General",
      type: UnitType.GERENCIA,
      parentId: null,
      isActive: true,
    },
  });

  console.log(`Seed complete: created root unit ${root.name} (${root.id}).`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
