import { useState } from "react";
import { useCart } from "../contexts/CartContext";
import "../styles/Cart.css";

function Cart() {
  const { cart, removeFromCart, updateQuantity, getTotal, clearCart } = useCart();
  const [showOptions, setShowOptions] = useState(false);
  const [shippingMethod, setShippingMethod] = useState("envio");
  const [paymentMethod, setPaymentMethod] = useState("efectivo");
  const [shippingAddress, setShippingAddress] = useState("");
  const [thankYouMessage, setThankYouMessage] = useState("");

  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : {};
  });

  const [guestInfo, setGuestInfo] = useState({ name: "", email: "", password: "" });


  const handleQuantityChange = (productId: number, newQuantity: string) => {
    updateQuantity(productId, parseInt(newQuantity));
  };

  const handleCheckout = async () => {
    if (cart.length === 0) {
      alert("El carrito está vacío");
      return;
    }

    // first click: expand options (including guest info if not logged)
    if (!showOptions) {
      setShowOptions(true);
      return;
    }

    let accountMessage = "";

    // if user not logged in, ensure guest details are provided and register/login
    if (!user.id) {
      const { name, email, password } = guestInfo;
      if (!name || !email || !password) {
        alert("Por favor completa tu nombre, correo y contraseña para continuar la compra");
        return;
      }

      try {
        // check if there's already a user with that email
        const checkResp = await fetch(
          `http://localhost:3001/users?email=${encodeURIComponent(email)}`
        );
        const existing = await checkResp.json();
        let savedUser;
        if (existing.length > 0) {
          savedUser = existing[0];
          if (savedUser.password !== password) {
            alert("Ya existe una cuenta con ese correo. Por favor inicia sesión o utiliza otro correo.");
            return;
          }
        } else {
          const createResp = await fetch("http://localhost:3001/users", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ name, email, password, role: "cliente" })
          });
          savedUser = await createResp.json();
          accountMessage = "\nSe creó una cuenta con tu correo. Usa tu email y contraseña para iniciar sesión en el futuro.";
        }
        localStorage.setItem("user", JSON.stringify(savedUser));
        setUser(savedUser);
        setGuestInfo({ name: "", email: "", password: "" });
      } catch (err) {
        console.error("Error al procesar usuario durante checkout", err);
        alert("No se pudo verificar el usuario. Intenta nuevamente más tarde.");
        return;
      }
    }

    // if shipping, ensure address provided
    if (shippingMethod === "envio" && !shippingAddress.trim()) {
      alert("Por favor ingrese la dirección de envío");
      return;
    }

    // send order to backend
    const savedItem = localStorage.getItem("user");
    const currentUser = savedItem ? JSON.parse(savedItem) : {};
    const order = {
      userId: currentUser.id,
      items: cart,
      total: getTotal(),
      shipping: shippingMethod,
      address: shippingMethod === "envio" ? shippingAddress : null,
      payment: paymentMethod,
      date: new Date().toISOString()
    };

    await fetch("http://localhost:3001/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(order)
    });

    let message = `Pedido realizado!\nTotal: ₡${order.total}\nPago: ${order.payment}`;
    if (order.shipping === "envio") {
      message += `\nEnvío a: ${order.address}\nGracias por tu compra, tu pedido está en camino!`;
    } else {
      message += `\nGracias por tu compra! Te esperamos en la tienda.`;
    }
    // if we registered a new account during checkout, notify customer
    if (accountMessage) {
      message += accountMessage;
    }

    // replace alert with pink box
    setThankYouMessage(message);
    clearCart();
    setShowOptions(false);
    setShippingMethod("envio");
    setPaymentMethod("efectivo");
    setShippingAddress("");
    setGuestInfo({ name: "", email: "", password: "" });

    // hide message after few seconds
    setTimeout(() => setThankYouMessage(""), 5000);
  };

  return (
    <div className="cart-container">
      <h1>🛒 Carrito de Compras</h1>
      {thankYouMessage && (
        <div className="thank-you-box">
          {thankYouMessage.split("\n").map((line, idx) => (
            <p key={idx}>{line}</p>
          ))}
        </div>
      )}

      {cart.length === 0 ? (
        <div className="empty-cart">
          <p>Tu carrito está vacío</p>
          <p>Agrega algunos productos desde la página principal</p>
        </div>
      ) : (
        <>
          <div className="cart-items">
            {cart.map(item => (
              <div key={item.id} className="cart-item">
                <div className="item-info">
                  <h3>{item.name}</h3>
                  <p className="item-price">₡{item.price} c/u</p>
                </div>

                <div className="quantity-controls">
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity - 1)}
                    className="quantity-btn"
                  >
                    -
                  </button>
                  <input
                    type="number"
                    min="1"
                    value={item.quantity}
                    onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                    className="quantity-input"
                  />
                  <button
                    onClick={() => updateQuantity(item.id, item.quantity + 1)}
                    className="quantity-btn"
                  >
                    +
                  </button>
                </div>

                <div className="item-total">
                  <p>₡{item.price * item.quantity}</p>
                </div>

                <button
                  onClick={() => removeFromCart(item.id)}
                  className="remove-btn"
                >
                  🗑️
                </button>
              </div>
            ))}
          </div>

          <div className="cart-summary">
            <div className="total-section">
              <h2>Total a Pagar: ₡{getTotal()}</h2>
            </div>

            {showOptions && (
              <div className="checkout-options">
                <div className="option-group">
                  <label>Método de envío:</label>
                  <label>
                    <input
                      type="radio"
                      name="shipping"
                      value="envio"
                      checked={shippingMethod === "envio"}
                      onChange={(e) => setShippingMethod(e.target.value)}
                    /> Envío
                  </label>
                  <label>
                    <input
                      type="radio"
                      name="shipping"
                      value="recoger"
                      checked={shippingMethod === "recoger"}
                      onChange={(e) => setShippingMethod(e.target.value)}
                    /> Recoger en tienda
                  </label>
                </div>

                {!user.id && (
              <div className="guest-info-section">
                <h3>Datos del Cliente</h3>
                <input
                  type="text"
                  placeholder="Nombre"
                  value={guestInfo.name}
                  onChange={(e) => setGuestInfo({ ...guestInfo, name: e.target.value })}
                />
                <input
                  type="email"
                  placeholder="Correo electrónic"
                  value={guestInfo.email}
                  onChange={(e) => setGuestInfo({ ...guestInfo, email: e.target.value })}
                />
                <input
                  type="password"
                  placeholder="Contraseña"
                  value={guestInfo.password}
                  onChange={(e) => setGuestInfo({ ...guestInfo, password: e.target.value })}
                />
              </div>
            )}

            <div className="option-group">
                  <label>Método de pago:</label>
                  <select
                    value={paymentMethod}
                    onChange={(e) => setPaymentMethod(e.target.value)}
                  >
                    <option value="efectivo">Efectivo</option>
                    <option value="tarjeta">Tarjeta</option>
                  </select>
                </div>

                {shippingMethod === "envio" && (
                  <div className="option-group">
                    <label>Dirección de envío:</label>
                    <input
                      type="text"
                      value={shippingAddress}
                      onChange={(e) => setShippingAddress(e.target.value)}
                      placeholder="Calle, número, ciudad..."
                    />
                  </div>
                )}
              </div>
            )}

            <div className="cart-actions">
              <button onClick={clearCart} className="clear-cart-btn">
                Vaciar Carrito
              </button>
              <button onClick={handleCheckout} className="checkout-btn">
                Finalizar Compra
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

export default Cart;