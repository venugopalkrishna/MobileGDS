import * as React from 'react';
import { Eye, EyeOff, X } from 'lucide-react';
import { cn } from '@/lib/utils';

const Input = React.forwardRef(
  ({ className, type = 'text', prefix, suffix, allowClear, onClear, value, onChange, ...props }, ref) => {
    const [showPassword, setShowPassword] = React.useState(false);
    const isPassword = type === 'password';
    const effectiveType = isPassword && showPassword ? 'text' : type;

    if (prefix || suffix || allowClear || isPassword) {
      return (
        <div
          className={cn(
            'flex h-10 w-full items-center rounded-xl border border-slate-200 bg-white px-3 text-sm text-slate-800 shadow-xs transition-colors focus-within:border-brand-600 focus-within:ring-2 focus-within:ring-brand-200/60',
            props.disabled && 'cursor-not-allowed opacity-50 bg-slate-50',
            className
          )}
        >
          {prefix && <span className="mr-2 flex items-center text-slate-400 shrink-0">{prefix}</span>}
          <input
            type={effectiveType}
            ref={ref}
            value={value}
            onChange={onChange}
            className="flex-1 bg-transparent text-sm text-slate-800 placeholder:text-slate-400 focus:outline-none disabled:cursor-not-allowed min-w-0"
            {...props}
          />
          {allowClear && value && (
            <button
              type="button"
              onClick={() => {
                if (onClear) onClear();
                else if (onChange) onChange({ target: { value: '' } });
              }}
              className="ml-1.5 rounded-full p-0.5 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              aria-label="Clear input"
            >
              <X size={14} />
            </button>
          )}
          {isPassword && (
            <button
              type="button"
              onClick={() => setShowPassword((prev) => !prev)}
              className="ml-1.5 rounded-full p-1 text-slate-400 hover:bg-slate-100 hover:text-slate-600 transition-colors"
              aria-label={showPassword ? 'Hide password' : 'Show password'}
            >
              {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
            </button>
          )}
          {suffix && <span className="ml-2 flex items-center text-slate-400 shrink-0">{suffix}</span>}
        </div>
      );
    }

    return (
      <input
        type={effectiveType}
        value={value}
        onChange={onChange}
        className={cn(
          'flex h-10 w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm text-slate-800 shadow-xs transition-colors file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-slate-400 focus-visible:outline-none focus-visible:border-brand-600 focus-visible:ring-2 focus-visible:ring-brand-200/60 disabled:cursor-not-allowed disabled:opacity-50',
          className
        )}
        ref={ref}
        {...props}
      />
    );
  }
);
Input.displayName = 'Input';

export { Input };
