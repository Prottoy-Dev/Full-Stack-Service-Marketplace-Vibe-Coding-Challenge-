import { BrowserRouter, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext.jsx";
import { ProtectedRoute } from "./components/ProtectedRoute.jsx";
import { Navbar } from "./components/Navbar.jsx";

import { Login } from "./pages/Login.jsx";
import { Register } from "./pages/Register.jsx";
import { Catalog } from "./pages/Catalog.jsx";
import { Checkout } from "./pages/Checkout.jsx";
import { CustomerOrders } from "./pages/CustomerOrders.jsx";
import { VendorDashboard } from "./pages/VendorDashboard.jsx";
import { AdminDashboard } from "./pages/AdminDashboard.jsx";

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Navbar />
        <main className="container">
          <Routes>
            <Route path="/" element={<Catalog />} />
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            <Route
              path="/checkout/:serviceId"
              element={
                <ProtectedRoute roles={["end_user"]}>
                  <Checkout />
                </ProtectedRoute>
              }
            />
            <Route
              path="/my-orders"
              element={
                <ProtectedRoute roles={["end_user"]}>
                  <CustomerOrders />
                </ProtectedRoute>
              }
            />
            <Route
              path="/vendor"
              element={
                <ProtectedRoute roles={["vendor"]}>
                  <VendorDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/admin"
              element={
                <ProtectedRoute roles={["admin"]}>
                  <AdminDashboard />
                </ProtectedRoute>
              }
            />
          </Routes>
        </main>
      </AuthProvider>
    </BrowserRouter>
  );
}
