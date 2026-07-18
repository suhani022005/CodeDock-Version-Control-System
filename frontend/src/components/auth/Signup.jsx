import React, { useState } from "react";
import { useAuth } from "../../authContext";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/Axios";
import "./auth.css";
import Swal from "sweetalert2";

import logo from "../../assets/codedoc-logo.png";

const Signup = () => {
  const navigate = useNavigate();
  const { setCurrentUser } = useAuth();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSignup = async (e) => {
    e.preventDefault();

if (!username.trim() || !email.trim() || !password.trim()) {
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

      const res = await api.post("/user/signup", {
        username: username.trim(),
        email: email.trim(),
        password: password.trim(),
      });

      const { token, userId } = res.data;

      localStorage.setItem("token", token);
      localStorage.setItem("userId", userId);

      setCurrentUser(userId);

      setUsername("");
      setEmail("");
      setPassword("");

      Swal.fire({
  icon: "success",
  title: "Signup Successful!",
  text: "Your account has been created.",
  background: "#161b22",
  color: "#fff",
  confirmButtonColor: "#238636",
}).then(() => {
  navigate("/");
});
    } catch (err) {
      console.error("Signup Error:", err);
      Swal.fire({
  icon: "error",
  title: "Signup Failed",
  text: err.response?.data?.message || "Signup failed",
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
        <h1>Create Account</h1>
      </div>

      <form className="login-box" onSubmit={handleSignup}>
        <div>
          <label className="label">Username</label>
          <input
            className="input"
            type="text"
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
        </div>

        <div>
          <label className="label">Email</label>
          <input
            className="input"
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            disabled={loading}
          />
        </div>

        <div>
          <label className="label">Password</label>
          <input
            className="input"
            type="password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            disabled={loading}
          />
        </div>

        <button className="login-btn" disabled={loading} type="submit">
          {loading ? "Creating..." : "Sign Up"}
        </button>
      </form>

      <div className="pass-box">
        <p>
          Already have account? <Link to="/auth">Login</Link>
        </p>
      </div>
    </div>
  );
};

export default Signup;