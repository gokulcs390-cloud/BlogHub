
import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();

  const token = sessionStorage.getItem("access");
  const isAdmin = sessionStorage.getItem("isAdmin") === "true";

  const handleLogout = () => {
    sessionStorage.removeItem("access");
    sessionStorage.removeItem("refresh");
    sessionStorage.removeItem("isAdmin");

    alert("Logged out successfully!");
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <h2>BlogHub</h2>

      <div className="nav-links">
        {token ? (
          <>
            <Link to="/">Home</Link>
            <Link to="/categories">Categories</Link>
            <Link to="/about">About Us</Link>
            <Link to="/add">Add Blog</Link>

            {isAdmin && (
              <Link to="/admin-dashboard">
                Admin Dashboard
              </Link>
            )}

            <button onClick={handleLogout}>
              Logout
            </button>
          </>
        ) : (
          <>
            <Link to="/login">Login</Link>
            <Link to="/register">Register</Link>
            <Link to="/about">About Us</Link>
          </>
        )}
      </div>
    </nav>
  );
}

export default Navbar;
