import { useEffect, useState } from "react";
import { Navigate } from "react-router-dom";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

const EMPTY_MOVIE = {
    name: "",
    language: "English",
    genre: "",
    releaseYear: "",
    rating: "",
    ticketPrice: "",
    poster: ""
};

export const AdminPage = () => {
    const { user, token } = useAuth();
    const [tab, setTab] = useState("movies");
    const [movies, setMovies] = useState([]);
    const [shows, setShows] = useState([]);
    const [movieForm, setMovieForm] = useState(EMPTY_MOVIE);
    const [showForm, setShowForm] = useState({ movie: "", showTime: "", availableSeats: 50 });
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    const loadData = async () => {
        try {
            const [mRes, sRes] = await Promise.all([
                apiRequest("/movies"),
                apiRequest("/shows")
            ]);
            const mList = mRes.data || mRes.movies || mRes || [];
            setMovies(mList);
            setShows(sRes.data || sRes.shows || sRes || []);
            if (mList.length > 0 && !showForm.movie) {
                setShowForm((prev) => ({ ...prev, movie: mList[0]._id }));
            }
        } catch (err) {
            setError(err.message);
        }
    };

    useEffect(() => {
        if (token && user?.role === "admin") {
            loadData();
        }
        // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    if (!token || user?.role !== "admin") {
        return <Navigate to="/login" replace />;
    }

    const handleAddMovie = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        try {
            await apiRequest("/movies/add", {
                method: "POST",
                body: JSON.stringify({
                    name: movieForm.name.trim(),
                    language: movieForm.language.trim() || "English",
                    genre: movieForm.genre.trim(),
                    releaseYear: Number(movieForm.releaseYear),
                    rating: Number(movieForm.rating),
                    ticketPrice: Number(movieForm.ticketPrice),
                    poster: movieForm.poster.trim()
                })
            });
            setMovieForm(EMPTY_MOVIE);
            setMessage("Movie added.");
            await loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleDeleteMovie = async (id) => {
        setError("");
        setMessage("");
        try {
            await apiRequest(`/movies/${id}`, { method: "DELETE" });
            setMessage("Movie deleted.");
            await loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    const handleAddShow = async (e) => {
        e.preventDefault();
        setError("");
        setMessage("");
        try {
            await apiRequest("/shows/add", {
                method: "POST",
                body: JSON.stringify({
                    movie: showForm.movie,
                    showTime: showForm.showTime.trim(),
                    availableSeats: Number(showForm.availableSeats)
                })
            });
            setShowForm((prev) => ({ ...prev, showTime: "" }));
            setMessage("Showtime added.");
            await loadData();
        } catch (err) {
            setError(err.message);
        }
    };

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-border pb-4 sm:flex-row sm:items-end">
                <div>
                    <h1 className="text-2xl font-bold text-foreground">Admin Console</h1>
                    <p className="mt-1 text-sm text-muted-foreground">
                        Manage movies and showtimes.
                    </p>
                </div>
                <div className="flex gap-2">
                    <button
                        type="button"
                        onClick={() => setTab("movies")}
                        className={`cursor-pointer rounded px-3.5 py-1.5 text-sm font-medium ${
                            tab === "movies"
                                ? "bg-[#0b0c0c] text-white"
                                : "border border-border bg-card text-foreground"
                        }`}
                    >
                        Movies ({movies.length})
                    </button>
                    <button
                        type="button"
                        onClick={() => setTab("shows")}
                        className={`cursor-pointer rounded px-3.5 py-1.5 text-sm font-medium ${
                            tab === "shows"
                                ? "bg-[#0b0c0c] text-white"
                                : "border border-border bg-card text-foreground"
                        }`}
                    >
                        Shows ({shows.length})
                    </button>
                </div>
            </div>

            {error && (
                <div className="mb-4 border-l-4 border-destructive bg-red-50 px-4 py-2.5 text-sm text-destructive">
                    {error}
                </div>
            )}
            {message && (
                <div className="mb-4 border-l-4 border-[#00703c] bg-emerald-50 px-4 py-2.5 text-sm text-[#00703c]">
                    {message}
                </div>
            )}

            {tab === "movies" && (
                <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
                    <form
                        onSubmit={handleAddMovie}
                        className="space-y-3 rounded border border-border bg-card p-5"
                    >
                        <h2 className="text-base font-semibold">Add Movie</h2>
                        <input
                            placeholder="Movie Name"
                            required
                            value={movieForm.name}
                            onChange={(e) => setMovieForm({ ...movieForm, name: e.target.value })}
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            placeholder="Language (e.g. English)"
                            required
                            value={movieForm.language}
                            onChange={(e) =>
                                setMovieForm({ ...movieForm, language: e.target.value })
                            }
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            placeholder="Genre (e.g. Action)"
                            required
                            value={movieForm.genre}
                            onChange={(e) => setMovieForm({ ...movieForm, genre: e.target.value })}
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            type="number"
                            placeholder="Release Year"
                            required
                            value={movieForm.releaseYear}
                            onChange={(e) =>
                                setMovieForm({ ...movieForm, releaseYear: e.target.value })
                            }
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            type="number"
                            min="1"
                            max="10"
                            step="0.1"
                            placeholder="Rating (1 - 10)"
                            required
                            value={movieForm.rating}
                            onChange={(e) => setMovieForm({ ...movieForm, rating: e.target.value })}
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            type="number"
                            min="1"
                            placeholder="Ticket Price (₹)"
                            required
                            value={movieForm.ticketPrice}
                            onChange={(e) =>
                                setMovieForm({ ...movieForm, ticketPrice: e.target.value })
                            }
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            type="url"
                            placeholder="Poster URL (optional)"
                            value={movieForm.poster}
                            onChange={(e) => setMovieForm({ ...movieForm, poster: e.target.value })}
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <button
                            type="submit"
                            className="w-full cursor-pointer rounded bg-[#1d70b8] py-2 text-sm font-medium text-white hover:bg-[#155a96]"
                        >
                            Add Movie
                        </button>
                    </form>

                    <div className="overflow-x-auto rounded border border-border bg-card">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border bg-muted text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Title</th>
                                    <th className="px-4 py-3">Genre</th>
                                    <th className="px-4 py-3">Price</th>
                                    <th className="px-4 py-3 text-right">Action</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {movies.map((m) => (
                                    <tr key={m._id}>
                                        <td className="px-4 py-3 font-medium">{m.name || m.title}</td>
                                        <td className="px-4 py-3 text-muted-foreground">{m.genre}</td>
                                        <td className="px-4 py-3">
                                            ₹{Number(m.ticketPrice ?? m.price ?? 0).toFixed(2)}
                                        </td>
                                        <td className="px-4 py-3 text-right">
                                            <button
                                                type="button"
                                                onClick={() => handleDeleteMovie(m._id)}
                                                className="cursor-pointer text-xs font-medium text-destructive hover:underline"
                                            >
                                                Delete
                                            </button>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}

            {tab === "shows" && (
                <div className="grid gap-8 lg:grid-cols-[320px_1fr] lg:items-start">
                    <form
                        onSubmit={handleAddShow}
                        className="space-y-3 rounded border border-border bg-card p-5"
                    >
                        <h2 className="text-base font-semibold">Add Showtime</h2>
                        <select
                            value={showForm.movie}
                            onChange={(e) => setShowForm({ ...showForm, movie: e.target.value })}
                            className="h-9 w-full rounded border border-input bg-card px-3 text-sm"
                        >
                            {movies.map((m) => (
                                <option key={m._id} value={m._id}>
                                    {m.title || m.name}
                                </option>
                            ))}
                        </select>
                        <input
                            placeholder="Showtime (e.g. 7:30 PM)"
                            required
                            value={showForm.showTime}
                            onChange={(e) => setShowForm({ ...showForm, showTime: e.target.value })}
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <input
                            type="number"
                            min="1"
                            placeholder="Available Seats"
                            required
                            value={showForm.availableSeats}
                            onChange={(e) =>
                                setShowForm({ ...showForm, availableSeats: e.target.value })
                            }
                            className="h-9 w-full rounded border border-input px-3 text-sm"
                        />
                        <button
                            type="submit"
                            className="w-full cursor-pointer rounded bg-[#1d70b8] py-2 text-sm font-medium text-white hover:bg-[#155a96]"
                        >
                            Add Show
                        </button>
                    </form>

                    <div className="overflow-x-auto rounded border border-border bg-card">
                        <table className="w-full text-left text-sm">
                            <thead className="border-b border-border bg-muted text-xs uppercase text-muted-foreground">
                                <tr>
                                    <th className="px-4 py-3">Showtime</th>
                                    <th className="px-4 py-3">Available Seats</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-border">
                                {shows.map((s) => (
                                    <tr key={s._id}>
                                        <td className="px-4 py-3 font-medium">
                                            {s.showTime || s.time || s._id}
                                        </td>
                                        <td className="px-4 py-3 text-muted-foreground">
                                            {s.availableSeats ?? "—"}
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                </div>
            )}
        </main>
    );
};
