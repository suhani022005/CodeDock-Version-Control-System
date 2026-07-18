import React, { useState } from "react";
import { useAuth } from "../../authContext";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/Axios";
import "./auth.css";
import Swal from "sweetalert2";

import logo from "../../assets/codedoc-logo.png";

const Login = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleLogin = async (e) => {
    e.preventDefault();

    if (!email.trim() || !password.trim()) {
      Swal.fire({
        icon: "warning",
        title: "Missing Fields",
        text: "Please fill all fields",
        background: "#161b22",
        color: "#fff",
        confirmButtonColor: "#238636",
      });
      return;
    }

    try {
      setLoading(true);

      const res = await api.post("/user/login", {
        email: email.trim(),
        password: password.trim(),
      });

      const { token, userId } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("userId", userId);

      setCurrentUser(userId);

      setEmail("");
      setPassword("");

      Swal.fire({
        icon: "success",
        title: "Login Successful!",
        text: "Welcome back to CodeDock.",
        background: "#161b22",
        color: "#fff",
        confirmButtonColor: "#238636",
      }).then(() => {
        navigate("/");
      });

    } catch (err) {
      console.error("Login Error:", err);

      Swal.fire({
        icon: "error",
        title: "Login Failed",
        text: err.response?.data?.message || "Login failed",
        background: "#161b22",
        color: "#fff",
        confirmButtonColor: "#d33",
      });

    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <div className="login-logo-container">
        <img src={logo} alt="Logo" className="logo-login" />
      </div>

      <div className="login-heading">
        <h1>Sign In</h1>
      </div>

      <form className="login-box" onSubmit={handleLogin}>
        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            value={email}
            disabled={loading}
            onChange={(e) => setEmail(e.target.value)}
          />
        </div>

        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            disabled={loading}
            onChange={(e) => setPassword(e.target.value)}
          />
        </div>

        <button className="login-btn" disabled={loading} type="submit">
          {loading ? "Loading..." : "Login"}
        </button>
      </form>

      <div className="pass-box">
        <p>
          New to CodeDock? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;