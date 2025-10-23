import { useEffect, useMemo, useState } from "react";
import RecentExpensesTable from "./Components/RecentExpenseTable";
import Dialog from "./Components/Dialog.js";
import "./Styles/Utility.css";
import "./Styles/Expensestyle.css";
import "./Styles/Dialog.css";

function Expense() {
  const [open, setOpen] = useState(false);
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const monthLabel = new Date(year, month - 1, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });

  const token = useMemo(() => localStorage.getItem("token"), []);
  const [categories, setCategories] = useState([]);
  const [name, setName] = useState("");
  const [date, setDate] = useState(now.toISOString().slice(0, 10));
  const [amount, setAmount] = useState("");
  const [categoryId, setCategoryId] = useState("");
  const [description, setDescription] = useState("");
  const [descError, setDescError] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const [dialogExpanded, setDialogExpanded] = useState(false);
  const [recent, setRecent] = useState([]);
  const [recentLoading, setRecentLoading] = useState(false);
  const [recentError, setRecentError] = useState("");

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

  useEffect(() => {
    if (!token) return;
    fetch("http://localhost:8081/categories", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setCategories(data))
      .catch(() => {});
  }, [token]);

  useEffect(() => {
    fetchRecent();
    const handler = () => fetchRecent();
    window.addEventListener("expense:added", handler);
    return () => window.removeEventListener("expense:added", handler);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  function countWords(text) {
    return text.trim().length === 0
      ? 0
      : text.trim().split(/\s+/).filter(Boolean).length;
  }

  function handleDescriptionChange(e) {
    const val = e.target.value;
    const words = val.trim() === "" ? 0 : val.trim().split(/\s+/).length;
    if (words > 200) {
      const parts = val.trim().split(/\s+/).slice(0, 200);
      const truncated = parts.join(" ");
      setDescription(truncated);
      setDescError("Maximum 200 words");
    } else {
      setDescription(val);
      setDescError("");
    }
  }

  function resetForm() {
    setDate(now.toISOString().slice(0, 10));
    setAmount("");
    setCategoryId("");
    setName("");
    setDescription("");
    setDescError("");
    setDialogExpanded(false);
  }

  function handleSubmit(e) {
    e.preventDefault();
    if (!token) return;
    const wordCount = countWords(description);
    if (wordCount > 200) {
      setDescError("Maximum 200 words");
      return;
    }
    const trimmedName = name.trim();
    if (!trimmedName) {
      setSaveError("Name is required");
      return;
    }
    if (trimmedName.length > 120) {
      setSaveError("Name must be 120 characters or less");
      return;
    }
    if (!categoryId) return;
    const num = Math.max(0, Math.floor(Number(amount || 0)));
    setSaving(true);
    setSaveError("");
    fetch("http://localhost:8081/expenses", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({
        categoryId: Number(categoryId),
        name: trimmedName,
        amount: num,
        date,
        description: description.trim() || undefined,
      }),
    })
      .then(async (r) => {
        if (!r.ok) {
          const msg = await r.json().catch(() => ({}));
          throw new Error(msg.error || "Failed to add expense");
        }
        return r.json();
      })
      .then(() => {
        resetForm();
        setOpen(false);
        window.dispatchEvent(new Event("expense:added"));
      })
      .catch((e) => setSaveError(e.message))
      .finally(() => setSaving(false));
  }

  return (
    <div className="main-content-expense">
      <div className="add-expense-section top-action-bar">
        <div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setDialogExpanded(false);
              setOpen(true);
            }}
          >
            <i className="fa-solid fa-plus"></i> Add Expense
          </button>
        </div>
        <div style={{ color: "#fff", textAlign: "right" }}>
          <div style={{ fontWeight: "bold", fontSize: 16 }}>{monthLabel}</div>
        </div>
        <Dialog
          isOpen={open}
          onClose={() => {
            setDialogExpanded(false);
            setOpen(false);
          }}
          title="Add Expense"
          expanded={dialogExpanded}
        >
          <form onSubmit={handleSubmit}>
            <label>
              Name
              <input
                type="text"
                name="name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                maxLength={120}
                placeholder="Expense Name"
              />
            </label>
            <label>
              Date
              <input
                type="date"
                name="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                required
              />
            </label>
            <label>
              Amount
              <div className="input-prefix-group">
                <span className="input-prefix">Rs</span>
                <input
                  type="number"
                  min="0"
                  step="1"
                  placeholder="0"
                  value={amount}
                  onChange={(e) => setAmount(e.target.value)}
                  required
                />
              </div>
            </label>
            <label>
              Category
              <select
                name="category"
                value={categoryId}
                onChange={(e) => {
                  setCategoryId(e.target.value);
                  if (e.target.value) setDialogExpanded(false);
                }}
                onFocus={() => setDialogExpanded(true)}
                onMouseDown={() => setDialogExpanded(true)}
                onKeyUp={(e) => {
                  if (
                    e.key === "Enter" ||
                    e.key === "Escape" ||
                    e.key === " "
                  ) {
                    setDialogExpanded(false);
                  }
                }}
                onBlur={() => setDialogExpanded(false)}
                required
              >
                <option value="" disabled hidden>
                  Select a category
                </option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Description (max 200 words)
              <textarea
                name="description"
                rows="3"
                value={description}
                onChange={handleDescriptionChange}
              />
            </label>
            {descError && <p className="error-text">{descError}</p>}
            {saveError && <p className="error-text">{saveError}</p>}
            <div className="dialog-actions dialog-actions-center">
              <button
                type="submit"
                className="btn btn-primary"
                disabled={saving}
              >
                {saving ? "Adding..." : "Add"}
              </button>
            </div>
          </form>
        </Dialog>
      </div>
      <div className="recent-expense">
        <h3>Recent Expense</h3>
        <div className="table-area-box">
          <RecentExpensesTable token={token} limit={20} />
        </div>
      </div>
    </div>
  );
}

export default Expense;
