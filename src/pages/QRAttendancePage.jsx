import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {api} from '../api.js';
import Loading from '../components/Loading.jsx';

const meetingReasons = ['Regular Meeting', 'Practice Meeting', 'Others'];
const attendanceStatuses = ['Present', 'Late', 'Absent', 'Permission'];

function getErrorMessage(error) {
    const data = error.response?.data;
    if (data?.detail) return data.detail;
    if (data && typeof data === 'object') return Object.values(data).flat().join(' ');
    return error.message || 'Unable to manage QR attendance.';
}

function timeFromNow(minutes) {
    const value = new Date(Date.now() + minutes * 60_000);
    return `${String(value.getHours()).padStart(2, '0')}:${String(value.getMinutes()).padStart(2, '0')}`;
}

function QRAttendancePage() {
    const {id} = useParams();
    const [choir, setChoir] = useState(null);
    const [members, setMembers] = useState([]);
    const [session, setSession] = useState(null);
    const [reason, setReason] = useState(meetingReasons[0]);
    const [times, setTimes] = useState(() => ({
        starts_at: timeFromNow(5),
        late_at: timeFromNow(20),
        absent_at: timeFromNow(60),
    }));
    const [manualUpdates, setManualUpdates] = useState({});
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        let active = true;
        const load = async () => {
            try {
                const [choirResponse, sessionResponse] = await Promise.all([
                    api.get(`api/choirs/${id}/`),
                    api.get(`api/choirs/${id}/attendance-session/`).catch((requestError) => {
                        if (requestError.response?.status === 404) return null;
                        throw requestError;
                    }),
                ]);
                if (active) {
                    setChoir(choirResponse.data.choir);
                    setMembers(choirResponse.data.members);
                    setSession(sessionResponse?.data || null);
                }
            } catch (loadError) {
                if (active) setError(getErrorMessage(loadError));
            } finally {
                if (active) setLoading(false);
            }
        };
        load();
        return () => {
            active = false;
        };
    }, [id]);

    useEffect(() => {
        if (!session) return undefined;
        const interval = window.setInterval(async () => {
            try {
                const response = await api.get(`api/choirs/${id}/attendance-session/`);
                setSession(response.data);
            } catch (refreshError) {
                setError(getErrorMessage(refreshError));
            }
        }, 15_000);
        return () => window.clearInterval(interval);
    }, [id, session?.id]);

    const updateTime = (event) => {
        const {name, value} = event.target;
        setTimes((current) => ({...current, [name]: value}));
    };

    const createSession = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            const response = await api.post(`api/choirs/${id}/attendance-session/`, {
                reason,
                ...times,
            });
            setSession(response.data);
            setNotice('QR attendance is ready. Members can scan the code to check in.');
        } catch (createError) {
            setError(getErrorMessage(createError));
        } finally {
            setSaving(false);
        }
    };

    const updateManualStatus = (userId, status) => {
        setManualUpdates((current) => ({
            ...current,
            [userId]: {...current[userId], status},
        }));
    };

    const updatePermission = (userId, permission) => {
        setManualUpdates((current) => ({
            ...current,
            [userId]: {...current[userId], permission},
        }));
    };

    const saveManualAttendance = async (event) => {
        event.preventDefault();
        const records = Object.entries(manualUpdates)
            .filter(([, record]) => record.status)
            .map(([userId, record]) => ({
                user: Number(userId),
                status: record.status,
                permission: record.permission || '',
            }));
        if (records.length === 0) {
            setError('Choose a status for at least one member to save manual attendance.');
            return;
        }

        setSaving(true);
        setError('');
        setNotice('');
        try {
            await api.post(`api/attendance-session/${session.token}/manual/`, {records});
            const response = await api.get(`api/choirs/${id}/attendance-session/`);
            setSession(response.data);
            setManualUpdates({});
            setNotice('Manual attendance saved.');
        } catch (saveError) {
            setError(getErrorMessage(saveError));
        } finally {
            setSaving(false);
        }
    };

    if (loading) return <Loading/>;
    if (error && !choir) {
        return <p className="mx-auto my-8 max-w-4xl px-4 text-red-700" role="alert">{error}</p>;
    }

    const recordedByUser = Object.fromEntries((session?.records || []).map((record) => [record.user_id, record]));

    return (
        <main className="mx-auto my-8 w-full max-w-5xl px-4">
            <Link className="mb-4 inline-block text-indigo-700 hover:underline" to={`/choirs/${id}`}>
                &larr; Back to {choir.full_name}
            </Link>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                <h1 className="mb-2 text-2xl font-bold text-slate-900">
                    QR attendance: {choir.full_name}
                </h1>
                <p className="mb-6 text-slate-600">
                    Set the opening, late, and absent times. The schedule uses the choir app&apos;s local time.
                </p>

                {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
                {notice && <p className="mb-4 rounded-lg bg-green-50 p-3 text-green-800" role="status">{notice}</p>}

                {!session ? (
                    <form className="grid gap-4 sm:grid-cols-2" onSubmit={createSession}>
                        <label className="grid gap-1 text-sm font-medium text-slate-700 sm:col-span-2">
                            Meeting type
                            <select className="rounded-xl border border-slate-300 bg-white px-3 py-2"
                                    value={reason} onChange={(event) => setReason(event.target.value)} required>
                                {meetingReasons.map((meetingReason) => (
                                    <option key={meetingReason} value={meetingReason}>{meetingReason}</option>
                                ))}
                            </select>
                        </label>
                        {[
                            ['starts_at', 'Attendance opens'],
                            ['late_at', 'Late after'],
                            ['absent_at', 'Attendance closes / absent'],
                        ].map(([name, label]) => (
                            <label className="grid gap-1 text-sm font-medium text-slate-700" key={name}>
                                {label}
                                <input className="rounded-xl border border-slate-300 px-3 py-2"
                                       type="time" name={name} value={times[name]}
                                       onChange={updateTime} required/>
                            </label>
                        ))}
                        <p className="text-sm text-slate-600 sm:col-span-2">
                            Scans before the late time are Present; scans after it and before closing are Late.
                            At closing, members who have not checked in are marked Absent. Leaders can still
                            enter or correct attendance manually.
                        </p>
                        <button className="btn-primary px-5 py-3 sm:col-span-2" type="submit" disabled={saving}>
                            {saving ? 'Creating QR attendance...' : 'Create attendance and QR code'}
                        </button>
                    </form>
                ) : (
                    <>
                        <div className="grid gap-6 rounded-xl bg-slate-50 p-5 md:grid-cols-[1fr_auto]">
                            <div>
                                <p className="font-semibold text-slate-900">{session.reason} · {session.date}</p>
                                <p className="mt-2 text-sm text-slate-600">
                                    Opens {session.starts_at} · Late after {session.late_at} · Closes {session.absent_at}
                                </p>
                                <p className={`mt-3 font-medium ${session.is_open ? 'text-green-700' : 'text-amber-700'}`}>
                                    {session.is_open ? 'Check-in is open' : 'Check-in is not currently open'}
                                </p>
                                <p className="mt-2 break-all text-xs text-slate-500">{session.scan_url}</p>
                            </div>
                            <img className="mx-auto h-52 w-52 rounded-lg bg-white p-2"
                                 src={session.qr_code} alt="QR code for choir attendance"/>
                        </div>

                        <h2 className="mt-8 text-lg font-semibold text-slate-900">Attendance roster</h2>
                        <p className="mb-4 mt-1 text-sm text-slate-600">
                            Scan updates appear automatically. Select a status for members who cannot scan.
                        </p>
                        <form onSubmit={saveManualAttendance}>
                            <div className="overflow-x-auto">
                                <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                                    <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                                        <tr>
                                            <th className="px-4 py-3">Member</th>
                                            <th className="px-4 py-3">Recorded status</th>
                                            <th className="px-4 py-3">Manual status</th>
                                            <th className="px-4 py-3">Permission note</th>
                                        </tr>
                                    </thead>
                                    <tbody className="divide-y divide-slate-100">
                                        {members.map((member) => {
                                            const recorded = recordedByUser[member.user];
                                            const manual = manualUpdates[member.user] || {};
                                            return (
                                                <tr key={member.user}>
                                                    <td className="whitespace-nowrap px-4 py-3 font-medium">
                                                        {member.full_name}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        {recorded?.status || 'Not checked in'}
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <select className="rounded-lg border border-slate-300 bg-white px-3 py-2"
                                                                value={manual.status || ''}
                                                                onChange={(event) => updateManualStatus(
                                                                    member.user, event.target.value,
                                                                )}>
                                                            <option value="">No change</option>
                                                            {attendanceStatuses.map((status) => (
                                                                <option key={status} value={status}>{status}</option>
                                                            ))}
                                                        </select>
                                                    </td>
                                                    <td className="px-4 py-3">
                                                        <input className="w-full min-w-40 rounded-lg border border-slate-300 px-3 py-2"
                                                               value={manual.permission || ''}
                                                               onChange={(event) => updatePermission(
                                                                   member.user, event.target.value,
                                                               )}
                                                               maxLength={200}
                                                               aria-label={`Permission note for ${member.full_name}`}/>
                                                    </td>
                                                </tr>
                                            );
                                        })}
                                    </tbody>
                                </table>
                            </div>
                            <button className="btn-primary mt-5 px-5 py-3" type="submit" disabled={saving}>
                                {saving ? 'Saving attendance...' : 'Save manual attendance'}
                            </button>
                        </form>
                    </>
                )}
            </section>
        </main>
    );
}

export default QRAttendancePage;
