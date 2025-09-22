const prisma = require("../lib/prisma");

async function listBudgetsByMonth(userId, year, month) {
  return prisma.budget.findMany({
    where: { userId, year, month },
    include: { category: true },
    orderBy: [{ category: { name: "asc" } }],
  });
}

async function upsertBudget(userId, categoryId, year, month, amount) {
  // Ensure category belongs to user
  const category = await prisma.category.findFirst({
    where: { id: categoryId, userId },
  });
  if (!category) {
    const err = new Error("Category not found");
    err.status = 404;
    throw err;
  }

  return prisma.budget.upsert({
    where: {
      userId_categoryId_year_month: { userId, categoryId, year, month },
    },
    update: { amount },
    create: { userId, categoryId, year, month, amount },
    include: { category: true },
  });
}

async function bulkSetBudgets(userId, year, month, entries) {
  // entries: [{categoryId, amount}]
  const results = [];
  for (const e of entries) {
    const res = await upsertBudget(userId, e.categoryId, year, month, e.amount);
    results.push(res);
  }
  return results;
}

module.exports = { listBudgetsByMonth, upsertBudget, bulkSetBudgets };
