import { useEffect, useState } from "react";
import "../styles/AdminDashboard.css";


interface Product {
  id: number;
  name: string;
  price: string | number;
}

interface User {
  id: number;
  name: string;
  email: string;
  password?: string;
  role: string;
}

interface OrderItem {
  id: number;
  name: string;
  quantity: number;
  price: number;
}

interface Order {
  id: number;
  total: number;
  shipping: string;
  payment: string;
  items: OrderItem[];
}

function AdminDashboard() {
  const [products, setProducts] = useState<Product[]>([]);
  const [newProduct, setNewProduct] = useState({ name: "", price: "" });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);

  const [users, setUsers] = useState<User[]>([]);
  const [newUser, setNewUser] = useState({ name: "", email: "", password: "", role: "cliente" });
  const [editingUser, setEditingUser] = useState<User | null>(null);

  const [orders, setOrders] = useState<Order[]>([]);

  const fetchProducts = async () => {
    const res = await fetch("http://localhost:3001/products");
    const data = await res.json();
    setProducts(data);
  };

  const fetchUsers = async () => {
    const res = await fetch("http://localhost:3001/users");
    const data = await res.json();
    setUsers(data);
  };

  const fetchOrders = async () => {
    const res = await fetch("http://localhost:3001/orders");
    const data = await res.json();
    setOrders(data);
  };

  useEffect(() => {
    const loadAll = async () => {
      await fetchProducts();
      await fetchUsers();
      await fetchOrders();
    };
    loadAll();
  }, []);

  const deleteProduct = async (id: number) => {
    await fetch(`http://localhost:3001/products/${id}`, {
      method: "DELETE"
    });
    fetchProducts();
  };

  const addProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    const productData = editingProduct ? editingProduct : newProduct;
    if (!productData.name || !productData.price) {
      alert("Todos los campos son obligatorios");
      return;
    }

    if (editingProduct) {
      await fetch(`http://localhost:3001/products/${editingProduct.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...editingProduct, price: parseFloat(editingProduct.price.toString()) })
      });
      setEditingProduct(null);
    } else {
      await fetch("http://localhost:3001/products", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...newProduct, price: parseFloat(newProduct.price) })
      });
      setNewProduct({ name: "", price: "" });
    }
    fetchProducts();
  };

  const addUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newUser.name || !newUser.email || !newUser.password) {
      alert("Todos los campos son obligatorios");
      return;
    }
    await fetch("http://localhost:3001/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(newUser)
    });
    setNewUser({ name: "", email: "", password: "", role: "cliente" });
    fetchUsers();
  };

  const updateUser = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingUser) return;
    if (!editingUser.name || !editingUser.email || !editingUser.password) {
      alert("Todos los campos son obligatorios");
      return;
    }
    if (editingUser) {
      await fetch(`http://localhost:3001/users/${editingUser.id}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(editingUser)
      });
    }
    setEditingUser(null);
    fetchUsers();
  };

  const deleteUser = async (id: number) => {
    await fetch(`http://localhost:3001/users/${id}`, {
      method: "DELETE"
    });
    fetchUsers();
  };

  return (
    <div className="admin-container">
      <h2>Dashboard Administrador</h2>

      <div className="add-product-form">
        <h3>{editingProduct ? "Editar Producto" : "Agregar Producto"}</h3>
        <form onSubmit={addProduct}>
          <input
            type="text"
            placeholder="Nombre del producto"
            value={editingProduct ? editingProduct.name : newProduct.name}
            onChange={(e) => editingProduct ? setEditingProduct({ ...editingProduct, name: e.target.value }) : setNewProduct({ ...newProduct, name: e.target.value })}
          />
          <input
            type="number"
            placeholder="Precio"
            value={editingProduct ? editingProduct.price : newProduct.price}
            onChange={(e) => editingProduct ? setEditingProduct({ ...editingProduct, price: e.target.value }) : setNewProduct({ ...newProduct, price: e.target.value })}
          />
          <button type="submit">{editingProduct ? "Actualizar" : "Agregar"}</button>
          {editingProduct && <button type="button" onClick={() => setEditingProduct(null)}>Cancelar</button>}
        </form>
      </div>

      <div className="products-list">
        <h3>Productos</h3>
        {products.map(product => (
          <div key={product.id} className="product-card">
            <span>{product.name} - ₡{product.price}</span>
            <div>
              <button onClick={() => setEditingProduct(product)}>
                Editar
              </button>
              <button onClick={() => deleteProduct(product.id)}>
                Eliminar
              </button>
            </div>
          </div>
        ))}
      </div>

      <div className="add-user-form">
        <h3>{editingUser ? "Editar Usuario" : "Agregar Usuario"}</h3>
        <form onSubmit={editingUser ? updateUser : addUser}>
          <input
            type="text"
            placeholder="Nombre"
            value={editingUser ? editingUser.name : newUser.name}
            onChange={(e) => editingUser ? setEditingUser({ ...editingUser, name: e.target.value }) : setNewUser({ ...newUser, name: e.target.value })}
          />
          <input
            type="email"
            placeholder="Email"
            value={editingUser ? editingUser.email : newUser.email}
            onChange={(e) => editingUser ? setEditingUser({ ...editingUser, email: e.target.value }) : setNewUser({ ...newUser, email: e.target.value })}
          />
          <input
            type="password"
            placeholder="Contraseña"
            value={editingUser ? editingUser.password : newUser.password}
            onChange={(e) => editingUser ? setEditingUser({ ...editingUser, password: e.target.value }) : setNewUser({ ...newUser, password: e.target.value })}
          />
          <select
            value={editingUser ? editingUser.role : newUser.role}
            onChange={(e) => editingUser ? setEditingUser({ ...editingUser, role: e.target.value }) : setNewUser({ ...newUser, role: e.target.value })}
          >
            <option value="cliente">Cliente</option>
            <option value="admin">Admin</option>
          </select>
          <button type="submit">{editingUser ? "Actualizar" : "Agregar"}</button>
          {editingUser && <button type="button" onClick={() => setEditingUser(null)}>Cancelar</button>}
        </form>
      </div>

      <div className="users-list">
        <h3>Usuarios Registrados</h3>
        {users.map(user => (
          <div key={user.id} className="user-card">
            <span>{user.name} - {user.email} - {user.role}</span>
            <button onClick={() => setEditingUser(user)}>
              Editar
            </button>
            <button onClick={() => deleteUser(user.id)}>
              Eliminar
            </button>
          </div>
        ))}
      </div>

      <div className="orders-list">
        <h3>Pedidos Recibidos</h3>
        {orders.length === 0 ? (
          <p>No hay pedidos aún.</p>
        ) : (
          orders.map(order => (
            <div key={order.id} className="order-card">
              <span>Pedido #{order.id} - ₡{order.total} - {order.shipping} - {order.payment}</span>
              <details>
                <summary>Artículos</summary>
                <ul>
                  {order.items.map(item => (
                    <li key={item.id}>{item.name} x{item.quantity}</li>
                  ))}
                </ul>
              </details>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

export default AdminDashboard;