import React from 'react';
export const Card = ({ children, className = '', hover = true, ...props }) => {
    return (<div className={`bg-white rounded-2xl border border-slate-200/90 shadow-2xs ${hover ? 'hover:shadow-md hover:border-slate-300' : ''} transition-all p-5 sm:p-6 ${className}`} {...props}>
      {children}
    </div>);
};
