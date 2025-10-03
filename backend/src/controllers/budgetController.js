const {
  listBudgetsByMonth,
  upsertBudget,
  bulkSetBudgets,
} = require("../services/budgetService");

function parseYearMonth(req) {
  const year = parseInt(req.query.year || req.body.year, 10);
  const month = parseInt(req.query.month || req.body.month, 10);
  if (!year || !month || month < 1 || month > 12) {
    const err = new Error("Invalid year or month");
    err.status = 400;
    throw err;
  }
  return { year, month };
}

async function getBudgets(req, res) {
  try {
    const { id: userId } = req.user;
    const { year, month } = parseYearMonth(req);
    const withSpent = req.query.spent === "true";
    const budgets = await listBudgetsByMonth(userId, year, month, withSpent);
    res.json(budgets);
  } catch (e) {
    res
      .status(e.status || 500)
      .json({ error: e.message || "Failed to fetch budgets" });
  }
}

async function putBudget(req, res) {
  try {
    const { id: userId } = req.user;
    const { year, month } = parseYearMonth(req);
    const { categoryId, amount } = req.body;
    if (!categoryId || typeof amount !== "number" || amount < 0) {
      return res
        .status(400)
        .json({ error: "categoryId and non-negative amount required" });
    }
    const budget = await upsertBudget(
      userId,
      categoryId,
      year,
      month,
      Math.floor(amount)
    );
    res.json(budget);
  } catch (e) {
    res
      .status(e.status || 500)
      .json({ error: e.message || "Failed to save budget" });
  }
}

async function postBudgetsBulk(req, res) {
  try {
    const { id: userId } = req.user;
    const { year, month, entries } = req.body;
    if (!year || !month || !Array.isArray(entries)) {
      return res
        .status(400)
        .json({ error: "year, month, and entries array required" });
    }
    const data = await bulkSetBudgets(
      userId,
      parseInt(year, 10),
      parseInt(month, 10),
      entries
    );
    res.json(data);
  } catch (e) {
    res
      .status(e.status || 500)
      .json({ error: e.message || "Failed to save budgets" });
  }
}

module.exports = { getBudgets, putBudget, postBudgetsBulk };
