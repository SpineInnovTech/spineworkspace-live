import React from "react";
import { RouterProvider } from "react-router";
import { createAppRouter } from "./routes";

export default function App() {
  const router = createAppRouter();
  return <RouterProvider router={router} />;
}
