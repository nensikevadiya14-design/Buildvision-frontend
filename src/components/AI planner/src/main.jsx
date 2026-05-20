import React from "react";
import ReactDOM from "react-dom/client";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import AIPlannerPage from "./pages/AIPlannerPage";
import "./styles/global.css";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <BrowserRouter>
      <Routes>
        <Route path="/planner" element={<AIPlannerPage />} />
        {/* Redirect root to planner for demo */}
        <Route path="/" element={<Navigate to="/planner" replace />} />
        {/* Your existing mainhome route */}
        <Route path="/mainhome" element={<div style={{display:"flex",alignItems:"center",justifyContent:"center",height:"100vh",fontFamily:"Outfit,sans-serif",color:"#555"}}>Main Home Page</div>} />
      </Routes>
    </BrowserRouter>
  </React.StrictMode>
);
