import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { createBrowserRouter, RouterProvider } from "react-router-dom";
import "./index.css";
import App from "./App.jsx";
import { ContentProvider } from "./content/ContentContext.jsx";

// A data router, because the admin panel needs it to warn about unsaved changes.
const router = createBrowserRouter([{ path: "*", element: <ContentProvider><App /></ContentProvider> }]);

createRoot(document.getElementById("root")).render(
  <StrictMode>
    <RouterProvider router={router} />
  </StrictMode>
);
