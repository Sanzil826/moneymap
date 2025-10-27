const express = require("express");
const { verifyToken } = require("../middleware/auth");
const {
  postExpense,
  getRecent,
  getSummary,
  getByMonth,
} = require("../controllers/expenseController");

const router = express.Router();
router.use(verifyToken);

router.post("/", postExpense);
router.get("/recent", getRecent);
router.get("/summary", getSummary);
router.get("/", getByMonth);

module.exports = router;
