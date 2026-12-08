export const STRONG_PASSWORD_REGEX =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z\d])\S{8,}$/;

export function evaluatePasswordStrength(password = '') {
  const checks = {
    minLength: password.length >= 8,
    hasUpper: /[A-Z]/.test(password),
    hasLower: /[a-z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[^A-Za-z\d\s]/.test(password),
    noSpaces: !/\s/.test(password),
  };

  const passedCount = [
    checks.minLength,
    checks.hasUpper,
    checks.hasLower,
    checks.hasNumber,
    checks.hasSpecial,
  ].filter(Boolean).length;

  const isValid = STRONG_PASSWORD_REGEX.test(password);

  let label = 'Weak';
  let barClass = 'bg-red-500';
  if (isValid) {
    label = 'Strong';
    barClass = 'bg-emerald-600';
  } else if (passedCount >= 3) {
    label = 'Fair';
    barClass = 'bg-brown';
  }

  return {
    checks,
    passedCount,
    isValid,
    label,
    barClass,
  };
}

export function getSafeRedirectPath(rawPath, fallback = '/my-dashboard') {
  if (!rawPath || typeof rawPath !== 'string') return fallback;
  const trimmed = rawPath.trim();
  if (!trimmed.startsWith('/') || trimmed.startsWith('//')) {
    return fallback;
  }
  if (
    trimmed.startsWith('/login-register') ||
    trimmed.startsWith('/login') ||
    trimmed.startsWith('/register')
  ) {
    return fallback;
  }
  return trimmed;
}
