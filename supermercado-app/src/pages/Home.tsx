import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import "../styles/Home.css";

function Home() {
  const [products, setProducts] = useState<any[]>([]);
  const [adminEmail, setAdminEmail] = useState("");
  const [adminPassword, setAdminPassword] = useState("");
  const [showAdminForm, setShowAdminForm] = useState(false);
  const { addToCart } = useCart();
  const navigate = useNavigate();
  const savedUser = localStorage.getItem("user");
  const user = savedUser ? JSON.parse(savedUser) : null;

  const fetchProducts = async () => {
    try {
      const response = await fetch("http://localhost:3001/products");
      const data = await response.json();
      setProducts(data);
    } catch (error) {
      console.error("Error al cargar productos:", error);
    }
  };

  useEffect(() => {
    const load = async () => {
      await fetchProducts();
    };
    load();
  }, []);

  const handleAddToCart = (product: any) => {
    addToCart(product);
    alert(`${product.name} agregado al carrito`);
  };

  const handleAdminLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch("http://localhost:3001/users");
      const users = await response.json();

      // Buscar usuario con el email y contraseña proporcionados
      const user = users.find(
        (u: any) => u.email === adminEmail && u.password === adminPassword
      );

      if (!user) {
        alert("Credenciales incorrectas");
        return;
      }

      if (user.role !== "admin") {
        alert("Esta sección es solo para administradores");
        return;
      }

      localStorage.setItem("user", JSON.stringify(user));
      setAdminEmail("");
      setAdminPassword("");
      setShowAdminForm(false);
      navigate("/admin");
    } catch (error) {
      console.error("Error al intentar iniciar sesión:", error);
      alert("Error al conectar con el servidor");
    }
  };

  return (
    <div className="home-container">
      <h1>🛒 Supermercado Online</h1>
      <p>Bienvenido a nuestro supermercado.</p>
      <p>Compra fácil, rápido y seguro.</p>

      {/* Sección de acceso administrador */}
      <div className="admin-access-section">
        <button
          onClick={() => setShowAdminForm(!showAdminForm)}
          className="admin-toggle-btn"
        >
          {showAdminForm ? "Ocultar Acceso Administrador" : "Acceso Administrador"}
        </button>

        {user && (
          <div className="user-welcome-home">
            <p>Bienvenido de nuevo, <strong>{user.name}</strong>!</p>
            <button onClick={() => navigate("/perfil")} className="view-profile-btn">Ver Mi Perfil</button>
          </div>
        )}

        {showAdminForm && (
          <div className="admin-login-form">
            <h3>Iniciar Sesión - Administrador</h3>
            <form onSubmit={handleAdminLogin}>
              <input
                type="email"
                placeholder="Email del Administrador"
                value={adminEmail}
                onChange={(e) => setAdminEmail(e.target.value)}
                required
              />
              <input
                type="password"
                placeholder="Contraseña"
                value={adminPassword}
                onChange={(e) => setAdminPassword(e.target.value)}
                required
              />
              <button type="submit" className="admin-login-btn">Ingresar como Administrador</button>
            </form>
            <p className="admin-register-link">
              ¿No tienes cuenta de administrador?
              <span onClick={() => navigate("/register")} className="register-link">
                Regístrate aquí
              </span>
            </p>
          </div>
        )}
      </div>

      <div className="products-section">
        <h2>Nuestros Productos</h2>
        <div className="products-grid">
          {products.map(product => (
            <div key={product.id} className="product-card">
              <h3>{product.name}</h3>
              <p className="product-price">₡{product.price}</p>
              <button
                onClick={() => handleAddToCart(product)}
                className="add-to-cart-btn"
              >
                Agregar al Carrito
              </button>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

export default Home;