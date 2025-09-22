const express = require("express");
const { verifyToken } = require("../middleware/auth");
const {
  getBudgets,
  putBudget,
  postBudgetsBulk,
} = require("../controllers/budgetController");

const router = express.Router();

router.use(verifyToken);

// GET /budgets?year=2025&month=9
router.get("/", getBudgets);

// PUT /budgets  { year, month, categoryId, amount }
router.put("/", putBudget);

// POST /budgets/bulk { year, month, entries: [{categoryId, amount}] }
router.post("/bulk", postBudgetsBulk);

module.exports = router;
