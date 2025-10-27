import React, { useEffect, useMemo, useState } from "react";
import RecentExpensesTable from "./Components/RecentExpenseTable"; // Corrected import
import ExpenseCharts from "./Components/ExpenseCharts";
import exportMonthlyReport from "./utils/exportPdf";
import "./Styles/Utility.css";
import "./Styles/HomeStyle.css";

function monthLabel(year, month) {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}

function Home() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const token = useMemo(() => localStorage.getItem("token"), []);
  const [recent, setRecent] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [recentError, setRecentError] = useState("");
  // Budget state
  const [budgetData, setBudgetData] = useState([]);
  const [budgetLoading, setBudgetLoading] = useState(false);
  const [budgetError, setBudgetError] = useState("");

  const totalBudget = React.useMemo(
    () => budgetData.reduce((s, b) => s + (b.amount || 0), 0),
    [budgetData]
  );
  const totalSpent = React.useMemo(
    () => budgetData.reduce((s, b) => s + (b.spent || 0), 0),
    [budgetData]
  );
  const remaining = Math.max(0, totalBudget - totalSpent);
  const usedPercent =
    totalBudget > 0
      ? Math.min(100, Math.round((totalSpent / totalBudget) * 100))
      : 0;
  const barPercent = Math.min(100, Math.max(0, usedPercent));

  function formatDate(d) {
    try {
      return new Date(d).toLocaleDateString();
    } catch (e) {
      return d;
    }
  }

  function isSameMonth(d1, d2) {
    return (
      d1.getFullYear() === d2.getFullYear() && d1.getMonth() === d2.getMonth()
    );
  }

  function fetchRecent() {
    if (!token) return;
    setRecentLoading(true);
    setRecentError("");
    fetch("http://localhost:8081/expenses/recent?limit=10", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => {
        const now = new Date();
        const filtered = (data || []).filter((e) =>
          isSameMonth(new Date(e.date), now)
        );
        setRecent(filtered);
      })
      .catch(() => setRecentError("Failed to load recent transactions"))
      .finally(() => setRecentLoading(false));
  }

  function fetchBudgets() {
    if (!token) return;
    setBudgetLoading(true);
    setBudgetError("");
    fetch(
      `http://localhost:8081/budgets?year=${year}&month=${month}&spent=true`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setBudgetData(data))
      .catch(() => setBudgetError("Failed to load budgets"))
      .finally(() => setBudgetLoading(false));
  }

  useEffect(() => {
    fetchRecent();
    fetchBudgets();
    const handler = () => fetchRecent();
    window.addEventListener("expense:added", handler);
    return () => window.removeEventListener("expense:added", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);
  async function handleExport() {
    try {
      await exportMonthlyReport(year, month, token);
    } catch (e) {
      console.error(e);
      alert("Export failed: " + (e.message || e));
    }
  }

  return (
    <div className="main-content">
      <div className="export-section top-action-bar">
        <div>
          <button className="btn btn-primary" onClick={handleExport}>
            <i className="fa-solid fa-file-export"></i>
            <span>Export PDF</span>
          </button>
        </div>
        <div style={{ color: "#fff", textAlign: "right" }}>
          <div style={{ fontWeight: "bold", fontSize: 16 }}>
            {monthLabel(year, month)}
          </div>
        </div>
      </div>
      <div className="remaining-budget">
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: 24,
            width: "100%",
          }}
        >
          <div
            style={{
              flex: "0 0 50%",
              display: "flex",
              flexDirection: "column",
              gap: 4,
            }}
          >
            {budgetLoading && (
              <span style={{ fontSize: "0.7rem", color: "#888" }}>
                Loading budget...
              </span>
            )}
            {budgetError && (
              <span style={{ fontSize: "0.7rem", color: "#ff8686" }}>
                {budgetError}
              </span>
            )}
            {!budgetLoading && !budgetError && totalBudget === 0 && (
              <span style={{ fontSize: "0.75rem", color: "#888" }}>
                No budgets set this month
              </span>
            )}
            {!budgetLoading && !budgetError && totalBudget > 0 && (
              <div
                style={{
                  display: "flex",
                  flexWrap: "wrap",
                  gap: 16,
                  fontSize: "0.8rem",
                }}
              >
                <div
                  style={{ display: "flex", gap: 4, alignItems: "baseline" }}
                >
                  <span style={{ color: "#ccc" }}>Spent</span>
                  <strong
                    style={{
                      color: usedPercent >= 80 ? "#ff8686" : "#ffd600",
                    }}
                  >
                    Rs.{totalSpent}
                  </strong>
                </div>
                <div
                  style={{ display: "flex", gap: 4, alignItems: "baseline" }}
                >
                  <span style={{ color: "#ccc" }}>Remaining</span>
                  <strong
                    style={{
                      color:
                        remaining <= 0.8 * totalBudget ? "#ff8686" : "#9fe6a0",
                    }}
                  >
                    Rs.{remaining}
                  </strong>
                </div>
              </div>
            )}
          </div>
          <div style={{ flex: "0 0 50%" }}>
            {totalBudget > 0 && !budgetLoading && !budgetError ? (
              <div
                style={{
                  width: "95%",
                  background: "#2a2a2a",
                  borderRadius: 10,
                  height: 22,
                  overflow: "hidden",
                  position: "relative",
                  boxShadow: "0 0 0 1px #333 inset",
                }}
              >
                <div
                  style={{
                    width: barPercent + "%",
                    height: "100%",
                    background: barPercent >= 80 ? "#ea4235" : "#fff",
                    transition: "width 0.4s",
                    borderRadius: barPercent >= 80 ? 10 : "10px 0 0 10px",
                  }}
                />
                <div
                  style={{
                    position: "absolute",
                    inset: 0,
                    display: "flex",
                    alignItems: "center",
                    justifyContent: "center",
                    fontSize: "0.7rem",
                    fontWeight: 600,
                    color: "#fff",
                    textShadow: "0 1px 2px #000",
                  }}
                >
                  {usedPercent}%
                </div>
              </div>
            ) : (
              <div
                style={{
                  width: "100%",
                  background: "#2a2a2a",
                  borderRadius: 10,
                  height: 22,
                  opacity: 0.4,
                }}
              />
            )}
          </div>
        </div>
      </div>
      <div className="recent-transactions">
        <h3>Recent Transactions</h3>
        <div className="table-area-box-home">
          <RecentExpensesTable token={token} limit={20} />
        </div>
      </div>
      <div className="monthly-report">
        <h3>Monthly report</h3>
        <ExpenseCharts year={year} month={month} token={token} />
      </div>
    </div>
  );
}

export default Home;
