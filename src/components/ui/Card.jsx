import React from 'react';

function Card({children, className}) {
    return (
        <div className={`w-full rounded-3xl border border-slate-200 bg-white p-4 shadow-sm sm:p-6 ${className || ''}`}>
            {children}
        </div>
    );
}

export default Card;