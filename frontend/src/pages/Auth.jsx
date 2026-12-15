
import React, { useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import API from "../services/api";
import "./Auth.css";

function Auth() {
    const { role, action } = useParams();
    const navigate = useNavigate();

    const isRegister = action === "register";

    const [form, setForm] = useState({
        name: "",
        email: "",
        password: ""
    });

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const handleChange = (e) => {
        setForm({
            ...form,
            [e.target.name]: e.target.value
        });
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        setLoading(true);

        try {
            if (isRegister) {
                await API.post("/auth/register", {
                    ...form,
                    role
                });

                alert("Registration successful! Please login.");
                navigate(`/login/${role}`);
            } else {
                const response = await API.post("/auth/login", {
                    email: form.email,
                    password: form.password
                });

                const { token, user } = response.data;

                if (!token || !user) {
                    throw new Error("Invalid login response");
                }

                localStorage.setItem("token", token);
                localStorage.setItem("user", JSON.stringify(user));

                if (user.role === "patient") {
                    navigate("/patient/dashboard");
                } else if (user.role === "donor") {
                    navigate("/donor/dashboard");
                } else {
                    throw new Error("Invalid user role");
                }
            }
        } catch (err) {
            setError(
                err.response?.data?.message ||
                err.message ||
                "Something went wrong. Please try again."
            );
        } finally {
            setLoading(false);
        }
    };

    return (
        <div className="auth-page">
            <div className="auth-card">

                <Link to="/" className="auth-logo">
                    Hope<span>Bridge</span>
                </Link>

                <p className="auth-tagline">
                    Together, we can make a difference.
                </p>

                <h2>
                    {isRegister ? "Create Your Account" : "Welcome Back"}
                </h2>

                <p className="auth-subtitle">
                    {isRegister
                        ? `Join HopeBridge as a ${role}.`
                        : `Login to your ${role} account.`}
                </p>

                <form onSubmit={handleSubmit}>

                    {isRegister && (
                        <div className="form-group">
                            <label>Full Name</label>
                            <input
                                type="text"
                                name="name"
                                placeholder="Enter your name"
                                value={form.name}
                                onChange={handleChange}
                                required
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Email Address</label>
                        <input
                            type="email"
                            name="email"
                            placeholder="Enter your email"
                            value={form.email}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    <div className="form-group">
                        <label>Password</label>
                        <input
                            type="password"
                            name="password"
                            placeholder="Enter password"
                            value={form.password}
                            onChange={handleChange}
                            required
                        />
                    </div>

                    {error && (
                        <p className="auth-error">{error}</p>
                    )}

                    <button type="submit" disabled={loading}>
                        {loading
                            ? "Please wait..."
                            : isRegister ? "Register" : "Login"}
                    </button>

                </form>

                <p className="auth-switch">
                    {isRegister
                        ? "Already have an account?"
                        : "Don't have an account?"}
                    {" "}
                    <Link to={
                        isRegister
                            ? `/login/${role}`
                            : `/register/${role}`
                    }>
                        {isRegister ? "Login" : "Register"}
                    </Link>
                </p>

                <Link to="/" className="back-home">
                    Back to Home
                </Link>

            </div>
        </div>
    );
}

export default Auth;
