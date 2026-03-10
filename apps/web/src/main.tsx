// Deploy trigger 2025-03-07
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./app.css";
import { initializeAnalytics } from "./lib/analytics";

// Initialize analytics as early as possible
initializeAnalytics();

ReactDOM.createRoot(document.getElementById("root")!).render(
  <React.StrictMode>
    <App />
  </React.StrictMode>,
);
