import {FiArrowUpRight, FiMusic, FiUsers} from 'react-icons/fi';
import {Link} from 'react-router-dom';

function ChoirCard({choir}) {
    return (
        <Link to={`/choirs/${choir.id}`}
              className="group block h-full rounded-3xl outline-none focus-visible:ring-4 focus-visible:ring-indigo-200">
            <article className="relative flex h-full min-h-56 flex-col overflow-hidden rounded-3xl border border-slate-200 bg-white p-6 shadow-sm transition duration-200 hover:-translate-y-1 hover:border-indigo-200 hover:shadow-xl">
                <div className="absolute -right-10 -top-12 h-36 w-36 rounded-full bg-indigo-50 transition-transform duration-300 group-hover:scale-125"/>
                <div className="relative flex items-start justify-between">
                    <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-700">
                        <FiMusic className="text-xl" aria-hidden="true"/>
                    </span>
                    <span className="flex h-9 w-9 items-center justify-center rounded-full border border-slate-200 text-slate-500 transition group-hover:border-indigo-200 group-hover:bg-indigo-600 group-hover:text-white">
                        <FiArrowUpRight aria-hidden="true"/>
                    </span>
                </div>

                <div className="relative mt-8">
                    <p className="flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.16em] text-indigo-600">
                        <FiUsers aria-hidden="true"/> Worship community
                    </p>
                    <h2 className="mt-2 text-xl font-bold leading-snug text-slate-900 transition-colors group-hover:text-indigo-700">
                        {choir.full_name}
                    </h2>
                    <p className="mt-2 text-sm text-slate-500">View members, attendance, and choir updates.</p>
                </div>
            </article>
        </Link>
    );
}

export default ChoirCard;