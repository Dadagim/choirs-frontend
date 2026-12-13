import {useState} from 'react';
import {Link, useParams} from 'react-router-dom';
import {api} from '../api.js';

const initialProfile = {
    full_name: '',
    gender: '',
    age: '',
    phone_number: '',
    marriage_status: '',
    job_status: '',
    job_name: '',
    education_level: '',
    foundational_class_level: '',
    leadership_status: 'member',
    other_church_ministries: '',
    username: '',
    email: '',
    password: '',
};

const fieldClass = 'w-full rounded-xl border border-slate-300 px-3 py-2';
const selectClass = `${fieldClass} bg-white`;

function getErrorMessage(error) {
    const data = error.response?.data;
    if (data?.detail) return data.detail;
    if (data && typeof data === 'object') return Object.values(data).flat().join(' ');
    return error.message || 'Unable to register this member.';
}

function LeaderMemberCreatePage() {
    const {id} = useParams();
    const [profile, setProfile] = useState(initialProfile);
    const [savedUsername, setSavedUsername] = useState('');
    const [saving, setSaving] = useState(false);
    const [error, setError] = useState('');

    const updateProfile = (event) => {
        const {name, value} = event.target;
        setProfile((current) => ({...current, [name]: value}));
    };

    const submitProfile = async (event) => {
        event.preventDefault();
        setSaving(true);
        setError('');
        try {
            const response = await api.post(`api/choirs/${id}/members/`, {
                ...profile,
                age: Number(profile.age),
            });
            setSavedUsername(response.data.username);
        } catch (submitError) {
            setError(getErrorMessage(submitError));
        } finally {
            setSaving(false);
        }
    };

    return (
        <main className="mx-auto my-8 w-full max-w-4xl px-4">
            <Link className="mb-4 inline-block text-indigo-700 hover:underline" to={`/choirs/${id}`}>
                &larr; Back to choir
            </Link>
            <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm md:p-8">
                <h1 className="mb-2 text-2xl font-bold text-slate-900">Register a choir member</h1>
                <p className="mb-6 text-slate-600">
                    Create the member&apos;s profile and sign-in account. Share the temporary password with them
                    privately.
                </p>

                {savedUsername ? (
                    <div className="rounded-xl bg-green-50 p-5 text-green-900" role="status">
                        <h2 className="font-semibold">Member registered</h2>
                        <p className="mt-2">Sign-in username: <strong>{savedUsername}</strong></p>
                        <p className="mt-1 text-sm">
                            Give the member their username and temporary password privately.
                        </p>
                        <Link className="mt-4 inline-block font-medium underline" to={`/choirs/${id}`}>
                            Return to choir
                        </Link>
                    </div>
                ) : (
                    <>
                        {error && <p className="mb-4 rounded-lg bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
                        <form className="grid gap-4 md:grid-cols-2" onSubmit={submitProfile}>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Full name
                                <input className={fieldClass} name="full_name" value={profile.full_name}
                                       onChange={updateProfile} maxLength={100} required/>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Phone number
                                <input className={fieldClass} type="tel" name="phone_number"
                                       value={profile.phone_number} onChange={updateProfile}
                                       maxLength={20} required/>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Gender
                                <select className={selectClass} name="gender" value={profile.gender}
                                        onChange={updateProfile} required>
                                    <option value="">Select gender</option>
                                    <option value="Male">Male</option>
                                    <option value="Female">Female</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Age
                                <input className={fieldClass} type="number" name="age" min="0"
                                       value={profile.age} onChange={updateProfile} required/>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Marital status
                                <select className={selectClass} name="marriage_status"
                                        value={profile.marriage_status} onChange={updateProfile} required>
                                    <option value="">Select status</option>
                                    <option value="Single">Single</option>
                                    <option value="Married">Married</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Employment status
                                <select className={selectClass} name="job_status" value={profile.job_status}
                                        onChange={updateProfile} required>
                                    <option value="">Select status</option>
                                    <option value="Governmental job">Governmental job</option>
                                    <option value="Private Business">Private Business</option>
                                    <option value="Student">Student</option>
                                    <option value="Not current job">Not currently employed</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Job or field of study
                                <input className={fieldClass} name="job_name" value={profile.job_name}
                                       onChange={updateProfile} maxLength={200} required/>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Education level
                                <select className={selectClass} name="education_level"
                                        value={profile.education_level} onChange={updateProfile} required>
                                    <option value="">Select education level</option>
                                    <option value="High School">High School</option>
                                    <option value="Collage">College</option>
                                    <option value="Degree">Degree</option>
                                    <option value="Masters">Masters</option>
                                    <option value="PHD">PhD</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Foundational class level
                                <select className={selectClass} name="foundational_class_level"
                                        value={profile.foundational_class_level}
                                        onChange={updateProfile} required>
                                    <option value="">Select class level</option>
                                    <option value="None">None</option>
                                    <option value="Level One">Level One</option>
                                    <option value="Level Two">Level Two</option>
                                    <option value="Level Three">Level Three</option>
                                    <option value="Class of Theology">Class of Theology</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Choir role
                                <select className={selectClass} name="leadership_status"
                                        value={profile.leadership_status} onChange={updateProfile} required>
                                    <option value="member">Member</option>
                                    <option value="coordinator">Coordinator</option>
                                    <option value="Leader">Leader</option>
                                </select>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                                Other church ministries
                                <input className={fieldClass} name="other_church_ministries"
                                       value={profile.other_church_ministries} onChange={updateProfile}
                                       maxLength={200} required/>
                            </label>

                            <div className="border-t border-slate-200 pt-4 md:col-span-2">
                                <h2 className="font-semibold text-slate-900">Member sign-in account</h2>
                                <p className="mt-1 text-sm text-slate-600">
                                    The member will use these credentials to scan attendance QR codes.
                                </p>
                            </div>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Username
                                <input className={fieldClass} name="username" value={profile.username}
                                       onChange={updateProfile} maxLength={150} autoComplete="off" required/>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700">
                                Email address (optional)
                                <input className={fieldClass} type="email" name="email" value={profile.email}
                                       onChange={updateProfile} autoComplete="off"/>
                            </label>
                            <label className="grid gap-1 text-sm font-medium text-slate-700 md:col-span-2">
                                Temporary password
                                <input className={fieldClass} type="password" name="password"
                                       value={profile.password} onChange={updateProfile}
                                       autoComplete="new-password" minLength={8} required/>
                            </label>
                            <button className="btn-primary mt-2 p-3 md:col-span-2" type="submit" disabled={saving}>
                                {saving ? 'Registering member...' : 'Create member account and profile'}
                            </button>
                        </form>
                    </>
                )}
            </section>
        </main>
    );
}

export default LeaderMemberCreatePage;
