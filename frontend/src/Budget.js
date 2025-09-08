// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";

import "./Styles/Utility.css";
import "./Styles/Budgetstyle.css";

function Budget() {
  return (
    <div className="main-content-budget">
      <div className="addbudget-section">
        <button
          class="btn btn-primary"
          onclick="window.location.href='budgetadd.html'"
        >
          <i class="fa-solid fa-plus"></i>
          <span>Add Budget</span>
        </button>
      </div>
      <div class="my-budget">
        <h3>My Budget</h3>
      </div>
    </div>
  );
}

export default Budget;
