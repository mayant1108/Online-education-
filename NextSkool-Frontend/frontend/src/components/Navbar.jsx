import React from "react";
import { Link } from "react-router-dom";

const Navbar = () => {
  return (
    <nav
      style={{
        background: "#333",
        padding: "15px",
        display: "flex",
        gap: "20px",
      }}
    >
      <Link
        to="/"
        style={{ color: "white", textDecoration: "none" }}
      >
        Home
      </Link>

      <Link
        to="/leads"
        style={{ color: "white", textDecoration: "none" }}
      >
        Leads
      </Link>

      <Link
        to="/payments"
        style={{ color: "white", textDecoration: "none" }}
      >
        Payments
      </Link>
    </nav>
  );
};

export default Navbar;