import { useEffect, useState } from "react";
import Dialog from "./Components/Dialog";
import "./Styles/Utility.css";
import "./Styles/Categorystyle.css";
import "./Styles/Dialog.css";

function Category() {
  const now = new Date();
  const year = now.getFullYear();
  const month = now.getMonth() + 1;
  const monthLabel = new Date(year, month - 1, 1).toLocaleString(undefined, {
    month: "long",
    year: "numeric",
  });
  const [open, setOpen] = useState(false);
  const [category, setCategory] = useState("");
  const [dialogExpanded, setDialogExpanded] = useState(false);
  const [addedCategories, setAddedCategories] = useState([]); // [{id,name,icon}]
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const categories = [
    "Food",
    "Transport",
    "Shopping",
    "Entertainment",
    "Health",
    "Utilities",
    "Education",
    "Travel",
    "Miscellaneous",
    "Rent",
  ];

  const availableCategories = categories.filter(
    (c) => !addedCategories.some((ac) => ac.name === c)
  );

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;
    setLoading(true);
    fetch("http://localhost:8081/categories", {
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => (r.ok ? r.json() : Promise.reject(r)))
      .then((data) => setAddedCategories(data))
      .catch(() => setError("Failed to load categories"))
      .finally(() => setLoading(false));
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!category) return;
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch("http://localhost:8081/categories", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      },
      body: JSON.stringify({ name: category }),
    })
      .then(async (r) => {
        if (!r.ok) {
          const msg = await r.json().catch(() => ({}));
          throw new Error(msg.error || "Failed to add category");
        }
        return r.json();
      })
      .then((created) => {
        setAddedCategories((prev) =>
          prev.some((c) => c.name === created.name) ? prev : [...prev, created]
        );
      })
      .catch((e) => setError(e.message))
      .finally(() => {
        setCategory("");
        setDialogExpanded(false);
        setOpen(false);
      });
  };

  const handleDelete = (id) => {
    const token = localStorage.getItem("token");
    if (!token) return;
    fetch(`http://localhost:8081/categories/${id}`, {
      method: "DELETE",
      headers: { Authorization: `Bearer ${token}` },
    })
      .then((r) => {
        if (!r.ok && r.status !== 204) throw new Error("Delete failed");
        setAddedCategories((prev) => prev.filter((c) => c.id !== id));
      })
      .catch((e) => setError(e.message));
  };

  return (
    <div className="main-content-category">
      <div className="addcategory-section top-action-bar">
        <div>
          <button
            className="btn btn-primary"
            onClick={() => {
              setCategory("");
              setDialogExpanded(false);
              setOpen(true);
            }}
          >
            <i className="fa-solid fa-plus"></i> Add Category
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
          title="Add Category"
          expanded={dialogExpanded}
        >
          {addedCategories.length >= 10 ? (
            <div>
              <p>You have reached the maximum of 10 categories.</p>
            </div>
          ) : (
            <form onSubmit={handleSubmit}>
              <label>
                Category
                <select
                  name="category"
                  value={category}
                  onChange={(e) => {
                    const val = e.target.value;
                    setCategory(val);
                    if (val) setDialogExpanded(false);
                  }}
                  onFocus={() => setDialogExpanded(true)}
                  onMouseDown={() => setDialogExpanded(true)}
                  onClick={() => setDialogExpanded(false)}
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
                  {availableCategories.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <div className="dialog-actions dialog-actions-center">
                <button type="submit" className="btn btn-primary">
                  Add
                </button>
              </div>
            </form>
          )}
        </Dialog>
      </div>

      <div className="all-category-section">
        <h3>All Category</h3>
        <div className="category-display-section">
          {loading ? (
            <div className="category1 box">
              <h4>Loading...</h4>
            </div>
          ) : error ? (
            <div className="box">
              <h4>{error}</h4>
            </div>
          ) : addedCategories.length === 0 ? (
            <div className="box">
              <h4>No categories added yet</h4>
            </div>
          ) : (
            addedCategories.map((c) => (
              <div key={c.id || c.name} className=" box category-card">
                <button
                  aria-label={`Delete ${c.name}`}
                  className="category-delete-btn"
                  onClick={() => handleDelete(c.id)}
                  title="Delete"
                >
                  <i className="fa-solid fa-xmark" />
                </button>
                <i
                  className={c.icon || "fa-solid fa-shapes"}
                  aria-hidden="true"
                ></i>
                <h4>{c.name}</h4>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

export default Category;
