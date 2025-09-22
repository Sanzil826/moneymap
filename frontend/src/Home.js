// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";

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
  return (
    <div className="main-content">
      <div className="export-section top-action-bar">
        <div>
          <button className="btn btn-primary">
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
        <h3>Remaining Budget</h3>
      </div>
      <div className="recent-transactions">
        <h3>Recent Transactions</h3>
      </div>
      <div className="monthly-report">
        <h3>Monthly report</h3>
      </div>
    </div>
  );
}

export default Home;
