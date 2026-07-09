import React, { useState } from "react";
import { useAuth } from "../../authContext";
import { Link, useNavigate } from "react-router-dom";
import api from "../../api/Axios";
import "./auth.css";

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
      alert("Please fill all fields");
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

      alert("Signup successful!");
      navigate("/");
    } catch (err) {
      console.error("Signup Error:", err);
      alert(err.response?.data?.message || "Signup failed");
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
            value={username}
            onChange={(e) => setUsername(e.target.value)}
            disabled={loading}
          />
        </div>

        <div>
          <label className="label">Email</label>
          <input
            className="input"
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