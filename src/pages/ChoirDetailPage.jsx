import {useEffect, useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {api} from '../api.js';
import Loading from '../components/Loading.jsx';
import AttendanceSummaryChart from '../components/AttendanceSummaryChart.jsx';
import {
    FiCalendar,
    FiChevronDown,
    FiClock,
    FiMessageCircle,
    FiMusic,
    FiUserPlus,
    FiUsers,
} from 'react-icons/fi';

function getErrorMessage(error) {
    return error.response?.data?.detail || error.message || 'Unable to load choir details.';
}

function ChoirDetailPage() {
    const {id} = useParams();
    const [choir, setChoir] = useState(null);
    const [members, setMembers] = useState([]);
    const [canTakeAttendance, setCanTakeAttendance] = useState(false);
    const [canJoinConversation, setCanJoinConversation] = useState(false);
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState('');

    useEffect(() => {
        let active = true;

        const loadChoir = async () => {
            try {
                const response = await api.get(`api/choirs/${id}/`);
                if (active) {
                    setChoir(response.data.choir);
                    setMembers(response.data.members);
                    setCanTakeAttendance(response.data.can_take_attendance);
                    setCanJoinConversation(response.data.can_join_conversation);
                }
            } catch (loadError) {
                if (active) setError(getErrorMessage(loadError));
            } finally {
                if (active) setLoading(false);
            }
        };

        loadChoir();
        return () => {
            active = false;
        };
    }, [id]);

    if (loading) return <Loading/>;
    if (error) {
        return <p className="mx-auto my-8 max-w-4xl px-4 text-red-700" role="alert">{error}</p>;
    }

    const apiBase = new URL(api.defaults.baseURL, window.location.origin);
    const choirActions = [
        ...(canTakeAttendance ? [
            {label: 'QR attendance', to: `/choirs/${id}/attendance/qr`, icon: FiCalendar},
            {label: 'Manual attendance', to: `/choirs/${id}/attendance`, icon: FiClock},
            {label: 'Register member', to: `/choirs/${id}/members/new`, icon: FiUserPlus},
            {label: 'Attendance history', to: `/choirs/${id}/attendance/history`, icon: FiUsers},
        ] : []),
        ...(canJoinConversation
            ? [{label: 'Choir conversation', to: `/choirs/${id}/conversation`, icon: FiMessageCircle}]
            : []),
    ];

    return (
        <main className="mx-auto my-6 w-full max-w-7xl px-4 sm:my-8 sm:px-6">
            <Link className="mb-4 inline-flex items-center gap-2 text-sm font-medium text-indigo-700 hover:underline" to="/">
                &larr; Back to choirs
            </Link>

            <section className="relative z-20 mb-6 rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-700 p-6 text-white shadow-lg sm:p-8">
                <div className="pointer-events-none absolute -right-12 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5"/>
                <div className="relative flex flex-col gap-6 sm:flex-row sm:items-end sm:justify-between">
                    <div className="min-w-0">
                        <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3 py-1 text-xs font-semibold uppercase tracking-wider text-indigo-100">
                            <FiMusic aria-hidden="true"/> Choir community
                        </span>
                        <h1 className="mt-4 break-words text-3xl font-bold text-white sm:text-4xl">{choir.full_name}</h1>
                        <p className="mt-2 flex items-center gap-2 text-sm text-indigo-100">
                            <FiUsers aria-hidden="true"/>
                            {members.length} choir member{members.length === 1 ? '' : 's'}
                        </p>
                    </div>

                    {choirActions.length > 0 && (
                        <details className="group relative z-10 w-full sm:w-auto">
                            <summary className="flex cursor-pointer list-none items-center justify-between gap-4 rounded-xl border border-white/20 bg-white/10 px-4 py-3 font-semibold text-white transition hover:bg-white/20 sm:min-w-52">
                                Choir actions
                                <FiChevronDown className="transition-transform group-open:rotate-180" aria-hidden="true"/>
                            </summary>
                            <div className="mt-2 grid gap-2 rounded-2xl border border-slate-200 bg-white p-2 shadow-xl sm:absolute sm:right-0 sm:w-64">
                                {choirActions.map(({label, to, icon: Icon}) => (
                                    <Link key={to} to={to}
                                          className="flex items-center gap-3 rounded-xl px-3 py-3 text-sm font-medium text-slate-700 transition hover:bg-indigo-50 hover:text-indigo-700">
                                        <Icon className="shrink-0 text-lg" aria-hidden="true"/>
                                        {label}
                                    </Link>
                                ))}
                            </div>
                        </details>
                    )}
                </div>
            </section>

            <AttendanceSummaryChart choirId={id}/>

            <section className="overflow-hidden rounded-3xl border border-slate-200 bg-white shadow-sm">
                <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-5 py-4 sm:px-6">
                    <div>
                        <h2 className="text-xl font-bold text-slate-900">Choir members</h2>
                        <p className="mt-1 text-sm text-slate-500">Meet the people in your worship community.</p>
                    </div>
                    <span className="rounded-full bg-indigo-50 px-3 py-1 text-sm font-semibold text-indigo-700">
                        {members.length}
                    </span>
                </div>
                {members.length === 0 ? (
                    <p className="p-6 text-slate-600">No members are listed for this choir.</p>
                ) : (
                    <>
                        <div className="grid gap-3 p-4 lg:hidden">
                            {members.map((member) => {
                                const imageUrl = member.profile_pic
                                    ? new URL(member.profile_pic, apiBase).toString()
                                    : null;
                                return (
                                    <article key={member.id} className="rounded-2xl border border-slate-200 bg-slate-50/70 p-4">
                                        <div className="flex items-center gap-3">
                                            <div className="relative flex h-12 w-12 shrink-0 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-bold text-indigo-700">
                                                <span>{member.full_name?.slice(0, 1) || '?'}</span>
                                                {imageUrl && (
                                                    <img className="absolute inset-0 h-full w-full object-cover"
                                                         src={imageUrl} alt=""
                                                         onError={(event) => {
                                                             event.currentTarget.style.display = 'none';
                                                         }}/>
                                                )}
                                            </div>
                                            <div className="min-w-0 flex-1">
                                                <Link className="block truncate font-semibold text-slate-900 hover:text-indigo-700"
                                                      to={`/members/${member.id}`}>{member.full_name}</Link>
                                                <span className="mt-1 inline-flex rounded-full bg-indigo-100 px-2.5 py-1 text-xs font-medium capitalize text-indigo-800">
                                                    {member.leadership_status}
                                                </span>
                                            </div>
                                        </div>
                                        <dl className="mt-4 grid grid-cols-2 gap-3 border-t border-slate-200 pt-3 text-sm">
                                            <div>
                                                <dt className="text-xs text-slate-500">Age</dt>
                                                <dd className="mt-1 font-medium text-slate-800">{member.age}</dd>
                                            </div>
                                            <div>
                                                <dt className="text-xs text-slate-500">Gender</dt>
                                                <dd className="mt-1 font-medium text-slate-800">{member.gender}</dd>
                                            </div>
                                            <div className="col-span-2 min-w-0">
                                                <dt className="text-xs text-slate-500">Phone</dt>
                                                <dd className="mt-1 truncate font-medium text-slate-800">
                                                    <a href={`tel:${member.phone_number}`}>{member.phone_number}</a>
                                                </dd>
                                            </div>
                                            <div className="col-span-2">
                                                <dt className="text-xs text-slate-500">Work / study</dt>
                                                <dd className="mt-1 break-words font-medium text-slate-800">
                                                    {member.job_name || member.job_status}
                                                </dd>
                                            </div>
                                        </dl>
                                    </article>
                                );
                            })}
                        </div>
                        <div className="hidden overflow-x-auto lg:block">
                            <table className="min-w-full divide-y divide-slate-200 text-left text-sm">
                            <thead className="bg-slate-50 text-xs uppercase text-slate-600">
                                <tr>
                                    <th className="px-4 py-3">Profile</th>
                                    <th className="px-4 py-3">Full name</th>
                                    <th className="px-4 py-3">Age</th>
                                    <th className="px-4 py-3">Gender</th>
                                    <th className="px-4 py-3">Phone</th>
                                    <th className="px-4 py-3">Leadership</th>
                                    <th className="px-4 py-3">Marital status</th>
                                    <th className="px-4 py-3">Job</th>
                                    <th className="px-4 py-3">Education</th>
                                    <th className="px-4 py-3">Other ministries</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-slate-100">
                                {members.map((member) => {
                                    const imageUrl = member.profile_pic
                                        ? new URL(member.profile_pic, apiBase).toString()
                                        : null;

                                    return (
                                        <tr key={member.id} className="align-middle text-slate-700">
                                            <td className="px-4 py-3">
                                                <div className="relative flex h-10 w-10 items-center justify-center overflow-hidden rounded-full bg-indigo-100 font-semibold text-indigo-700">
                                                    <span>{member.full_name?.slice(0, 1) || '?'}</span>
                                                    {imageUrl && (
                                                        <img className="absolute inset-0 h-full w-full object-cover"
                                                             src={imageUrl} alt=""
                                                             onError={(event) => {
                                                                 event.currentTarget.style.display = 'none';
                                                             }}/>
                                                    )}
                                                </div>
                                            </td>
                                            <td className="whitespace-nowrap px-4 py-3 font-medium text-slate-900">
                                                <Link className="hover:text-indigo-700 hover:underline"
                                                      to={`/members/${member.id}`}>
                                                    {member.full_name}
                                                </Link>
                                            </td>
                                            <td className="px-4 py-3">{member.age}</td>
                                            <td className="px-4 py-3">{member.gender}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{member.phone_number}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{member.leadership_status}</td>
                                            <td className="whitespace-nowrap px-4 py-3">{member.marriage_status}</td>
                                            <td className="px-4 py-3">
                                                <div>{member.job_status}</div>
                                                <div className="text-xs text-slate-500">{member.job_name}</div>
                                            </td>
                                            <td className="px-4 py-3">
                                                <div>{member.education_level}</div>
                                                <div className="text-xs text-slate-500">
                                                    {member.foundational_class_level}
                                                </div>
                                            </td>
                                            <td className="px-4 py-3">{member.other_church_ministries}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                            </table>
                        </div>
                    </>
                )}
            </section>
        </main>
    );
}

export default ChoirDetailPage;
