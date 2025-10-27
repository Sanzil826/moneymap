const prisma = require("../lib/prisma");

async function getMonthlyBudgetAmount(userId, categoryId, year, month) {
  const b = await prisma.budget.findUnique({
    where: {
      userId_categoryId_year_month: { userId, categoryId, year, month },
    },
  });
  return b ? b.amount : 0;
}

async function getMonthlySpent(userId, categoryId, year, month) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  const agg = await prisma.expense.aggregate({
    where: { userId, categoryId, date: { gte: start, lte: end } },
    _sum: { amount: true },
  });
  return agg._sum.amount || 0;
}

async function createExpense(
  userId,
  { categoryId, name, amount, date, description }
) {
  const cat = await prisma.category.findFirst({
    where: { id: categoryId, userId },
  });
  if (!cat) {
    const e = new Error("Category not found");
    e.status = 404;
    throw e;
  }
  const d = new Date(date);
  const year = d.getFullYear();
  const month = d.getMonth() + 1;
  const budgetAmount = await getMonthlyBudgetAmount(
    userId,
    categoryId,
    year,
    month
  );
  const spent = await getMonthlySpent(userId, categoryId, year, month);
  const nextTotal = spent + Math.max(0, Math.floor(amount));
  if (budgetAmount > 0 && nextTotal > budgetAmount) {
    const e = new Error("Expense exceeds monthly budget for this category");
    e.status = 400;
    e.details = { budgetAmount, spent, nextTotal };
    throw e;
  }
  return prisma.expense.create({
    data: {
      userId,
      categoryId,
      name,
      amount: Math.max(0, Math.floor(amount)),
      date: d,
      description,
    },
  });
}

async function listRecent(userId, limit = 10) {
  return prisma.expense.findMany({
    where: { userId },
    orderBy: { date: "desc" },
    take: limit,
    include: { category: true },
  });
}

async function monthlyTotalsByCategory(userId, year, month) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  const rows = await prisma.expense.groupBy({
    by: ["categoryId"],
    where: { userId, date: { gte: start, lte: end } },
    _sum: { amount: true },
  });
  return rows.map((r) => ({
    categoryId: r.categoryId,
    total: r._sum.amount || 0,
  }));
}

async function listByMonth(userId, year, month) {
  const start = new Date(year, month - 1, 1);
  const end = new Date(year, month, 0, 23, 59, 59, 999);
  return prisma.expense.findMany({
    where: { userId, date: { gte: start, lte: end } },
    orderBy: { date: "desc" },
    include: { category: true },
  });
}

module.exports = {
  createExpense,
  listRecent,
  monthlyTotalsByCategory,
  listByMonth,
};
