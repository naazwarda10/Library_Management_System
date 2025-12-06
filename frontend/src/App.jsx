

import React from "react";
import { Routes, Route, Navigate } from "react-router-dom";

/* components (do NOT include any Router here) */
import Navbar from "./components/Navbar.jsx";
import Sidebar from "./components/Sidebar.jsx";
import ProtectedRoute from "./components/ProtectedRoute.jsx";

/* pages */
import Dashboard from "./pages/Dashboard.jsx";
import Books from "./pages/Books.jsx";
import Issues from "./pages/Issues.jsx";
import Users from "./pages/Users.jsx";
import Reports from "./pages/Reports.jsx";
import NotFound from "./pages/NotFound.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";

/* background image import (Vite will return a URL) */
// import bg from "./assets/bg.jpg";

export default function App() {
  return (
    // full-screen background (image imported above)
    <div
      className="min-h-screen bg-fixed bg-cover bg-center text-slate-900"
      style={{
        backgroundImage: `url('/bg.jpg')`,
      }}
    >
      {/* translucent overlay for readability */}
      <div className="min-h-screen bg-white/80">
        <Navbar />

        <div className="flex">
          <Sidebar />

          <main className="flex-1 p-6 max-w-[1200px] mx-auto w-full">
            <Routes>
              <Route path="/" element={<Navigate to="/dashboard" replace />} />
              <Route path="/dashboard" element={<Dashboard />} />

              {/* Protected sections — ProtectedRoute should accept children */}
              <Route
                path="/books/*"
                element={
                  <ProtectedRoute>
                    <Books />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/issues/*"
                element={
                  <ProtectedRoute>
                    <Issues />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/users/*"
                element={
                  <ProtectedRoute>
                    <Users />
                  </ProtectedRoute>
                }
              />

              <Route
                path="/reports/*"
                element={
                  <ProtectedRoute>
                    <Reports />
                  </ProtectedRoute>
                }
              />

              <Route path="/login" element={<Login />} />
              <Route path="/register" element={<Register />} />

              <Route path="*" element={<NotFound />} />
            </Routes>
          </main>
        </div>
      </div>
    </div>
  );
}
