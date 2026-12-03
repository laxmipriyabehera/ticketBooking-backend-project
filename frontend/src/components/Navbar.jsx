import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { Menu, X } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const Navbar = () => {
    const { user, logout } = useAuth();
    const navigate = useNavigate();
    const [open, setOpen] = useState(false);

    const handleLogout = () => {
        logout();
        setOpen(false);
        navigate("/");
    };

    const linkClass = ({ isActive }) =>
        `border-b-2 py-1 text-sm font-medium transition-colors ${
            isActive
                ? "border-white text-white"
                : "border-transparent text-slate-300 hover:border-slate-400 hover:text-white"
        }`;

    return (
        <header className="border-b-4 border-[#1d70b8] bg-[#0b0c0c] text-white">
            <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8">
                <Link to="/" className="text-lg font-bold tracking-tight text-white">
                    CineDesk
                </Link>

                <button
                    type="button"
                    className="rounded border border-slate-600 p-2 text-white md:hidden"
                    aria-label="Toggle navigation"
                    onClick={() => setOpen((prev) => !prev)}
                >
                    {open ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
                </button>

                <nav className="hidden items-center gap-6 md:flex">
                    <NavLink to="/" end className={linkClass}>
                        Movies &amp; Showtimes
                    </NavLink>
                    {user?.role === "admin" && (
                        <NavLink to="/admin" className={linkClass}>
                            Admin Console
                        </NavLink>
                    )}

                    {!user ? (
                        <Link
                            to="/login"
                            className="rounded bg-[#1d70b8] px-3.5 py-1.5 text-sm font-medium text-white hover:bg-[#155a96]"
                        >
                            Sign In
                        </Link>
                    ) : (
                        <div className="flex items-center gap-4 border-l border-slate-700 pl-4">
                            <span className="text-sm text-slate-300">
                                {user.name}
                            </span>
                            <button
                                type="button"
                                onClick={handleLogout}
                                className="cursor-pointer rounded border border-slate-500 px-3 py-1 text-sm font-medium text-white hover:bg-slate-800"
                            >
                                Sign out
                            </button>
                        </div>
                    )}
                </nav>
            </div>

            {open && (
                <div className="flex flex-col gap-3 border-t border-slate-800 bg-[#0b0c0c] px-4 py-4 md:hidden">
                    <NavLink to="/" end className={linkClass} onClick={() => setOpen(false)}>
                        Movies &amp; Showtimes
                    </NavLink>
                    {!user ? (
                        <Link
                            to="/login"
                            onClick={() => setOpen(false)}
                            className="inline-block w-fit rounded bg-[#1d70b8] px-3.5 py-1.5 text-sm font-medium text-white"
                        >
                            Sign In
                        </Link>
                    ) : (
                        <button
                            type="button"
                            onClick={handleLogout}
                            className="w-fit rounded border border-slate-500 px-3 py-1.5 text-sm font-medium text-white"
                        >
                            Sign out
                        </button>
                    )}
                </div>
            )}
        </header>
    );
};
