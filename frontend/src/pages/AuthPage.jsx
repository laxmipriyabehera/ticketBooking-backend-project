import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Eye, EyeOff } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export const AuthPage = () => {
    const [mode, setMode] = useState("login");
    const [form, setForm] = useState({ name: "", email: "", password: "" });
    const [showPassword, setShowPassword] = useState(false);
    const [fieldErrors, setFieldErrors] = useState({});
    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const { saveSession } = useAuth();
    const navigate = useNavigate();

    const validate = () => {
        const errors = {};
        if (mode === "register" && form.name.trim().length < 2) {
            errors.name = "Name must be at least 2 characters.";
        }
        if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
            errors.email = "Enter a valid email address.";
        }
        if (!form.password || form.password.length < 6) {
            errors.password = "Password must be at least 6 characters.";
        }
        setFieldErrors(errors);
        return Object.keys(errors).length === 0;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError("");
        if (!validate()) return;

        setLoading(true);
        try {
            const endpoint = mode === "login" ? "/auth/login" : "/auth/register-customer";
            const payload =
                mode === "login"
                    ? { email: form.email.trim(), password: form.password }
                    : {
                          name: form.name.trim(),
                          email: form.email.trim(),
                          password: form.password
                      };

            const res = await apiRequest(endpoint, {
                method: "POST",
                body: JSON.stringify(payload)
            });

            if (res.token) {
                saveSession(
                    res.user || { name: form.name || form.email, role: "customer" },
                    res.token
                );
                navigate("/");
            } else {
                setMode("login");
            }
        } catch (err) {
            setError(err.message);
        } finally {
            setLoading(false);
        }
    };

    return (
        <main className="mx-auto flex max-w-7xl justify-center px-4 py-12 sm:px-6 lg:px-8">
            <div className="w-full max-w-md rounded-md border border-border bg-card p-6">
                <div className="mb-5 grid grid-cols-2 border-b border-border">
                    <button
                        type="button"
                        onClick={() => {
                            setMode("login");
                            setFieldErrors({});
                            setError("");
                        }}
                        className={`cursor-pointer border-b-2 pb-2 text-sm font-medium ${
                            mode === "login"
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground"
                        }`}
                    >
                        Sign In
                    </button>
                    <button
                        type="button"
                        onClick={() => {
                            setMode("register");
                            setFieldErrors({});
                            setError("");
                        }}
                        className={`cursor-pointer border-b-2 pb-2 text-sm font-medium ${
                            mode === "register"
                                ? "border-primary text-foreground"
                                : "border-transparent text-muted-foreground"
                        }`}
                    >
                        Register
                    </button>
                </div>

                <h1 className="mb-4 text-xl font-semibold text-foreground">
                    {mode === "login" ? "Sign in to CineDesk" : "Create Customer Account"}
                </h1>

                {error && (
                    <div className="mb-4 rounded-md bg-red-50 px-3 py-2 text-xs text-destructive">
                        {error}
                    </div>
                )}

                <form onSubmit={handleSubmit} noValidate className="space-y-4">
                    {mode === "register" && (
                        <div className="space-y-1">
                            <label className="text-xs font-medium text-muted-foreground">Name</label>
                            <input
                                type="text"
                                value={form.name}
                                onChange={(e) => {
                                    setForm({ ...form, name: e.target.value });
                                    setFieldErrors((prev) => ({ ...prev, name: "" }));
                                }}
                                className={`h-9 w-full rounded-md border px-3 text-sm focus:outline-none ${
                                    fieldErrors.name
                                        ? "border-destructive"
                                        : "border-input focus:border-primary"
                                }`}
                            />
                            {fieldErrors.name && (
                                <p className="text-xs text-destructive">{fieldErrors.name}</p>
                            )}
                        </div>
                    )}

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Email</label>
                        <input
                            type="email"
                            value={form.email}
                            onChange={(e) => {
                                setForm({ ...form, email: e.target.value });
                                setFieldErrors((prev) => ({ ...prev, email: "" }));
                            }}
                            className={`h-9 w-full rounded-md border px-3 text-sm focus:outline-none ${
                                fieldErrors.email
                                    ? "border-destructive"
                                    : "border-input focus:border-primary"
                            }`}
                        />
                        {fieldErrors.email && (
                            <p className="text-xs text-destructive">{fieldErrors.email}</p>
                        )}
                    </div>

                    <div className="space-y-1">
                        <label className="text-xs font-medium text-muted-foreground">Password</label>
                        <div className="relative">
                            <input
                                type={showPassword ? "text" : "password"}
                                value={form.password}
                                onChange={(e) => {
                                    setForm({ ...form, password: e.target.value });
                                    setFieldErrors((prev) => ({ ...prev, password: "" }));
                                }}
                                className={`h-9 w-full rounded-md border pr-10 pl-3 text-sm focus:outline-none ${
                                    fieldErrors.password
                                        ? "border-destructive"
                                        : "border-input focus:border-primary"
                                }`}
                            />
                            <button
                                type="button"
                                aria-label={showPassword ? "Hide password" : "Show password"}
                                onClick={() => setShowPassword((prev) => !prev)}
                                className="absolute top-2 right-2.5 cursor-pointer text-muted-foreground hover:text-foreground"
                            >
                                {showPassword ? (
                                    <EyeOff className="h-4 w-4" />
                                ) : (
                                    <Eye className="h-4 w-4" />
                                )}
                            </button>
                        </div>
                        {fieldErrors.password && (
                            <p className="text-xs text-destructive">{fieldErrors.password}</p>
                        )}
                    </div>

                    <button
                        type="submit"
                        disabled={loading}
                        className="w-full cursor-pointer rounded-md bg-primary py-2 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-50"
                    >
                        {loading ? "Please wait..." : mode === "login" ? "Sign In" : "Register"}
                    </button>
                </form>
            </div>
        </main>
    );
};
