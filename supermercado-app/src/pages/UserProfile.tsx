import "../styles/UserProfile.css";

import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/UserProfile.css";

function UserProfile() {
  const navigate = useNavigate();
  const savedUser = localStorage.getItem("user");
  const user = savedUser ? JSON.parse(savedUser) : null;
  const [orders, setOrders] = useState([]);

  useEffect(() => {
    if (!user) {
      navigate("/login");
      return;
    }
    fetch(`http://localhost:3001/orders?userId=${user.id}`)
      .then(res => res.json())
      .then(data => setOrders(data));
  }, [user, navigate]);

  const totalSpent = orders.reduce((sum, o) => sum + (o.total || 0), 0);

  const ordersByPayment = orders.reduce((acc, o) => {
    const key = o.payment || "efectivo";
    if (!acc[key]) acc[key] = [];
    acc[key].push(o);
    return acc;
  }, {});

  const totalByPayment = Object.fromEntries(
    Object.entries(ordersByPayment).map(([method, list]) => [
      method,
      list.reduce((s, o) => s + (o.total || 0), 0)
    ])
  );


  return (
    <div className="profile-container">
      <h2>Perfil de Usuario</h2>
      <p>Nombre: {user?.name}</p>
      <p>Email: {user?.email}</p>
      <p>Rol: {user?.role}</p>
      {orders.length > 0 && <p>Total gastado: ₡{totalSpent}</p>}

      <div className="user-orders">
        <h3>Mis Compras y Pagos</h3>
        {orders.length === 0 ? (
          <p>No has realizado ninguna compra todavía.</p>
        ) : (
          <>
            {Object.entries(ordersByPayment).map(([method, list]) => (
              <div key={method} className="payment-group">
                <h4>Pagos en {method === "efectivo" ? "Efectivo" : "Tarjeta"} (Total: ₡{totalByPayment[method]})</h4>
                {list.map(order => (
                  <div key={order.id} className="order-card">
                    <span>Pedido #{order.id} - ₡{order.total}</span>
                    <span>Envío: {order.shipping}</span>
                    {order.address && <span>Dirección: {order.address}</span>}
                    <details>
                      <summary>Artículos</summary>
                      <ul>
                        {order.items.map(item => (
                          <li key={item.id}>{item.name} x{item.quantity}</li>
                        ))}
                      </ul>
                    </details>
                  </div>
                ))}
              </div>
            ))}
          </>
        )}
      </div>
    </div>
  );
}

export default UserProfile;