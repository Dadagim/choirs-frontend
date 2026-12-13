import Loading from '../components/Loading';
import {useEffect, useState} from "react";
import {api} from "../api.js";
import Card from '../components/ui/Card.jsx';
import ChoirCard from "../components/ChoirCard.jsx";
import EmptyState from "../components/ui/EmptyState.jsx";

function Home() {

    const [loading, setLoading] = useState(false);
    const [error, setError] = useState(null);
    const [choirs, setChoirs] = useState([]);

    const fetchChoirs = async () => {
        setLoading(true);
        setError(null);

        try {
            const res = await api.get('api/choirs/');
            const choirData = Array.isArray(res.data)
                ? res.data
                : res.data && typeof res.data === 'object'
                    ? [res.data]
                    : null;

            if (choirData === null) {
                throw new Error("Unexpected response from choir API");
            }

            setChoirs(choirData);
            console.log("Data from API:", res.data);
        } catch (err) {
            console.error("API Error:", err);
            setError(err.message || "Failed to fetch events");
        } finally {
            setLoading(false);
        }
    };

    useEffect(() => {
        fetchChoirs();
    }, []);


    if (loading) {
        return <Loading/>
    }
    if (error) {
        return <p>{error}</p>
    }

    return (
        <main className="mx-auto flex min-h-[calc(100vh-5rem)] w-full max-w-7xl flex-col px-4 py-6 sm:px-6 sm:py-10">
            <Card>
                <div className="mb-6">
                    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-600">
                        Your community
                    </span>
                    <h1 className="mt-2 text-2xl font-bold text-slate-900 sm:text-3xl">Choir management</h1>
                    <p className="mt-2 text-slate-600">Connect with your choir and manage its activities.</p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
                    {choirs.length > 0
                        ? choirs.map((choir) => <ChoirCard key={choir.id} choir={choir}/>)
                        : <div className="sm:col-span-2 lg:col-span-3"><EmptyState/></div>}
                </div>
            </Card>
        </main>
    )
}

export default Home