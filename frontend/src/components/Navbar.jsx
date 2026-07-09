import React from "react";
import { Link } from "react-router-dom";
import { FaBars } from "react-icons/fa";
import "./Navbar.css";
import logo from "../assets/codedoc-logo.png";

const Navbar = ({ onMenuClick }) => {
  return (
    <nav>
      <div className="navbar-left">
        <button className="menu-btn" onClick={onMenuClick}>
          <FaBars />
        </button>

        <Link to="/" className="logo">
          <img src={logo} alt="Logo" />
          <h3>CodeDoc</h3>
        </Link>
      </div>

      <div className="nav-links">
        <Link to="/create" className="nav-item">
          Create Repository
        </Link>

        <Link to="/profile" className="nav-item">
          Profile
        </Link>
      </div>
    </nav>
  );
};

export default Navbar;