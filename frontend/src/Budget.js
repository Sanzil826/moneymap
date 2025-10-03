import React, { useEffect, useMemo, useState } from "react";
import Dialog from "./Components/Dialog.js";

import "./Styles/Utility.css";
import "./Styles/Budgetstyle.css";
import "./Styles/Categorystyle.css";
import "./Styles/Dialog.css";

function formatTwo(n) {
  return n.toString().padStart(2, "0");
}

function monthLabel(year, month) {
  const d = new Date(year, month - 1, 1);
  return d.toLocaleString(undefined, { month: "long", year: "numeric" });
}

function Budget() {
  const now = new Date();
  const [open, setOpen] = useState(false);
  const [year] = useState(now.getFullYear());
  const [month] = useState(now.getMonth() + 1); // 1-12
  const [categories, setCategories] = useState([]); // [{id,name,icon}]
  const [budgets, setBudgets] = useState([]); // [{id, categoryId, amount, category:{...}}]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const token = useMemo(() => localStorage.getItem("token"), []);

  // const budgetMap = useMemo(() => {
  //   const m = new Map();
  //   budgets.forEach((b) => m.set(b.categoryId, b.amount));
  //   return m;
  // }, [budgets]);

  // Load categories once
  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:8081/categories", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setCategories(data))
      .catch(() => setError("Failed to load categories"));
  }, [token]);

  // Load budgets for current month
  useEffect(() => {
    if (!token) return;
    setLoading(true);
    fetch(
      `http://localhost:8081/budgets?year=${year}&month=${month}&spent=true`,
      {
        headers: { Authorization: `Bearer ${token}` },
      }
    )
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setBudgets(data))
      .catch(() => setError("Failed to load budgets"))
      .finally(() => setLoading(false));
  }, [token, year, month]);

  // Dialog state
  const [formMonth, setFormMonth] = useState(
    `${now.getFullYear()}-${formatTwo(now.getMonth() + 1)}`
  );
  const [formValues, setFormValues] = useState({}); // categoryId -> amount string ('' for zero/empty)
  const [saving, setSaving] = useState(false);
  const [formLoading, setFormLoading] = useState(false);
  const [saveError, setSaveError] = useState("");

  async function openDialog() {
    setOpen(true);
    setFormLoading(true);
    setSaveError("");
    const ym = `${year}-${formatTwo(month)}`;
    setFormMonth(ym);
    try {
      if (token) {
        const [catsRes, budsRes] = await Promise.all([
          fetch("http://localhost:8081/categories", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          fetch(`http://localhost:8081/budgets?year=${year}&month=${month}`, {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        const cats = catsRes.ok ? await catsRes.json() : [];
        const buds = budsRes.ok ? await budsRes.json() : [];
        setCategories(cats);
        setBudgets(buds);
        const map = new Map();
        buds.forEach((b) => map.set(b.categoryId, b.amount));
        const initial = {};
        cats.forEach((c) => {
          const amt = map.get(c.id) ?? 0;
          initial[c.id] = amt > 0 ? String(amt) : "";
        });
        setFormValues(initial);
      }
    } catch (e) {
      // ignore
    } finally {
      setFormLoading(false);
    }
  }

  function handleFormMonthChange(e) {
    const val = e.target.value; // YYYY-MM
    setFormMonth(val);
  }

  function handleAmountChange(categoryId, value) {
    // Allow empty while typing; convert on save
    setFormValues((prev) => ({ ...prev, [categoryId]: value }));
  }

  function parseYm(ym) {
    const [y, m] = ym.split("-").map((v) => parseInt(v, 10));
    return { y, m };
  }

  function handleSaveBudgets(e) {
    e.preventDefault();
    if (!token) return;
    const { y, m } = parseYm(formMonth);
    const entries = categories.map((c) => {
      const raw = formValues[c.id];
      const num = Math.max(0, Math.floor(Number(raw || 0)));
      return { categoryId: c.id, amount: num };
    });
    setSaving(true);
    setSaveError("");
    fetch("http://localhost:8081/budgets/bulk", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ year: y, month: m, entries }),
    })
      .then(async (r) => {
        if (!r.ok) {
          const msg = await r.json().catch(() => ({}));
          throw new Error(msg.error || "Failed to save budgets");
        }
        return r.json();
      })
      .then(() =>
        fetch(
          `http://localhost:8081/budgets?year=${year}&month=${month}&spent=true`,
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        )
          .then((r) => (r.ok ? r.json() : Promise.reject(r)))
          .then((data) => setBudgets(data))
      )
      .then(() => setOpen(false))
      .catch((e) => setSaveError(e.message))
      .finally(() => setSaving(false));
  }

  return (
    <div className="main-content-budget">
      <div className="addbudget-section top-action-bar">
        <div>
          <button className="btn btn-primary" onClick={openDialog}>
            <i className="fa-solid fa-plus"></i> Add / Edit Budgets
          </button>
        </div>
        <div style={{ color: "#fff", textAlign: "right" }}>
          <div style={{ fontWeight: "bold", fontSize: 16 }}>
            {monthLabel(year, month)}
          </div>
        </div>
        <Dialog
          isOpen={open}
          onClose={() => setOpen(false)}
          title="Set Monthly Budgets"
        >
          <form onSubmit={handleSaveBudgets}>
            <label>
              Month
              <input
                type="month"
                value={formMonth}
                onChange={handleFormMonthChange}
                required
              />
            </label>
            {formLoading ? (
              <p style={{ color: "#fff" }}>Loading...</p>
            ) : categories.length === 0 ? (
              <p style={{ color: "#fff" }}>
                No categories yet. Create some in Category page.
              </p>
            ) : (
              <div className="budget-dialog-list">
                {categories.map((c) => (
                  <div
                    key={c.id}
                    style={{
                      display: "flex",
                      gap: 10,
                      alignItems: "center",
                      marginBottom: 8,
                    }}
                  >
                    <i
                      className={c.icon || "fa-solid fa-shapes"}
                      aria-hidden="true"
                    ></i>
                    <div style={{ width: 140, color: "#fff" }}>{c.name}</div>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      placeholder="Rs."
                      value={formValues[c.id] ?? ""}
                      onChange={(e) => handleAmountChange(c.id, e.target.value)}
                      style={{ flex: 1 }}
                    />
                  </div>
                ))}
              </div>
            )}
            {saveError && <p style={{ color: "#ff8686" }}>{saveError}</p>}
            <div className="dialog-actions dialog-actions-center">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Saving..." : "Save Budgets"}
              </button>
            </div>
          </form>
        </Dialog>
      </div>

      <div className="my-budget">
        <h3>My Budget</h3>
        {loading ? (
          <div className="category-display-section">
            <div className="box">
              <h4>Loading...</h4>
            </div>
          </div>
        ) : error ? (
          <div className="category-display-section">
            <div className="box">
              <h4>{error}</h4>
            </div>
          </div>
        ) : categories.length === 0 ? (
          <div className="category-display-section">
            <div className="box">
              <h4>No categories</h4>
            </div>
          </div>
        ) : (
          <div className="category-display-section">
            {categories.map((c) => {
              const budgetObj = budgets.find((b) => b.categoryId === c.id);
              const amt = budgetObj ? budgetObj.amount : 0;
              const spent = budgetObj ? budgetObj.spent || 0 : 0;
              const remaining = amt - spent;
              const percent =
                amt > 0 ? Math.min(100, Math.round((spent / amt) * 100)) : 0;
              return (
                <div key={c.id} className="box category-card">
                  <i
                    className={c.icon || "fa-solid fa-shapes"}
                    aria-hidden="true"
                  ></i>
                  <h4>{c.name}</h4>
                  <div
                    style={{
                      marginTop: 6,
                      color: "#9fe6a0",
                      fontSize: "0.9rem",
                    }}
                  >
                    Budget: Rs.{amt}
                  </div>
                  <div
                    style={{
                      marginTop: 2,
                      color: "#ffd600",
                      fontSize: "0.85rem",
                    }}
                  >
                    Spent: Rs.{spent}
                  </div>
                  <div
                    style={{
                      marginTop: 2,
                      color: remaining === 0 ? "#ff8686" : "#8dc891",
                      fontSize: "0.75rem",
                    }}
                  >
                    Remaining: Rs.{Math.max(0, remaining)}
                  </div>
                  {amt > 0 && (
                    <div style={{ marginTop: 6, width: "100%" }}>
                      <div
                        style={{
                          height: 6,
                          borderRadius: 3,
                          background: "#333",
                          overflow: "hidden",
                        }}
                      >
                        <div
                          style={{
                            width: percent + "%",
                            height: "100%",
                            background: percent >= 80 ? "#ea4235" : "#fff",
                            transition: "width 0.3s",
                          }}
                        ></div>
                      </div>
                      <div
                        style={{
                          marginTop: 4,
                          fontSize: "0.65rem",
                          color: "#ccc",
                        }}
                      >
                        {percent}% used
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}

export default Budget;
