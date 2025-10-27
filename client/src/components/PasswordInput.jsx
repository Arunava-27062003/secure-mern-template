import { useState } from 'react';

/**
 * PasswordInput
 * Props:
 *  - value, onChange, name, id, placeholder, className, autocomplete, required
 *  - optionally `showToggle` (default true) to hide the toggle button for special cases
 */
export default function PasswordInput({
  value,
  onChange,
  name = 'password',
  id = 'password',
  placeholder = 'Password',
  className = '',
  autoComplete = 'current-password',
  required = true,
  showToggle = true
}) {
  const [visible, setVisible] = useState(false);
  const type = visible ? 'text' : 'password';

  return (
    <div className={`relative ${className}`}>
      <input
        id={id}
        name={name}
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        autoComplete={autoComplete}
        required={required}
        className="w-full p-2 pr-10 border rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
        aria-label={placeholder}
      />

      {showToggle && (
        <button
          type="button"
          onClick={() => setVisible(v => !v)}
          className="absolute inset-y-0 right-1 flex items-center px-2 text-sm rounded focus:outline-none focus:ring-2 focus:ring-blue-400"
          aria-label={visible ? 'Hide password' : 'Show password'}
          title={visible ? 'Hide password' : 'Show password'}
        >
          {/* Simple icons using Unicode — replace with SVG/icons if you prefer */}
          <span className="select-none">
            {visible ? '🙈' : '👁️'}
          </span>
        </button>
      )}
    </div>
  );
}
