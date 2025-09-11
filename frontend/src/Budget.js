import React, { useState } from "react";
import Dialog from "./Components/Dialog.js";

import "./Styles/Utility.css";
import "./Styles/Budgetstyle.css";
import "./Styles/Dialog.css";

function Budget() {
  const [open, setOpen] = useState(false);

  return (
    <div className="main-content-budget">
      <div className="addbudget-section">
        <button className="btn btn-primary" onClick={() => setOpen(true)}>
          <i className="fa-solid fa-plus"></i> Add Budget
        </button>
        <Dialog isOpen={open} onClose={() => setOpen(false)} title="Add Budget">
          <form>
            <label>
              Date
              <input type="date" name="date" required />
            </label>
            <label>
              Budget Amount (NRP)
              <input type="number" name="amount" min="0" step="1" required />
            </label>
            <label>
              Category
              <input type="text" name="category" required />
            </label>
            <div className="dialog-actions dialog-actions-center">
              <button type="submit" className="btn btn-primary">
                Add
              </button>
            </div>
          </form>
        </Dialog>
      </div>
      <div className="my-budget">
        <h3>My Budget</h3>
      </div>
    </div>
  );
}

export default Budget;
