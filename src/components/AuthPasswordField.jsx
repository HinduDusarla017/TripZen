import { Eye, EyeOff } from 'lucide-react';
import { useState } from 'react';

export default function AuthPasswordField({
  id,
  label = 'Password',
  value,
  onChange,
  autoComplete,
  minLength,
  required = true,
}) {
  const [visible, setVisible] = useState(false);

  return (
    <div className="space-y-2">
      <label htmlFor={id} className="block text-sm font-semibold text-[#294536]">
        {label}
      </label>
      <div className="relative">
        <input
          id={id}
          name={id}
          type={visible ? 'text' : 'password'}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          minLength={minLength}
          required={required}
          className="w-full rounded-xl border border-[#294536]/20 bg-white px-4 py-3 pr-12 text-sm text-[#202820] outline-none transition placeholder:text-[#8B9184] focus:border-[#294536] focus:ring-2 focus:ring-[#A4B397]/35"
        />
        <button
          type="button"
          onClick={() => setVisible((current) => !current)}
          aria-label={`${visible ? 'Hide' : 'Show'} ${label.toLowerCase()}`}
          aria-pressed={visible}
          className="absolute inset-y-0 right-0 inline-flex w-11 items-center justify-center rounded-r-xl text-[#687364] transition hover:text-[#294536] focus-visible:outline focus-visible:outline-2 focus-visible:outline-[#294536]"
        >
          {visible ? (
            <EyeOff className="h-4 w-4" aria-hidden="true" />
          ) : (
            <Eye className="h-4 w-4" aria-hidden="true" />
          )}
        </button>
      </div>
    </div>
  );
}
