import React from "react";
import Login from "./Login.js";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Signup from "./Signup.js";

import Budget from "./Budget.js";
import Home from "./Home.js";
import AppLayout from "./Components/AppLayout.js";

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/signup" element={<Signup />} />
        <Route path="/dashboard" element={<AppLayout />}>
          <Route index element={<Home />} />
          <Route path="budget" element={<Budget />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}

export default App;
