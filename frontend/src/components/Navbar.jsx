import { useEffect, useState } from "react";
import { NavLink } from "react-router-dom";
import logo from "../assets/logo.png";
import { useAuth } from "../context/AuthContext.jsx";


const linkClass = ({ isActive }) =>
  [
    "nav-link",
    "rounded-pill",
    "px-3",
    "mx-lg-1",
    "py-2",
    isActive
      ? "active fw-semibold"
      : "",
  ].join(" ");

export default function Navbar() {
  const { isAuthenticated, role, signOut } = useAuth();
  const isAdmin = role === "admin";

  return (
    <nav className="navbar navbar-expand-lg app-navbar shadow-sm">
      <div className="container py-1">
        <NavLink
          className="navbar-brand d-flex align-items-center text-decoration-none py-2 fw-bold"
          to="/"
          end
        >
          <img src={logo} alt="Logo" className="app-logo" />
        </NavLink>
        <button
          className="navbar-toggler border-secondary"
          type="button"
          data-bs-toggle="collapse"
          data-bs-target="#mainNavbar"
          aria-controls="mainNavbar"
          aria-expanded="false"
          aria-label="Toggle navigation"
        >
          <span className="navbar-toggler-icon" />
        </button>
        <div className="collapse navbar-collapse" id="mainNavbar">
          <ul className="navbar-nav ms-auto mb-2 mb-lg-0 align-items-lg-center gap-lg-1">
            <li className="nav-item">
              <NavLink className={linkClass} to="/" end>
                Home
              </NavLink>
            </li>
            {!isAuthenticated ? (
              <>
                <li className="nav-item">
                  <NavLink className={linkClass} to="/login">
                    Login
                  </NavLink>
                </li>
                <li className="nav-item">
                  <NavLink className={linkClass} to="/register">
                    Register
                  </NavLink>
                </li>
              </>
            ) : null}
            {!isAdmin && (
              <li className="nav-item">
                <NavLink className={linkClass} to="/booking">
                  Booking
                </NavLink>
              </li>
            )}
            {isAuthenticated ? (
              <li className="nav-item">
                <NavLink className={linkClass} to="/my-bookings">
                  My Bookings
                </NavLink>
              </li>
            ) : null}
            {isAdmin ? (
              <li className="nav-item">
                <NavLink className={linkClass} to="/admin">
                  Admin
                </NavLink>
              </li>
            ) : null}
            {isAuthenticated ? (
              <li className="nav-item ms-lg-2 mt-2 mt-lg-0">
                <button
                  type="button"
                  className="btn btn-outline-light btn-sm px-3 rounded-pill w-100 w-lg-auto"
                  onClick={() => signOut()}
                >
                  Logout
                </button>
              </li>
            ) : null}

          </ul>
        </div>
      </div>
    </nav>
  );
}
