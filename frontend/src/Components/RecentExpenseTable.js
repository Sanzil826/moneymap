import React, { useEffect, useState, useCallback } from "react";

export default function RecentExpensesTable({ token, limit = 20 }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(false);
  const auth = token || localStorage.getItem("token");

  // parse date-like values into a millisecond timestamp
  // treat YYYY-MM-DD as a local date (avoid UTC shift)
  function parseDateString(v) {
    if (!v) return 0;
    if (v instanceof Date) return v.getTime();
    if (typeof v === "number") return v;
    if (typeof v !== "string") {
      const t = Date.parse(String(v));
      return isNaN(t) ? 0 : t;
    }
    const dateOnly = /^\d{4}-\d{2}-\d{2}$/.test(v);
    if (dateOnly) {
      const [y, m, d] = v.split("-").map(Number);
      return new Date(y, m - 1, d).getTime();
    }
    const parsed = Date.parse(v);
    return isNaN(parsed) ? 0 : parsed;
  }

  const fetchRecent = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(
        `http://localhost:8081/expenses/recent?limit=${limit}`,
        {
          headers: { Authorization: `Bearer ${auth}` },
        }
      );
      if (!res.ok) throw new Error("Failed to load recent expenses");
      const data = await res.json();
      // sort by parsed date (newest first)
      data.sort(
        (a, b) =>
          parseDateString(b.createdAt || b.date) -
          parseDateString(a.createdAt || a.date)
      );
      setItems(data);
    } catch (e) {
      console.error(e);
      setItems([]);
    } finally {
      setLoading(false);
    }
  }, [auth, limit]);

  useEffect(() => {
    fetchRecent();
    const onAdded = () => fetchRecent();
    window.addEventListener("expense:added", onAdded);
    return () => window.removeEventListener("expense:added", onAdded);
  }, [fetchRecent]);

  const fmtDate = (d) => {
    try {
      const t = parseDateString(d);
      return t ? new Date(t).toLocaleDateString() : "";
    } catch {
      return String(d || "");
    }
  };

  return (
    <div className="recent-table-unit">
      <table className="recent-table" role="table">
        <thead className="recent-table-header">
          <tr>
            <th>Name</th>
            <th>Category</th>
            <th>Amount</th>
            <th>Date</th>
            <th>Description</th>
          </tr>
        </thead>
        <tbody className="recent-table-body">
          {loading ? (
            <tr>
              <td colSpan="5">Loading...</td>
            </tr>
          ) : items.length === 0 ? (
            <tr>
              <td colSpan="5">No recent transactions</td>
            </tr>
          ) : (
            items.map((it) => (
              <tr key={it.id} className="recent-row">
                <td className="recent-cell name-cell">{it.name}</td>
                <td className="recent-cell category-cell">
                  {it.category?.icon ? (
                    <i className={it.category.icon} aria-hidden="true" />
                  ) : null}
                  <span className="cat-name">{it.category?.name ?? "—"}</span>
                </td>
                <td className="recent-cell amount-cell">
                  Rs. {Number(it.amount).toFixed(2)}
                </td>
                <td className="recent-cell date-cell">{fmtDate(it.date)}</td>
                <td className="recent-cell desc-cell">
                  {it.description ?? ""}
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}
