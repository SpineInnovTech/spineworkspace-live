/**
 * LandingLayout - Simple wrapper for landing pages
 */

import { Outlet, useLocation, useNavigate } from "react-router";
import { Navbar } from "./Navbar";
import { Footer } from "./Footer";

export function LandingLayout() {
  const navigate = useNavigate();
  const location = useLocation();
  
  // Map current path to page identifier for Navbar
  const getCurrentPage = () => {
    const path = location.pathname;
    if (path === "/") return "home";
    if (path === "/problem") return "problem";
    if (path === "/who-its-for") return "audience";
    if (path === "/pricing") return "pricing";
    if (path === "/technical") return "technical";
    if (path.startsWith("/app")) return "app";
    return "home";
  };

  const handleNavigate = (page: "home" | "technical" | "problem" | "audience" | "pricing" | "app") => {
    switch (page) {
      case "home":
        navigate("/");
        break;
      case "problem":
        navigate("/problem");
        break;
      case "audience":
        navigate("/who-its-for");
        break;
      case "pricing":
        navigate("/pricing");
        break;
      case "technical":
        navigate("/technical");
        break;
      case "app":
        navigate("/app");
        break;
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-white">
      <Navbar onNavigate={handleNavigate} currentPage={getCurrentPage()} />
      <main className="flex-1">
        <Outlet />
      </main>
      <Footer />
    </div>
  );
}
