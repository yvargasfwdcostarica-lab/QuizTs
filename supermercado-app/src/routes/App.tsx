import { BrowserRouter, Routes, Route } from "react-router-dom";
import { CartProvider } from "../contexts/CartContext";

import Navbar from "../components/Navbar";

import Home from "../pages/Home";
import Cart from "../pages/Cart";
import Login from "../pages/Login";
import Register from "../pages/Register";
import AdminDashboard from "../pages/AdminDashboard";
import UserProfile from "../pages/UserProfile";

function App() {
  return (
    <CartProvider>
      <BrowserRouter>
        {/* Navbar visible en todas las páginas */}
        <Navbar />

        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/cart" element={<Cart />} />
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<Register />} />
          <Route path="/admin" element={<AdminDashboard />} />
          <Route path="/perfil" element={<UserProfile />} />
        </Routes>
      </BrowserRouter>
    </CartProvider>
  );
}

export default App;