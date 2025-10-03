const prisma = require("../lib/prisma");

async function listBudgetsByMonth(userId, year, month, withSpent = false) {
  const budgets = await prisma.budget.findMany({
    where: { userId, year, month },
    include: { category: true },
    orderBy: [{ category: { name: "asc" } }],
  });
  if (!withSpent) return budgets;
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  // aggregate expenses grouped by categoryId for this month
  const grouped = await prisma.expense.groupBy({
    by: ["categoryId"],
    where: { userId, date: { gte: start, lte: end } },
    _sum: { amount: true },
  });
  const spentMap = new Map();
  grouped.forEach((g) => spentMap.set(g.categoryId, g._sum.amount || 0));
  return budgets.map((b) => ({
    ...b,
    spent: spentMap.get(b.categoryId) || 0,
  }));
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
