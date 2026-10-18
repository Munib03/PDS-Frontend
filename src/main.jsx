import React from "react";
import { createRoot } from "react-dom/client";
import { Toaster } from "react-hot-toast";
import AppRouter from "./routers/AppRouter";
import "./index.css";
import "./styles/base.css";
import "./styles/shared.css"

createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <AppRouter />
    <Toaster
      position="top-right"
      toastOptions={{
        duration: 3500,
        style: {
          borderRadius: "12px",
          background: "#ffffff",
          color: "#20212d",
          border: "1px solid #d8d8e3",
          boxShadow: "0 12px 28px rgba(32, 33, 55, 0.14)",
          fontSize: "13px",
        },
        success: {
          iconTheme: {
            primary: "#217a58",
            secondary: "#ffffff",
          },
        },
        error: {
          iconTheme: {
            primary: "#b04452",
            secondary: "#ffffff",
          },
        },
      }}
    />
  </React.StrictMode>,
);
