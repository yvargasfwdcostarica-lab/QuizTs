import { useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Register.css";



function Register() {
  const navigate = useNavigate();
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "",
    role: "cliente"
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();

    if (!form.name || !form.email || !form.password) {
      alert("Todos los campos son obligatorios");
      return;
    }

    try {
      const response = await fetch("http://localhost:3001/users", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });

      if (!response.ok) {
        alert("Error al registrar el usuario");
        return;
      }

      alert("Usuario registrado correctamente");
      navigate("/login");
    } catch (error) {
      alert("Error: " + error.message);
    }
  };

  return (
    <div className="register-container">
      <h2>Registro</h2>

      <form onSubmit={handleSubmit}>
        <input
          placeholder="Nombre"
          onChange={(e) => setForm({ ...form, name: e.target.value })}
        />
        <br /><br />

        <input
          placeholder="Email"
          onChange={(e) => setForm({ ...form, email: e.target.value })}
        />
        <br /><br />

        <input
          type="password"
          placeholder="Contraseña"
          onChange={(e) => setForm({ ...form, password: e.target.value })}
        />
        <br /><br />

        <select
          onChange={(e) => setForm({ ...form, role: e.target.value })}
        >
          <option value="cliente">Cliente</option>
          <option value="admin">Admin</option>
        </select>
        <br /><br />

        <button type="submit">Registrarse</button>
      </form>
    </div>
  );
}

export default Register;