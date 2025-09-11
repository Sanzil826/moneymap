import { useState } from "react";
import Dialog from "./Components/Dialog.js";
import "./Styles/Utility.css";
import "./Styles/Expensestyle.css";
import "./Styles/Dialog.css";

function Expense() {
  const [open, setOpen] = useState(false);
  return (
    <div className="main-content-expense">
      <div className="add-expense-section">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <i className="fa-solid fa-plus"></i> Add Expense
        </button>
        <Dialog
          isOpen={open}
          onClose={() => setOpen(false)}
          title="Add Expense"
        >
          <form>
            <label>
              Subject
              <input type="text" name="subject" required />
            </label>
            <label>
              Date
              <input type="date" name="date" required />
            </label>
            <label>
              Amount (NRP)
              <input type="number" name="amount" min="0" step="0.01" required />
            </label>
            <label>
              Category
              <input type="text" name="category" required />
            </label>
            <label>
              Description
              <textarea name="description" rows="2" />
            </label>
            <div className="dialog-actions dialog-actions-center">
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </form>
        </Dialog>
      </div>
      <div className="recent-expense">
        <h3>Recent Expense</h3>
      </div>
    </div>
  );
}
export default Expense;
