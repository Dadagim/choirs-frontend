import {useEffect, useState} from 'react';
import {Link} from 'react-router-dom';
import {api} from '../api.js';
import Loading from '../components/Loading.jsx';

const fieldClass = 'w-full rounded-xl border border-slate-300 px-3 py-2';
const selectClass = `${fieldClass} bg-white`;
const profileFields = [
    {name: 'full_name', label: 'Full name', required: true, maxLength: 100},
    {name: 'gender', label: 'Gender', type: 'select', required: true, options: ['Male', 'Female']},
    {name: 'age', label: 'Age', type: 'number', required: true, min: 0},
    {name: 'phone_number', label: 'Phone number', type: 'tel', required: true, maxLength: 20},
    {name: 'marriage_status', label: 'Marital status', type: 'select', required: true, options: ['Single', 'Married']},
    {
        name: 'job_status',
        label: 'Employment status',
        type: 'select',
        required: true,
        options: ['Governmental job', 'Private Business', 'Student', 'Not current job'],
    },
    {name: 'job_name', label: 'Job or field of study', required: true, maxLength: 200},
    {
        name: 'education_level',
        label: 'Education level',
        type: 'select',
        required: true,
        options: ['High School', 'Collage', 'Degree', 'Masters', 'PHD'],
    },
    {
        name: 'foundational_class_level',
        label: 'Foundational class level',
        type: 'select',
        required: true,
        options: ['None', 'Level One', 'Level Two', 'Level Three', 'Class of Theology'],
    },
    {name: 'other_church_ministries', label: 'Other church ministries', maxLength: 200},
];

function getErrorMessage(error) {
    const data = error.response?.data;
    if (data?.detail) return data.detail;
    if (data && typeof data === 'object') return Object.values(data).flat().join(' ');
    return error.message || 'Unable to save your changes.';
}

function AccountSettingsPage() {
    const [profile, setProfile] = useState(null);
    const [profilePic, setProfilePic] = useState(null);
    const [passwords, setPasswords] = useState({current_password: '', new_password: '', confirm_password: ''});
    const [loading, setLoading] = useState(true);
    const [savingProfile, setSavingProfile] = useState(false);
    const [savingPassword, setSavingPassword] = useState(false);
    const [error, setError] = useState('');
    const [notice, setNotice] = useState('');

    useEffect(() => {
        let active = true;
        api.get('api/user-profile/me/')
            .then((response) => {
                if (active) setProfile(response.data);
            })
            .catch((loadError) => {
                if (active) setError(getErrorMessage(loadError));
            })
            .finally(() => {
                if (active) setLoading(false);
            });
        return () => {
            active = false;
        };
    }, []);

    const updateProfile = (event) => {
        const {name, value} = event.target;
        setProfile((current) => ({...current, [name]: value}));
    };

    const saveProfile = async (event) => {
        event.preventDefault();
        setSavingProfile(true);
        setError('');
        setNotice('');
        try {
            let data = Object.fromEntries(profileFields.map(({name}) => [name, profile[name] ?? '']));
            if (profilePic) {
                const formData = new FormData();
                Object.entries(data).forEach(([name, value]) => formData.append(name, value));
                formData.append('profile_pic', profilePic);
                data = formData;
            }
            const response = await api.patch('api/user-profile/me/', data);
            setProfile(response.data);
            setProfilePic(null);
            setNotice('Your profile has been updated.');
        } catch (saveError) {
            setError(getErrorMessage(saveError));
        } finally {
            setSavingProfile(false);
        }
    };

    const updatePassword = (event) => {
        const {name, value} = event.target;
        setPasswords((current) => ({...current, [name]: value}));
    };

    const changePassword = async (event) => {
        event.preventDefault();
        setError('');
        setNotice('');
        if (passwords.new_password !== passwords.confirm_password) {
            setError('The new passwords do not match.');
            return;
        }

        setSavingPassword(true);
        try {
            await api.post('api/user-profile/me/password/', {
                current_password: passwords.current_password,
                new_password: passwords.new_password,
            });
            setPasswords({current_password: '', new_password: '', confirm_password: ''});
            setNotice('Your password has been changed.');
        } catch (saveError) {
            setError(getErrorMessage(saveError));
        } finally {
            setSavingPassword(false);
        }
    };

    if (loading) return <Loading/>;

    const apiBase = new URL(api.defaults.baseURL, window.location.origin);
    const imageUrl = profile?.profile_pic ? new URL(profile.profile_pic, apiBase).toString() : null;

    return (
        <main className="mx-auto my-6 grid w-full max-w-6xl gap-5 px-4 sm:my-10 sm:gap-6 sm:px-6">
            {error && <p className="rounded-lg bg-red-50 p-3 text-red-700" role="alert">{error}</p>}
            {notice && <p className="rounded-lg bg-green-50 p-3 text-green-800" role="status">{notice}</p>}

            {profile && (
                <header className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-indigo-700 via-indigo-700 to-violet-700 p-5 text-white shadow-lg sm:p-8">
                    <div className="pointer-events-none absolute -right-10 -top-20 h-64 w-64 rounded-full border-[32px] border-white/5"/>
                    <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center">
                        <div className="relative flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-3xl border-4 border-white/25 bg-white/15 text-2xl font-bold sm:h-24 sm:w-24">
                            <span>{profile.full_name?.slice(0, 1) || '?'}</span>
                            {imageUrl && (
                                <img className="absolute inset-0 h-full w-full object-cover"
                                     src={imageUrl} alt=""
                                     onError={(event) => {
                                         event.currentTarget.style.display = 'none';
                                     }}/>
                            )}
                        </div>
                        <div className="min-w-0 flex-1">
                            <p className="text-xs font-semibold uppercase tracking-[0.18em] text-indigo-200">
                                Account settings
                            </p>
                            <h1 className="mt-2 break-words text-2xl font-bold text-white sm:text-3xl">
                                {profile.full_name}
                            </h1>
                            <p className="mt-1 text-sm text-indigo-100">
                                Update your details and keep your sign-in secure.
                            </p>
                            <span className="mt-3 inline-flex rounded-full border border-white/20 bg-white/10 px-3 py-1 text-sm capitalize">
                                {profile.leadership_status}
                            </span>
                        </div>
                        <Link className="inline-flex min-h-11 items-center justify-center rounded-xl bg-white px-4 py-2 text-sm font-semibold text-indigo-700 transition hover:bg-indigo-50"
                              to={`/members/${profile.id}`}>
                            View member profile
                        </Link>
                    </div>
                </header>
            )}

            <div className="grid items-start gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(18rem,0.8fr)]">
                <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-slate-900">Personal information</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Your choir and leadership role are managed by choir leaders.
                        </p>
                    </div>
                    {profile ? (
                        <form className="grid gap-4 sm:grid-cols-2" onSubmit={saveProfile}>
                            {profileFields.map(({name, label, type, options, ...attributes}) => (
                                <label className="grid min-w-0 gap-1.5 text-sm font-medium text-slate-700" key={name}>
                                    {label}
                                    {type === 'select' ? (
                                        <select className={selectClass} name={name} value={profile[name] || ''}
                                                onChange={updateProfile} {...attributes}>
                                            <option value="">Select {label.toLowerCase()}</option>
                                            {options.map((option) => <option key={option} value={option}>{option}</option>)}
                                        </select>
                                    ) : (
                                        <input className={fieldClass} name={name} type={type || 'text'}
                                               value={profile[name] ?? ''} onChange={updateProfile} {...attributes}/>
                                    )}
                                </label>
                            ))}
                            <label className="grid gap-1.5 text-sm font-medium text-slate-700 sm:col-span-2">
                                Profile picture
                                <input className={fieldClass} type="file" accept="image/*"
                                       onChange={(event) => setProfilePic(event.target.files?.[0] || null)}/>
                            </label>
                            <button className="btn-primary min-h-12 sm:col-span-2" type="submit"
                                    disabled={savingProfile}>
                                {savingProfile ? 'Saving profile...' : 'Save changes'}
                            </button>
                        </form>
                    ) : (
                        <p className="text-slate-600">Your profile could not be loaded.</p>
                    )}
                </section>

                <section className="min-w-0 rounded-3xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7">
                    <div className="mb-6">
                        <h2 className="text-xl font-bold text-slate-900">Change password</h2>
                        <p className="mt-1 text-sm text-slate-500">
                            Verify your current password before choosing a new one.
                        </p>
                    </div>
                    <form className="grid gap-4" onSubmit={changePassword}>
                        {[
                            ['current_password', 'Current password', 'current-password'],
                            ['new_password', 'New password', 'new-password'],
                            ['confirm_password', 'Confirm new password', 'new-password'],
                        ].map(([name, label, autocomplete]) => (
                            <label className="grid gap-1.5 text-sm font-medium text-slate-700" key={name}>
                                {label}
                                <input className={fieldClass} type="password" name={name}
                                       autoComplete={autocomplete} minLength={name === 'current_password' ? undefined : 8}
                                       value={passwords[name]} onChange={updatePassword} required/>
                            </label>
                        ))}
                        <button className="btn-primary min-h-12" type="submit" disabled={savingPassword}>
                            {savingPassword ? 'Changing password...' : 'Update password'}
                        </button>
                    </form>
                </section>
            </div>
        </main>
    );
}

export default AccountSettingsPage;
