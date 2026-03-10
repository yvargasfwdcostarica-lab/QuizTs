import { Link } from "react-router-dom";
import { useCart } from "../contexts/CartContext";
import '../styles/Navbar.css'

function Navbar() {
  const { getCartCount } = useCart();
  const cartCount = getCartCount();

  const savedUser = localStorage.getItem("user");
  const user = savedUser ? JSON.parse(savedUser) : null;

  const handleLogout = () => {
    localStorage.removeItem("user");
    window.location.href = "/login";
  };

  return (
    <nav style={{ padding: "10px", background: "#ddd" }}>
      <Link to="/">Inicio</Link> |{" "}
      <Link to="/cart" className="cart-link">
        Carrito {cartCount > 0 && <span className="cart-count">({cartCount})</span>}
      </Link>
      {user ? (
        <>
          | <Link to="/perfil">Mi Perfil</Link> | <button onClick={handleLogout} className="logout-btn">Cerrar Sesión</button>
        </>
      ) : (
        <>
          | <Link to="/login">Iniciar Sesión</Link> | <Link to="/register">Registrarse</Link>
        </>
      )}
    </nav>
  );
}

export default Navbar;
