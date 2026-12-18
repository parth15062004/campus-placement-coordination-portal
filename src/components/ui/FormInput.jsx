import React from 'react';
export const FormInput = React.forwardRef(({ label, error, helperText, className = '', id, ...props }, ref) => {
    const inputId = id || (label ? label.toLowerCase().replace(/\s+/g, '-') : undefined);
    return (<div className="w-full">
        {label && (<label htmlFor={inputId} className="block text-xs font-semibold text-slate-700 mb-1.5">
            {label}
          </label>)}
        <input ref={ref} id={inputId} className={`w-full text-xs px-3.5 py-2.5 bg-slate-50 border ${error ? 'border-rose-300 focus:ring-rose-200' : 'border-slate-200 focus:ring-blue-300'} rounded-xl focus:outline-hidden focus:bg-white focus:ring-2 transition-all text-slate-800 ${className}`} {...props}/>
        {error ? (<p className="text-[11px] text-rose-500 mt-1">{error}</p>) : helperText ? (<p className="text-[11px] text-slate-400 mt-1">{helperText}</p>) : null}
      </div>);
});
FormInput.displayName = 'FormInput';
