const express = require("express");
const cors = require("cors");

const authRoutes = require("./routes/authRoutes");
const categoryRoutes = require("./routes/categoryRoutes");
const budgetRoutes = require("./routes/budgetRoutes");
const expenseRoutes = require("./routes/expenseRoutes");

const app = express();
app.use(cors());
app.use(express.json());

app.use(authRoutes);
app.use("/categories", categoryRoutes);
app.use("/budgets", budgetRoutes);
app.use("/expenses", expenseRoutes);

module.exports = app;
