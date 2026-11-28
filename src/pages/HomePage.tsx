import { useEffect, useState } from "react";
import { useNavigate, useSearchParams } from "react-router";
import { ShowRow } from "../components/ShowRow";
import { Button } from "../components/Button";
import type { Show } from "../data/watchlist";
import { env } from "../utils/env";
import { Plus, Search, Tv, FilmIcon, List } from "lucide-react";
import { AutoSkeleton } from "auto-skeleton-react";

type Filter = "tutti" | "serie" | "film";

function HomePage() {
    const navigate = useNavigate();

    const [searchParams, setSearchParams] = useSearchParams();

    const activeFilter = (searchParams.get("filter") as Filter) || "tutti";
    const searchQuery = searchParams.get("q") || "";

    const [searchInput, setSearchInput] = useState(searchQuery);
    const [watchlist, setWatchlist] = useState<Show[]>([]);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);

    useEffect(() => {
        setSearchInput(searchQuery);
    }, [searchQuery]);

    useEffect(() => {
        async function loadWatchlist() {
            const params = new URLSearchParams();

            if (searchQuery) {
                type SearchCondition =
                    | { title: { contains: string } }
                    | { year: { eq: number } };

                const searchConditions: SearchCondition[] = [
                    { title: { contains: searchQuery } },
                ];

                if (/^\d{4}$/.test(searchQuery)) {
                    searchConditions.push({
                        year: { eq: Number(searchQuery) },
                    });
                }

                params.set("_where", JSON.stringify({
                    or: searchConditions,
                }));
            }

            const url = params.toString()
                ? `${env.backendUrl}/watchlist?${params.toString()}`
                : `${env.backendUrl}/watchlist`;

            setLoading(true);
            setError(null);

            try {
                const res = await fetch(url);

                if (!res.ok) {
                    throw new Error("Errore durante il caricamento della watchlist");
                }

                const data: Show[] = await res.json();

                setWatchlist(data);
            } catch {
                setError("Impossibile caricare la watchlist.");
            } finally {
                setLoading(false);
            }
        }

        loadWatchlist();
    }, [searchQuery, activeFilter]);



    async function handleToggleWatched(show: Show) {
        const updatedShow = {
            ...show,
            watched: !show.watched,
        };

        const res = await fetch(env.backendUrl + "/watchlist/" + show.id, {
            method: "PUT",
            body: JSON.stringify(updatedShow),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!res.ok) {
            throw new Error("Errore durante l'aggiornamento dello stato di visione");
        }

        const savedShow: Show = await res.json();

        setWatchlist(prev =>
            prev.map(item =>
                item.id === savedShow.id ? savedShow : item
            )
        );
    }

    async function handleRateShow(show: Show, rating: number | null) {
        const updatedShow = {
            ...show,
            rating,
        };

        const res = await fetch(env.backendUrl + "/watchlist/" + show.id, {
            method: "PUT",
            body: JSON.stringify(updatedShow),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!res.ok) {
            throw new Error("Errore durante l'aggiornamento della valutazione");
        }

        const savedShow: Show = await res.json();

        setWatchlist(prev =>
            prev.map(item =>
                item.id === savedShow.id ? savedShow : item
            )
        );
    }

    const filteredWatchlist = watchlist.filter(show =>
        activeFilter === "tutti" || show.kind === activeFilter
    );



    return (
        <div className="flex flex-col justify-center items-center p-12">
            <h1 className="font-bold text-4xl text-center">
                La mia watchlist
            </h1>


            <form
                onSubmit={(e) => {
                    e.preventDefault();

                    const params = new URLSearchParams(searchParams);

                    if (searchInput.trim()) {
                        params.set("q", searchInput.trim());
                    } else {
                        params.delete("q");
                    }

                    setSearchParams(params);
                }}
                className="flex gap-2 mt-4"
            >
                <Button
                type="button"
                    onClick={() => navigate("/show/new")}
                    className="flex items-center gap-2 bg-blue-500 text-white font-bold">

                    <Plus size={18} />
                    Aggiungi titolo
                </Button>

                <input
                    type="search"
                    value={searchInput}
                    onChange={(e) => setSearchInput(e.target.value)}
                    placeholder="Cerca titolo o anno..."
                    className="border border-gray-400 rounded-lg px-4 py-2"
                />
                <Button className="text-white font-bold flex items-center gap-2" type="submit" variant="primary">
                    <Search size={18} />
                    Cerca
                </Button>
            </form>

            <div className="flex gap-4 mt-4">
                {(["tutti", "serie", "film"] as const).map(filtro => (
                    <Button className="flex item-center gap-2"
                        key={filtro}
                        variant={activeFilter === filtro ? "active" : "default"}
                        onClick={() => {
                            const params = new URLSearchParams(searchParams);

                            if (filtro === "tutti") {
                                params.delete("filter");
                            } else {
                                params.set("filter", filtro);
                            }

                            setSearchParams(params);
                        }}
                    >
                        {filtro === "tutti" && <List size={18} />}
                        {filtro === "serie" && <Tv size={18} />}
                        {filtro === "film" && <FilmIcon size={18} />}

                        {filtro}
                    </Button>
                ))}
            </div>

            <div className="w-xl flex flex-col gap-4 py-4">
                {loading ? (
                    <AutoSkeleton
                        loading={true}
                        config={{
                            animation: "pulse",
                            baseColor: "#e5e7eb",
                            borderRadius: 8,
                        }}
                    >
                        <div className="flex flex-col gap-4">
                            {[1, 2, 3].map(item => (
                                <div
                                    key={item}
                                    className="flex justify-between items-center px-4 py-2 border border-gray-400 rounded-lg"
                                >
                                    <div className="flex flex-col gap-2">
                                        <div className="flex items-center gap-2">
                                            <div className="w-4 h-4 rounded-sm bg-gray-300" />
                                            <div className="h-5 w-48 bg-gray-300 rounded" />
                                        </div>

                                        <div className="h-4 w-12 bg-gray-300 rounded" />

                                        <div className="flex gap-1">
                                            {[1, 2, 3, 4, 5].map(star => (
                                                <div
                                                    key={star}
                                                    className="h-5 w-5 bg-gray-300 rounded"
                                                />
                                            ))}
                                        </div>
                                    </div>

                                    <div className="h-6 w-16 bg-gray-300 rounded-full" />
                                </div>
                            ))}
                        </div>
                    </AutoSkeleton>
                ) : error ? (
                    <p className="text-center text-red-500">{error}</p>
                ) : filteredWatchlist.length === 0 ? (
                    <p className="text-center">
                        Nessun titolo trovato.
                    </p>
                ) : (
                    filteredWatchlist.map(show => (
                        <ShowRow
                            show={show}
                            isSelected={false}
                            onClick={() => navigate(`/show/${show.id}?${searchParams.toString()}`)}
/*                             onEdit={() => navigate(`/show/${show.id}?${searchParams.toString()}`)}
 */                            onToggleWatched={() => handleToggleWatched(show)}
                            onRate={rating => handleRateShow(show, rating)}
                            key={show.id}
                        />
                    ))
                )}
            </div>

            <div className="flex items-center gap-4">
                <p className="flex items-center gap-2">
                    <List size={18} />
                    {watchlist.length} titoli
                </p>

                <p className="flex items-center gap-2">
                    <FilmIcon size={18} />
                    {watchlist.filter(show => show.kind === "film").length} film
                </p>

                <p className="flex items-center gap-2">
                    <Tv size={18} />
                    {watchlist.filter(show => show.kind === "serie").length} serie
                </p>
            </div>
        </div>
    );
}

export default HomePage;