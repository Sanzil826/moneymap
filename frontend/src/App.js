import React from "react";
import Login from "./Login.js";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./Signup.js";
import Dashboard from "./Dashboard.js";
import Budget from "./Budget.js";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<Dashboard />} />
        <Route path="/budget" element={<Budget />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
