import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {api} from '../api.js';
import Loading from '../components/Loading.jsx';

function AttendanceScanPage() {
    const {token} = useParams();
    const [result, setResult] = useState(null);
    const [error, setError] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        let active = true;
        const checkIn = async () => {
            try {
                const response = await api.post(`api/attendance-session/${token}/check-in/`);
                if (active) setResult(response.data);
            } catch (requestError) {
                if (active) {
                    setError(requestError.response?.data?.detail || requestError.message ||
                        'Unable to record attendance.');
                }
            } finally {
                if (active) setLoading(false);
            }
        };
        checkIn();
        return () => {
            active = false;
        };
    }, [token]);

    if (loading) return <Loading/>;

    return (
        <main className="mx-auto my-12 w-full max-w-xl px-4">
            <section className="rounded-2xl border border-slate-200 bg-white p-8 text-center shadow-sm">
                {result ? (
                    <>
                        <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-green-100 text-2xl text-green-700"
                             aria-hidden="true">✓</div>
                        <h1 className="mt-4 text-2xl font-bold text-slate-900">Attendance recorded</h1>
                        <p className="mt-2 text-slate-600">{result.detail}</p>
                        <p className="mt-5 rounded-xl bg-slate-50 p-4 font-semibold text-slate-900">
                            {result.status} · {result.reason} · {result.date}
                        </p>
                    </>
                ) : (
                    <>
                        <h1 className="text-2xl font-bold text-slate-900">Unable to check in</h1>
                        <p className="mt-3 text-red-700" role="alert">{error}</p>
                        <p className="mt-3 text-sm text-slate-600">
                            If you do not have a phone, please ask a choir leader to mark your attendance.
                        </p>
                    </>
                )}
                <Link className="mt-6 inline-block text-indigo-700 hover:underline" to="/">
                    Return to EventVault
                </Link>
            </section>
        </main>
    );
}

export default AttendanceScanPage;
