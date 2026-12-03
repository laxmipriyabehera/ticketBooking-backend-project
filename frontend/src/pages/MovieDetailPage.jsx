import { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import { apiRequest } from "../api/client";
import { useAuth } from "../context/AuthContext";

export const MovieDetailPage = () => {
    const { id } = useParams();
    const { token } = useAuth();
    const navigate = useNavigate();

    const [movie, setMovie] = useState(null);
    const [shows, setShows] = useState([]);
    const [selectedShow, setSelectedShow] = useState("");
    const [seats, setSeats] = useState(1);
    const [loading, setLoading] = useState(true);
    const [booking, setBooking] = useState(false);
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const [movieRes, showsRes] = await Promise.all([
                    apiRequest(`/movies/${id}`),
                    apiRequest("/shows")
                ]);
                const movieData = movieRes.data || movieRes.movie || movieRes;
                setMovie(movieData);
                const allShows = showsRes.data || showsRes.shows || showsRes || [];
                const related = allShows.filter(
                    (s) => s.movie === id || s.movie?._id === id
                );
                setShows(related);
                if (related.length > 0) setSelectedShow(related[0]._id);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, [id]);

    const handleBook = async (e) => {
        e.preventDefault();
        if (!token) {
            navigate("/login");
            return;
        }
        setError("");
        setMessage("");
        setBooking(true);

        try {
            await apiRequest("/bookings/add", {
                method: "POST",
                body: JSON.stringify({
                    showId: selectedShow,
                    seats: Number(seats)
                })
            });
            setMessage("Booking confirmed.");
        } catch (err) {
            setError(err.message);
        } finally {
            setBooking(false);
        }
    };

    if (loading) {
        return (
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <p className="text-sm text-muted-foreground">Loading movie details...</p>
            </main>
        );
    }

    if (!movie) {
        return (
            <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
                <p className="text-sm text-muted-foreground">Movie not found.</p>
            </main>
        );
    }

    const ticketPrice = Number(movie.price || 0);
    const totalAmount = ticketPrice * Number(seats || 1);

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <Link
                to="/"
                className="mb-6 inline-flex items-center gap-1.5 text-sm font-medium text-[#1d70b8] hover:underline"
            >
                <ArrowLeft className="h-4 w-4" />
                Back to Movies
            </Link>

            <div className="grid gap-8 lg:grid-cols-[1fr_400px] lg:items-start">
                {/* Left: GOV.UK Summary List */}
                <section className="rounded border border-border bg-card p-6">
                    <h1 className="text-2xl font-bold text-foreground sm:text-3xl">
                        {movie.title || movie.name}
                    </h1>

                    <dl className="mt-6 divide-y divide-border border-t border-b border-border text-sm">
                        <div className="grid grid-cols-3 py-3">
                            <dt className="font-semibold text-foreground">Genre</dt>
                            <dd className="col-span-2 text-muted-foreground">{movie.genre || "N/A"}</dd>
                        </div>
                        <div className="grid grid-cols-3 py-3">
                            <dt className="font-semibold text-foreground">Release Year</dt>
                            <dd className="col-span-2 text-muted-foreground">
                                {movie.releaseYear || "N/A"}
                            </dd>
                        </div>
                        <div className="grid grid-cols-3 py-3">
                            <dt className="font-semibold text-foreground">Rating</dt>
                            <dd className="col-span-2 text-muted-foreground">{movie.rating ?? "N/A"}</dd>
                        </div>
                        <div className="grid grid-cols-3 py-3">
                            <dt className="font-semibold text-foreground">Ticket Price</dt>
                            <dd className="col-span-2 font-semibold text-foreground">
                                ₹{ticketPrice.toFixed(2)}
                            </dd>
                        </div>
                    </dl>
                </section>

                {/* Right: Structured Booking Form */}
                <form onSubmit={handleBook} className="rounded border border-border bg-card p-6">
                    <h2 className="mb-4 border-b border-border pb-3 text-base font-bold text-foreground">
                        Book Seats
                    </h2>

                    {error && (
                        <div
                            role="alert"
                            className="mb-4 border-l-4 border-destructive bg-red-50 px-3 py-2 text-xs text-destructive"
                        >
                            {error}
                        </div>
                    )}
                    {message && (
                        <div
                            role="status"
                            className="mb-4 border-l-4 border-[#00703c] bg-emerald-50 px-3 py-2 text-xs text-[#00703c]"
                        >
                            {message}
                        </div>
                    )}

                    {shows.length === 0 ? (
                        <p className="text-sm text-muted-foreground">
                            No shows scheduled for this movie yet.
                        </p>
                    ) : (
                        <div className="space-y-4">
                            <div className="space-y-1.5">
                                <label
                                    htmlFor="showtime-select"
                                    className="block text-xs font-semibold text-foreground"
                                >
                                    Select Showtime
                                </label>
                                <select
                                    id="showtime-select"
                                    value={selectedShow}
                                    onChange={(e) => setSelectedShow(e.target.value)}
                                    className="h-9 w-full rounded border border-input bg-card px-3 text-sm focus:border-foreground focus:outline-none focus:ring-2 focus:ring-[#ffdd00]"
                                >
                                    {shows.map((s) => (
                                        <option key={s._id} value={s._id}>
                                            {s.showTime || s.time || s._id} ({s.availableSeats ?? "—"} seats)
                                        </option>
                                    ))}
                                </select>
                            </div>

                            <div className="space-y-1.5">
                                <label
                                    htmlFor="seats-input"
                                    className="block text-xs font-semibold text-foreground"
                                >
                                    Number of Seats
                                </label>
                                <input
                                    id="seats-input"
                                    type="number"
                                    min="1"
                                    max="10"
                                    value={seats}
                                    onChange={(e) => setSeats(e.target.value)}
                                    className="h-9 w-full rounded border border-input bg-card px-3 text-sm focus:border-foreground focus:outline-none focus:ring-2 focus:ring-[#ffdd00]"
                                />
                            </div>

                            <div className="flex items-center justify-between border-t border-border pt-3 text-sm">
                                <span className="text-muted-foreground">Total Payable</span>
                                <span className="text-base font-bold text-foreground">
                                    ₹{totalAmount.toFixed(2)}
                                </span>
                            </div>

                            <button
                                type="submit"
                                disabled={booking}
                                className="w-full cursor-pointer rounded bg-[#00703c] py-2 text-sm font-medium text-white hover:bg-[#005a30] disabled:opacity-50"
                            >
                                {booking ? "Booking..." : "Confirm Booking"}
                            </button>
                        </div>
                    )}
                </form>
            </div>
        </main>
    );
};
