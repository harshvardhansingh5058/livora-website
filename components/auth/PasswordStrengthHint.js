'use client';

import { evaluatePasswordStrength } from '@/lib/password';

export default function PasswordStrengthHint({ password = '' }) {
  const { checks, passedCount, label, barClass } =
    evaluatePasswordStrength(password);

  const rules = [
    { key: 'minLength', text: '8+ characters', met: checks.minLength },
    { key: 'hasUpper', text: 'Uppercase (A-Z)', met: checks.hasUpper },
    { key: 'hasLower', text: 'Lowercase (a-z)', met: checks.hasLower },
    { key: 'hasNumber', text: 'Number (0-9)', met: checks.hasNumber },
    { key: 'hasSpecial', text: 'Special character', met: checks.hasSpecial },
    { key: 'noSpaces', text: 'No spaces', met: checks.noSpaces },
  ];

  const widthPercent = password ? Math.max(15, (passedCount / 5) * 100) : 0;

  return (
    <div className="rounded-[2px] border border-border bg-surface p-3 space-y-2 text-[12px]">
      <div className="flex items-center justify-between">
        <span className="font-medium text-navy">Password strength</span>
        {password && <span className="font-bold text-navy">{label}</span>}
      </div>

      <div className="h-1.5 w-full overflow-hidden rounded-[2px] bg-border">
        <div
          className={`h-full transition-all duration-150 ${barClass}`}
          style={{ width: `${widthPercent}%` }}
        />
      </div>

      <ul className="grid grid-cols-2 gap-x-3 gap-y-1">
        {rules.map((rule) => (
          <li
            key={rule.key}
            className={
              password && rule.met
                ? 'font-medium text-navy'
                : 'text-body'
            }
          >
            {password && rule.met ? '• ' : '○ '}
            {rule.text}
          </li>
        ))}
      </ul>
    </div>
  );
}
