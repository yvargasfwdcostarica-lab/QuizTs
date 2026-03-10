import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/Login.css";

  
interface User {
  email: string;
  role: string;
  // Add other fields if necessary
}

function Login() {
  const [email, setEmail] = useState<string>("");
  const [password, setPassword] = useState<string>("");
  const navigate = useNavigate();

  // show message if already logged in but still allow login/change account
  const [existingUser, setExistingUser] = useState<User | null>(() => {
    const savedUser = localStorage.getItem("user");
    return savedUser ? JSON.parse(savedUser) : null;
  });

  const handleLogout = () => {
    localStorage.removeItem("user");
    setExistingUser(null);
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();

    try {
      const response = await fetch(
        `http://localhost:3001/users?email=${encodeURIComponent(email)}`
      );

      if (!response.ok) {
        throw new Error("Error en la conexión");
      }

      const users: User[] = await response.json();

      // Find user with matching password (case sensitive)
      const user = users.find((u: any) => u.password === password);

      if (!user) {
        alert("Credenciales incorrectas");
        return;
      }

      localStorage.setItem("user", JSON.stringify(user));
      alert("Credenciales correctas");

      if (user.role === "admin") {
        window.location.href = "/admin";
      } else {
        window.location.href = "/perfil";
      }
    } catch (err) {
      console.error(err);
      alert("No se pudo iniciar sesión. Intente nuevamente más tarde.");
    }
  };

  return (
    <div className="login-container">
      <h2>Login de Cliente</h2>
      <p>Ingrese sus credenciales para ver sus compras y pagos realizados.</p>

      {existingUser && (
        <div className="already-logged">
          <p>Ya has iniciado sesión como <strong>{existingUser.email}</strong>.</p>
          <button onClick={handleLogout}>Cerrar sesión para ingresar con otra cuenta</button>
        </div>
      )}

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email"
          value={email}
          required
          onChange={(e) => setEmail(e.target.value)}
        />
        <br /><br />

        <input
          type="password"
          placeholder="Contraseña"
          value={password}
          required
          onChange={(e) => setPassword(e.target.value)}
        />
        <br /><br />

        <button type="submit" disabled={!email || !password}>
          Ingresar
        </button>
      </form>
    </div>
  );
}

export default Login;