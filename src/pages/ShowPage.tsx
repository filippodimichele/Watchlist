import { useEffect, useState } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router";
import type { Show } from "../data/watchlist";
import { env } from "../utils/env";
import AddShowFormV2 from "../components/AddShowFormV2";
import { Button } from "../components/Button";
import { ArrowLeft, SquarePen } from "lucide-react";
import { Trash, Check } from "lucide";
import { AutoSkeleton } from "auto-skeleton-react"
import { MorphIcon } from "morphicons/react";


function ShowPage() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [show, setShow] = useState<Show | null>(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState<string | null>(null);
    const [isEditing, setIsEditing] = useState(false);
    const [existingShows, setExistingShows] = useState<Show[]>([]);
    const [searchParams] = useSearchParams();
    const [isDeleteHovered, setIsDeleteHovered] = useState(false);

    useEffect(() => {
        setLoading(true);
        setError(null);

        Promise.all([
            fetch(env.backendUrl + "/watchlist/" + id),
            fetch(env.backendUrl + "/watchlist"),
        ])

            .then(async ([showRes, listRes]) => {
                if (!showRes.ok) {
                    throw new Error("Titolo non trovato");
                }

                if (!listRes.ok) {
                    throw new Error("Errore durante il caricamento della watchlist");
                }

                const showData: Show = await showRes.json();
                const listData: Show[] = await listRes.json();

                setShow(showData);
                setExistingShows(listData);
            })
            .catch(err => {
                setError(err.message);
            })
            .finally(() => {
                setLoading(false);
            });
    }, [id]);

    async function handleUpdateShow(updatedShow: Omit<Show, "id">) {
        if (!show) return;

        const res = await fetch(env.backendUrl + "/watchlist/" + show.id, {
            method: "PUT",
            body: JSON.stringify({
                ...updatedShow,
                id: show.id,
            }),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!res.ok) {
            throw new Error("Errore durante la modifica del titolo");
        }

        const savedShow: Show = await res.json();

        setShow(savedShow);
        setIsEditing(false);
    }

    async function handleDeleteShow() {
        if (!show) return;

        const res = await fetch(env.backendUrl + "/watchlist/" + show.id, {
            method: "DELETE",
        });

        if (!res.ok) {
            throw new Error("Errore durante l'eliminazione del titolo");
        }

        navigate(`/?${searchParams.toString()}`);
    }

    if (loading) {
        return (
            <AutoSkeleton loading={true}>
                <div className="flex flex-col items-center p-12">
                    <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-full bg-gray-300" />
                        <div className="h-10 w-48 bg-gray-300 rounded-lg" />
                    </div>

                    <div className="h-5 w-16 bg-gray-300 rounded mt-4" />
                    <div className="h-5 w-20 bg-gray-300 rounded mt-2" />

                    <div className="flex items-center gap-3 mt-4">
                        <div className="h-12 w-32 bg-gray-300 rounded-full" />
                        <div className="h-12 w-32 bg-gray-300 rounded-full" />
                    </div>
                </div>
            </AutoSkeleton>
        );
    }

    if (error || !show) {
        return <p>{error ?? "Titolo non trovato"}</p>;
    }

    return (
        <div className="flex flex-col items-center p-12">
            {isEditing ? (
                <AddShowFormV2
                    defaultValues={show}
                    existingShows={existingShows}
                    onSubmit={handleUpdateShow}
                    onCancel={() => setIsEditing(false)}
                />
            ) : (
                <>
                    <div className="flex items-center gap-4">
                        <Button onClick={() => navigate(`/?${searchParams.toString()}`)}>
                            <ArrowLeft size={24} />
                        </Button>

                        <h1 className="font-bold text-4xl">
                            {show.title}
                        </h1>
                    </div>

                    <p>{show.year}</p>
                    <p className="capitalize">{show.kind}</p>

                    <div className="flex items-center gap-3 mt-4">
                        <Button
                            type="button"
                            onClick={() => setIsEditing(true)}
                            className="bg-slate-600 hover:bg-slate-700 text-white"
                        >
                            <span className="flex items-center gap-2">
                                <SquarePen size={18} />
                                Modifica
                            </span>
                        </Button>

                        <Button
                            type="button"
                            onClick={handleDeleteShow}
                            onMouseEnter={() => setIsDeleteHovered(true)}
                            onMouseLeave={() => setIsDeleteHovered(false)}
                            className="bg-red-500 hover:bg-red-600 text-white"
                        >
                            <span className="flex items-center gap-2">
                                <MorphIcon
                                    icon={isDeleteHovered ? Check : Trash}
                                    size={18}
                                />
                                Elimina
                            </span>
                        </Button>
                    </div>
                </>
            )}
        </div>
    );
}

export default ShowPage;