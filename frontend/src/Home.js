// import React, { useState, useEffect } from "react";
// import { useNavigate } from "react-router-dom";

import "./Styles/Utility.css";
import "./Styles/HomeStyle.css";

function Home() {
  return (
    <div className="main-content">
      <div className="export-section">
        <button className="btn btn-primary">
          <i className="fa-solid fa-file-export"></i>
          <span>Export PDF</span>
        </button>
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
