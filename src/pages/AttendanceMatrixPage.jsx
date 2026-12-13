import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {api} from '../api.js';
import Loading from '../components/Loading.jsx';

const statusPresentation = {
    Present: {icon: '✓', label: 'Present', className: 'text-green-700'},
    Absent: {icon: '×', label: 'Absent', className: 'text-red-700'},
    Late: {icon: '!', label: 'Late', className: 'text-amber-700'},
    Permission: {icon: '▤', label: 'Permission', className: 'text-blue-700'},
};

function formatAttendanceDate(date) {
    return new Intl.DateTimeFormat(undefined, {
        month: 'short',
        day: 'numeric',
        year: 'numeric',
    }).format(new Date(`${date}T00:00:00`));
}

function AttendanceMatrixPage() {
    const {id} = useParams();
    const [history, setHistory] = useState(null);
    const [selectedPermission, setSelectedPermission] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        const loadHistory = async () => {
            try {
                const response = await api.get(`api/choirs/${id}/attendance-history/`);
                if (active) setHistory(response.data);
            } catch (loadError) {
                if (active) {
                    setError(loadError.response?.data?.detail || loadError.message ||
                        'Unable to load attendance history.');
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadHistory();
        return () => {
            active = false;
        };
    }, [id]);

    if (loading) return <Loading/>;
    if (error) {
        return <p className="mx-auto my-8 max-w-4xl px-4 text-red-700" role="alert">{error}</p>;
    }

    return (
        <main className="mx-auto my-8 w-full max-w-7xl px-4">
            <Link className="mb-4 inline-block text-indigo-700 hover:underline" to={`/choirs/${id}`}>
                &larr; Back to {history.choir.full_name}
            </Link>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                <h1 className="mb-2 text-2xl font-bold text-slate-900">
                    Attendance history: {history.choir.full_name}
                </h1>
                <p className="mb-5 text-sm text-slate-600">
                    Select a permission mark to view its note.
                </p>
                {history.dates.length === 0 ? (
                    <p className="py-8 text-center text-slate-600">No attendance has been recorded yet.</p>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="min-w-full border-collapse text-left text-sm">
                            <thead>
                                <tr className="bg-slate-50 text-slate-700">
                                    <th className="sticky left-0 w-14 border border-slate-300 bg-slate-50 px-3 py-3">
                                        ID
                                    </th>
                                    <th className="sticky left-14 border border-slate-300 bg-slate-50 px-3 py-3">
                                        Name
                                    </th>
                                    {history.dates.map(({date, reason}) => (
                                        <th className="min-w-32 border border-slate-300 px-3 py-3"
                                            key={date} title={reason}>
                                            {formatAttendanceDate(date)}
                                        </th>
                                    ))}
                                </tr>
                            </thead>
                            <tbody>
                                {history.records.map((record) => (
                                    <tr key={record.user_id} className="text-slate-700">
                                        <td className="sticky left-0 w-14 border border-slate-300 bg-white px-3 py-3">
                                            {record.user_id}
                                        </td>
                                        <td className="sticky left-14 whitespace-nowrap border border-slate-300 bg-white px-3 py-3 font-medium">
                                            {record.full_name}
                                        </td>
                                        {history.dates.map(({date, reason}) => {
                                            const attendance = record.attendance[date];
                                            const presentation = attendance && statusPresentation[attendance.status];

                                            return (
                                                <td className="border border-slate-300 px-3 py-2 text-center"
                                                    key={`${record.user_id}-${date}`}>
                                                    {presentation ? (
                                                        attendance.status === 'Permission' ? (
                                                            <button className={`${presentation.className} rounded px-2 py-1 font-bold hover:bg-blue-50 focus:outline-2 focus:outline-offset-2 focus:outline-blue-600`}
                                                                    type="button"
                                                                    aria-label={`View permission for ${record.full_name} on ${formatAttendanceDate(date)}`}
                                                                    onClick={() => setSelectedPermission({
                                                                        name: record.full_name,
                                                                        date,
                                                                        reason,
                                                                        note: attendance.permission,
                                                                    })}>
                                                                {presentation.icon}
                                                            </button>
                                                        ) : (
                                                            <span className={`${presentation.className} font-bold`}
                                                                  role="img"
                                                                  aria-label={presentation.label}
                                                                  title={presentation.label}>
                                                                {presentation.icon}
                                                            </span>
                                                        )
                                                    ) : (
                                                        <span aria-label="Not recorded" className="text-slate-400">—</span>
                                                    )}
                                                </td>
                                            );
                                        })}
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </section>

            {selectedPermission && (
                <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/50 p-4"
                     onClick={() => setSelectedPermission(null)}>
                    <section className="w-full max-w-md rounded-2xl bg-white p-6 shadow-xl"
                             role="dialog" aria-modal="true" aria-labelledby="permission-title"
                             onClick={(event) => event.stopPropagation()}>
                        <h2 className="text-lg font-semibold text-slate-900" id="permission-title">
                            Permission note
                        </h2>
                        <p className="mt-2 text-sm text-slate-600">
                            {selectedPermission.name} · {formatAttendanceDate(selectedPermission.date)}
                            {' · '}{selectedPermission.reason}
                        </p>
                        <p className="mt-4 whitespace-pre-wrap text-slate-800">
                            {selectedPermission.note || 'No permission note was provided.'}
                        </p>
                        <button className="btn-primary mt-6 px-4 py-2" type="button"
                                onClick={() => setSelectedPermission(null)}>
                            Close
                        </button>
                    </section>
                </div>
            )}
        </main>
    );
}

export default AttendanceMatrixPage;
