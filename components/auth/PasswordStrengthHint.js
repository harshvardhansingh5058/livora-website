'use client';

import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import { faCheck, faCircle } from '@fortawesome/free-solid-svg-icons';
import { evaluatePasswordStrength } from '@/lib/password';

export default function PasswordStrengthHint({ password = '' }) {
  const { checks, passedCount, isValid, label, barClass } =
    evaluatePasswordStrength(password);

  const rules = [
    { key: 'minLength', text: '8+ characters', met: checks.minLength },
    { key: 'hasUpper', text: 'Uppercase (A–Z)', met: checks.hasUpper },
    { key: 'hasLower', text: 'Lowercase (a–z)', met: checks.hasLower },
    { key: 'hasNumber', text: 'Number (0–9)', met: checks.hasNumber },
    { key: 'hasSpecial', text: 'Special character', met: checks.hasSpecial },
    { key: 'noSpaces', text: 'No spaces', met: checks.noSpaces },
  ];

  const widthPercent = password ? Math.max(15, (passedCount / 5) * 100) : 0;

  return (
    <div className="rounded-lg border border-sage/70 bg-cream-soft/60 p-3 space-y-2.5 text-xs">
      <div className="flex items-center justify-between">
        <span className="font-semibold text-navy/80">Password strength</span>
        {password && (
          <span
            className={`font-semibold ${
              isValid
                ? 'text-emerald-700'
                : passedCount >= 3
                  ? 'text-brown'
                  : 'text-red-700'
            }`}
          >
            {label}
          </span>
        )}
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-full bg-sage/70">
        <div
          className={`h-full transition-all duration-300 ${barClass}`}
          style={{ width: `${widthPercent}%` }}
        />
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={`flex items-center gap-1.5 ${
              password && rule.met ? 'text-emerald-700 font-medium' : 'text-navy/65'
            }`}
          >
            <FontAwesomeIcon
              icon={password && rule.met ? faCheck : faCircle}
              className={password && rule.met ? 'h-2.5 w-2.5' : 'h-1.5 w-1.5 opacity-50'}
            />
            <span>{rule.text}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
