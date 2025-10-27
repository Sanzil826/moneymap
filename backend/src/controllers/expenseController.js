const {
  createExpense,
  listRecent,
  monthlyTotalsByCategory,
  listByMonth,
} = require("../services/expenseService");

async function postExpense(req, res) {
  try {
    const { id: userId } = req.user;
    const { categoryId, name, amount, date, description } = req.body;
    if (!categoryId || !name || typeof amount !== "number" || !date) {
      return res.status(400).json({
        error: "categoryId, name, amount (number), and date are required",
      });
    }
    const created = await createExpense(userId, {
      categoryId,
      name,
      amount,
      date,
      description,
    });
    res.status(201).json(created);
  } catch (e) {
    res.status(e.status || 500).json({ error: e.message, details: e.details });
  }
}

async function getRecent(req, res) {
  try {
    const { id: userId } = req.user;
    const limit = parseInt(req.query.limit || "10", 10);
    const items = await listRecent(userId, limit);
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch recent expenses" });
  }
}

async function getSummary(req, res) {
  try {
    const { id: userId } = req.user;
    const year = parseInt(req.query.year, 10);
    const month = parseInt(req.query.month, 10);
    if (!year || !month) {
      return res.status(400).json({ error: "year and month required" });
    }
    const data = await monthlyTotalsByCategory(userId, year, month);
    res.json(data);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch expense summary" });
  }
}

async function getByMonth(req, res) {
  try {
    const { id: userId } = req.user;
    const year = parseInt(req.query.year, 10);
    const month = parseInt(req.query.month, 10);
    if (!year || !month) {
      return res.status(400).json({ error: "year and month required" });
    }
    const items = await listByMonth(userId, year, month);
    res.json(items);
  } catch (e) {
    res.status(500).json({ error: "Failed to fetch expenses for month" });
  }
}

module.exports = { postExpense, getRecent, getSummary, getByMonth };
