import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Search, Star } from "lucide-react";
import { apiRequest } from "../api/client";

export const MoviesPage = () => {
    const [movies, setMovies] = useState([]);
    const [shows, setShows] = useState([]);
    const [search, setSearch] = useState("");
    const [genre, setGenre] = useState("All");
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState("");

    useEffect(() => {
        const load = async () => {
            try {
                const [moviesRes, showsRes] = await Promise.all([
                    apiRequest("/movies"),
                    apiRequest("/shows")
                ]);
                setMovies(moviesRes.data || moviesRes.movies || moviesRes || []);
                setShows(showsRes.data || showsRes.shows || showsRes || []);
            } catch (err) {
                setError(err.message);
            } finally {
                setLoading(false);
            }
        };
        load();
    }, []);

    const genres = useMemo(() => {
        const set = new Set(movies.map((m) => m.genre).filter(Boolean));
        return ["All", ...Array.from(set)];
    }, [movies]);

    const filtered = useMemo(() => {
        const q = search.trim().toLowerCase();
        return movies.filter((m) => {
            const matchGenre = genre === "All" || m.genre === genre;
            const title = (m.title || m.name || "").toLowerCase();
            return matchGenre && (!q || title.includes(q));
        });
    }, [movies, genre, search]);

    return (
        <main className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
            <div className="mb-6 flex flex-col justify-between gap-4 border-b border-border pb-5 sm:flex-row sm:items-end">
                <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#dc2626]">
                        Now Showing
                    </p>
                    <h1 className="mt-1 text-2xl font-bold tracking-tight text-foreground sm:text-3xl">
                        Recommended Movies
                    </h1>
                </div>

                <div className="relative w-full sm:w-72">
                    <Search className="pointer-events-none absolute top-2.5 left-3 h-4 w-4 text-muted-foreground" />
                    <input
                        type="search"
                        placeholder="Search for movies..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                        className="h-9 w-full rounded-md border border-input bg-card pr-3 pl-9 text-sm focus:border-[#dc2626] focus:outline-none"
                    />
                </div>
            </div>

            <div className="mb-7 flex flex-wrap gap-2">
                {genres.map((g) => (
                    <button
                        key={g}
                        type="button"
                        onClick={() => setGenre(g)}
                        className={`cursor-pointer rounded-md border px-3.5 py-1.5 text-sm font-medium transition-colors ${
                            genre === g
                                ? "border-[#dc2626] bg-[#dc2626] text-white"
                                : "border-border bg-card text-muted-foreground hover:text-foreground"
                        }`}
                    >
                        {g}
                    </button>
                ))}
            </div>

            {error && (
                <div
                    role="alert"
                    className="mb-6 border-l-4 border-destructive bg-red-50 px-4 py-3 text-sm text-destructive"
                >
                    {error}
                </div>
            )}

            {loading ? (
                <p className="py-8 text-sm text-muted-foreground">Loading movies...</p>
            ) : filtered.length === 0 ? (
                <div className="rounded-md border border-border bg-card p-10 text-center text-sm text-muted-foreground">
                    No movies match your current filters.
                </div>
            ) : (
                <div className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-4">
                    {filtered.map((movie) => {
                        const movieShows = shows.filter(
                            (s) => s.movie === movie._id || s.movie?._id === movie._id
                        );
                        const poster = movie.poster || (movie.images && movie.images[0]) || movie.image;
                        const title = movie.title || movie.name;
                        const price = movie.ticketPrice ?? movie.price ?? 0;

                        return (
                            <article key={movie._id} className="group flex flex-col">
                                <Link
                                    to={`/movies/${movie._id}`}
                                    className="relative aspect-[2/3] w-full overflow-hidden rounded-md border border-border bg-[#0b0c0c]"
                                >
                                    {poster ? (
                                        <img
                                            src={poster}
                                            alt={title}
                                            className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-[1.03]"
                                        />
                                    ) : (
                                        <div className="flex h-full flex-col justify-between p-4 text-white">
                                            <span className="text-[11px] font-medium uppercase tracking-wider text-slate-400">
                                                {movie.genre || "Feature"}
                                            </span>
                                            <p className="text-lg font-bold leading-snug">{title}</p>
                                            <span className="text-xs text-slate-400">
                                                {movie.releaseYear || "Now Showing"}
                                            </span>
                                        </div>
                                    )}

                                    <div className="absolute right-0 bottom-0 left-0 flex items-center justify-between bg-[#0b0c0c]/90 px-3 py-2 text-xs text-white">
                                        <span className="inline-flex items-center gap-1 font-medium">
                                            <Star className="h-3.5 w-3.5 fill-[#dc2626] text-[#dc2626]" />
                                            {movie.rating ?? "N/A"}
                                        </span>
                                        <span className="text-slate-300">
                                            {movieShows.length} shows
                                        </span>
                                    </div>
                                </Link>

                                <div className="mt-3 flex flex-1 flex-col justify-between">
                                    <div>
                                        <Link to={`/movies/${movie._id}`}>
                                            <h2 className="line-clamp-1 text-base font-semibold text-foreground group-hover:text-[#dc2626]">
                                                {title}
                                            </h2>
                                        </Link>
                                        <p className="mt-0.5 text-xs text-muted-foreground">
                                            {movie.genre || "Movie"} · ₹{Number(price).toFixed(0)}
                                        </p>
                                    </div>

                                    <Link
                                        to={`/movies/${movie._id}`}
                                        className="mt-3 block w-full rounded-md bg-[#dc2626] py-1.5 text-center text-xs font-medium text-white hover:bg-[#b91c1c]"
                                    >
                                        Book Tickets
                                    </Link>
                                </div>
                            </article>
                        );
                    })}
                </div>
            )}
        </main>
    );
};
