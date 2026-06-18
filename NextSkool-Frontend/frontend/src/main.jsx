import React from "react";
import ReactDOM from "react-dom/client";
import Lead, { ToastProvider } from "./pages/Lead";

ReactDOM.createRoot(document.getElementById("root")).render(
  <React.StrictMode>
    <ToastProvider>
      <Lead />
    </ToastProvider>
  </React.StrictMode>
);