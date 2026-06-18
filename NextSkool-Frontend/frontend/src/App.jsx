import React from "react";
import { BrowserRouter, Routes, Route } from "react-router-dom";

import Navbar from "./components/Navbar";
import Lead from "./pages/Lead";
import PaymentPage from "./pages/PaymentPage";

const Home = () => {
  return <h1>Welcome to CRM Dashboard</h1>;
};

function App() {
  return (
    <BrowserRouter>
      <Navbar />

      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/leads" element={<Lead />} />
        <Route path="/payments" element={<PaymentPage />} /> {/* ✅ Correct component */}
      </Routes>
    </BrowserRouter>
  );
}

export default App;