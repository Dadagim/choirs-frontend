import {useEffect, useState} from 'react';
import {Link, useLocation, useNavigate} from 'react-router-dom'
import {FiMenu, FiX} from 'react-icons/fi';
import ThemeToggle from './ThemeToggle.jsx';


function NavBar() {
    const navigate = useNavigate();
    const {pathname} = useLocation();
    const [menuOpen, setMenuOpen] = useState(false);

    useEffect(() => {
        setMenuOpen(false);
    }, [pathname]);

    if (pathname === '/login') {
        return null;
    }

    function logout() {
        localStorage.removeItem('access');
        localStorage.removeItem('refresh');
        navigate('/login');
    }

    return (
        <header className="relative z-40 border-b border-slate-200 bg-white shadow-sm">
            <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3">
                <Link to="/" className="flex min-w-0 items-center gap-3" aria-label="EventVault home">
                    <img src="src/assets/logo.jpg" alt="" className="h-11 w-11 rounded-xl object-cover sm:h-12 sm:w-12"/>
                    <span className="min-w-0">
                        <span className="block truncate text-sm font-bold text-slate-900 sm:text-base">
                            የዳቶ ፋሬስ ሕ/ብ/ቤተ-ክርስቲያን
                        </span>
                        <span className="block truncate text-xs text-slate-500">የመዝሙር እና የአምልኮ አገልግሎት</span>
                    </span>
                </Link>

                <div className="flex shrink-0 items-center gap-2">
                    <button className="inline-flex h-10 w-10 items-center justify-center rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-50 md:hidden"
                            type="button" aria-controls="primary-navigation"
                            aria-expanded={menuOpen}
                            aria-label={menuOpen ? 'Close navigation menu' : 'Open navigation menu'}
                            onClick={() => setMenuOpen((open) => !open)}>
                        {menuOpen ? <FiX aria-hidden="true"/> : <FiMenu aria-hidden="true"/>}
                    </button>
                    <div className="hidden items-center gap-3 md:flex">
                        <nav className="flex items-center gap-1" aria-label="Main navigation">
                            <Link to="/" className="link ml-0">Home</Link>
                            <Link to="/announcements" className="link ml-0">Announcements</Link>
                            <Link to="/attendance/scan" className="link ml-0">Scan QR</Link>
                            <Link to="/account" className="link ml-0">My profile</Link>
                            <button onClick={logout} className="link ml-0" type="button">Logout</button>
                        </nav>
                        <ThemeToggle/>
                    </div>
                </div>
            </div>

            <nav id="primary-navigation" aria-label="Main navigation"
                 className={`${menuOpen ? 'flex' : 'hidden'} absolute left-0 right-0 top-full flex-col gap-1 border-b border-slate-200 bg-white p-3 shadow-lg md:hidden`}>
                <Link to="/" className="rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">Home</Link>
                <Link to="/announcements" className="rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">Announcements</Link>
                <Link to="/attendance/scan" className="rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">Scan QR</Link>
                <Link to="/account" className="rounded-xl px-4 py-3 font-medium text-slate-700 hover:bg-slate-50">My profile</Link>
                <button onClick={logout} className="rounded-xl px-4 py-3 text-left font-medium text-slate-700 hover:bg-slate-50"
                        type="button">Logout</button>
                <div className="px-4 py-2"><ThemeToggle/></div>
            </nav>
        </header>
    );
}

export default NavBar;