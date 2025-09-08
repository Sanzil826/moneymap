import "./Styles/Utility.css";
import "./Styles/Expensestyle.css";

function Expense() {
  return (
    <div className="main-content-expense">
      <div className="add-expense-section">
        <button
          className="btn btn-primary"
          onclick="window.location.href='expenseadd.html'"
        >
          <i className="fa-solid fa-plus"></i>
          <span>Add Expense</span>
        </button>
      </div>
      <div className="recent-expense">
        <h3>Recent Expense</h3>
      </div>
    </div>
  );
}
export default Expense;
