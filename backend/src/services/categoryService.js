const prisma = require("../lib/prisma");
const { getIconForCategory } = require("../utils/iconMap");

async function listCategories(userId) {
  return prisma.category.findMany({
    where: { userId },
    orderBy: { createdAt: "asc" },
    select: { id: true, name: true, icon: true, createdAt: true },
  });
}

async function createCategory(userId, name) {
  if (!name || typeof name !== "string") {
    const err = new Error("Category name is required");
    err.status = 400;
    throw err;
  }

  const count = await prisma.category.count({ where: { userId } });
  if (count >= 10) {
    const err = new Error("Category limit reached (10)");
    err.status = 400;
    throw err;
  }

  const exists = await prisma.category.findFirst({ where: { userId, name } });
  if (exists) {
    const err = new Error("Category already exists");
    err.status = 409;
    throw err;
  }

  const icon = getIconForCategory(name);
  return prisma.category.create({
    data: { userId, name, icon },
    select: { id: true, name: true, icon: true, createdAt: true },
  });
}

async function deleteCategory(userId, id) {
  const cat = await prisma.category.findUnique({ where: { id } });
  if (!cat || cat.userId !== userId) {
    const err = new Error("Category not found");
    err.status = 404;
    throw err;
  }
  await prisma.category.delete({ where: { id } });
}

module.exports = { listCategories, createCategory, deleteCategory };
