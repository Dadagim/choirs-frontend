import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {api} from '../api.js';
import Loading from '../components/Loading.jsx';

function MemberProfilePage() {
    const {profileId} = useParams();
    const [profile, setProfile] = useState(null);
    const [choir, setChoir] = useState(null);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;
        const loadProfile = async () => {
            try {
                const response = await api.get(`api/user-profile/${profileId}/`);
                if (active) {
                    setProfile(response.data.profile);
                    setChoir(response.data.choir);
                }
            } catch (loadError) {
                if (active) {
                    setError(loadError.response?.data?.detail || loadError.message);
                }
            } finally {
                if (active) setLoading(false);
            }
        };

        loadProfile();
        return () => {
            active = false;
        };
    }, [profileId]);

    if (loading) return <Loading/>;
    if (error) {
        return <p className="mx-auto my-8 max-w-4xl px-4 text-red-700" role="alert">{error}</p>;
    }

    const apiBase = new URL(api.defaults.baseURL, window.location.origin);
    const imageUrl = profile.profile_pic ? new URL(profile.profile_pic, apiBase).toString() : null;
    const details = [
        ['Age', profile.age],
        ['Gender', profile.gender],
        ['Phone number', profile.phone_number],
        ['Marital status', profile.marriage_status],
        ['Leadership role', profile.leadership_status],
        ['Employment status', profile.job_status],
        ['Job / field of study', profile.job_name],
        ['Education level', profile.education_level],
        ['Foundational class', profile.foundational_class_level],
        ['Other church ministries', profile.other_church_ministries],
    ];
    const attendanceSummary = profile.attendance_summary;

    return (
        <main className="mx-auto my-6 w-full max-w-6xl px-4 sm:my-10 sm:px-6">
            <Link className="mb-5 inline-flex items-center gap-2 text-sm font-semibold text-indigo-700 hover:underline"
                  to={`/choirs/${choir.id}`}>
                &larr; {choir.full_name}
            </Link>
            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-lg">
                <header className="relative overflow-hidden bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-700 px-5 py-8 text-white sm:px-8 sm:py-10">
                    <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5"/>
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="relative flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/30 bg-white/15 text-3xl font-bold shadow-lg sm:h-28 sm:w-28">
                            <span>{profile.full_name?.slice(0, 1) || '?'}</span>
                            {imageUrl && (
                                <img className="absolute inset-0 h-full w-full object-cover"
                                     src={imageUrl} alt=""
                                     onError={(event) => {
                                         event.currentTarget.style.display = 'none';
                                     }}/>
                            )}
                        </div>
                        <div className="min-w-0">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">
                                Member profile
                            </p>
                            <h1 className="mt-2 break-words text-3xl font-bold text-white sm:text-4xl">
                                {profile.full_name}
                            </h1>
                            <p className="mt-2 text-base text-indigo-100">{choir.full_name}</p>
                            <span className="mt-4 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm font-medium capitalize">
                                {profile.leadership_status}
                            </span>
                        </div>
                    </div>
                </header>

                <div className="grid gap-6 p-4 sm:p-7">
                    <section className="rounded-2xl border border-slate-200 p-4 sm:p-6">
                        <div className="mb-5">
                            <h2 className="text-xl font-bold text-slate-900">Personal details</h2>
                            <p className="mt-1 text-sm text-slate-500">Member information and ministry involvement.</p>
                        </div>
                        <dl className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
                            {details.map(([label, value]) => (
                                <div key={label} className="min-w-0 rounded-2xl bg-slate-50 p-4">
                                    <dt className="text-xs font-semibold uppercase tracking-wide text-slate-500">
                                        {label}
                                    </dt>
                                    <dd className="mt-2 break-words font-medium text-slate-900">
                                        {label === 'Phone number' && value ? (
                                            <a className="hover:text-indigo-700" href={`tel:${value}`}>{value}</a>
                                        ) : value || '—'}
                                    </dd>
                                </div>
                            ))}
                        </dl>
                    </section>

                    {attendanceSummary ? (
                        <section className="rounded-2xl border border-slate-200 p-4 sm:p-6">
                            <div className="mb-5">
                                <h2 className="text-xl font-bold text-slate-900">Attendance progress</h2>
                                <p className="mt-1 text-sm text-slate-500">A snapshot of recorded choir attendance.</p>
                            </div>
                            <div className="grid grid-cols-2 gap-3 sm:grid-cols-3 lg:grid-cols-5">
                                {[
                                    ['Days marked', attendanceSummary.attendance_days, 'bg-indigo-50 text-indigo-700'],
                                    ['Present', attendanceSummary.present_days, 'bg-green-50 text-green-700'],
                                    ['Late', attendanceSummary.late_days, 'bg-amber-50 text-amber-700'],
                                    ['Absent', attendanceSummary.absent_days, 'bg-red-50 text-red-700'],
                                    ['Permission', attendanceSummary.permission_days, 'bg-blue-50 text-blue-700'],
                                ].map(([label, count, colorClass]) => (
                                    <div key={label} className={`rounded-2xl p-4 ${colorClass}`}>
                                        <p className="text-xs font-semibold uppercase tracking-wide">{label}</p>
                                        <p className="mt-2 text-3xl font-bold">{count}</p>
                                    </div>
                                ))}
                            </div>

                            <div className="mt-6">
                                <h3 className="font-semibold text-slate-900">Permission attendance</h3>
                                {!attendanceSummary.permissions?.length ? (
                                    <p className="mt-2 rounded-xl bg-slate-50 p-4 text-sm text-slate-600">
                                        No permission attendance recorded.
                                    </p>
                                ) : (
                                    <ul className="mt-3 grid gap-3 sm:grid-cols-2">
                                        {attendanceSummary.permissions.map((item, index) => (
                                            <li key={`${item.date}-${index}`}
                                                className="rounded-2xl border border-slate-200 p-4">
                                                <p className="font-semibold text-slate-900">{item.date}</p>
                                                <p className="mt-1 text-sm text-slate-600">{item.reason}</p>
                                                <p className="mt-2 text-sm text-slate-700">
                                                    {item.permission || 'No note provided'}
                                                </p>
                                            </li>
                                        ))}
                                    </ul>
                                )}
                            </div>
                        </section>
                    ) : (
                        <p className="rounded-2xl bg-slate-50 p-4 text-sm text-slate-600">
                            Attendance progress is visible to the member and choir leadership.
                        </p>
                    )}
                </div>
            </section>
        </main>
    );
}

export default MemberProfilePage;
