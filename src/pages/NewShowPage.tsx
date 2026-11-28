import { useEffect, useState } from "react";
import { useNavigate } from "react-router";
import AddShowFormV2 from "../components/AddShowFormV2";
import type { Show } from "../data/watchlist";
import { env } from "../utils/env";
import { ArrowLeft } from "lucide-react";
import { Button } from "../components/Button";

function NewShowPage() {
    const navigate = useNavigate();
    const [watchlist, setWatchlist] = useState<Show[]>([]);

    useEffect(() => {
        fetch(env.backendUrl + "/watchlist")
            .then(res => res.json())
            .then(data => setWatchlist(data));
    }, []);

    async function handleAddShow(newShow: Omit<Show, "id">) {
        const res = await fetch(env.backendUrl + "/watchlist", {
            method: "POST",
            body: JSON.stringify(newShow),
            headers: {
                "Content-Type": "application/json",
            },
        });

        if (!res.ok) {
            throw new Error("Errore durante l'aggiunta del titolo");
        }

        navigate("/");
    }

    return (
        <div className="flex flex-col items-center p-12">
            <div className="flex items-center gap-4">
                <Button

                    onClick={() => navigate("/")}
                >
                    <ArrowLeft className="border-" size={24} />
                </Button>

                <h1 className="font-bold text-4xl">
                    Aggiungi titolo
                </h1>
            </div>

            <div className="w-xl py-4">
                <AddShowFormV2
                    existingShows={watchlist}
                    onSubmit={handleAddShow}
                />
            </div>
        </div>
    );
}

export default NewShowPage;