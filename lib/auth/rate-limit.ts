interface RateLimitEntry {
  attempts: number[];
  lockedUntil: number;
}

const rateLimitStore = new Map<string, RateLimitEntry>();

const MAX_FAILED_ATTEMPTS = 5;
const WINDOW_MS = 10 * 60 * 1000; // 10 minutes
const LOCKOUT_MS = 60 * 1000; // 60 seconds lockout

export function checkRateLimit(ip: string): {
  allowed: boolean;
  remainingLockoutSeconds?: number;
} {
  const now = Date.now();
  const entry = rateLimitStore.get(ip);

  if (!entry) {
    return { allowed: true };
  }

  // Check if currently locked out
  if (entry.lockedUntil > now) {
    const remainingSecs = Math.ceil((entry.lockedUntil - now) / 1000);
    return { allowed: false, remainingLockoutSeconds: remainingSecs };
  }

  // Filter attempts older than the window
  entry.attempts = entry.attempts.filter((timestamp) => now - timestamp < WINDOW_MS);

  return { allowed: true };
}

export function recordFailedAttempt(ip: string): {
  isLocked: boolean;
  lockoutSeconds: number;
} {
  const now = Date.now();
  let entry = rateLimitStore.get(ip);

  if (!entry) {
    entry = { attempts: [], lockedUntil: 0 };
    rateLimitStore.set(ip, entry);
  }

  entry.attempts = entry.attempts.filter((timestamp) => now - timestamp < WINDOW_MS);
  entry.attempts.push(now);

  if (entry.attempts.length >= MAX_FAILED_ATTEMPTS) {
    entry.lockedUntil = now + LOCKOUT_MS;
    entry.attempts = []; // Reset window after lockout
    return { isLocked: true, lockoutSeconds: 60 };
  }

  return { isLocked: false, lockoutSeconds: 0 };
}

export function resetRateLimit(ip: string): void {
  rateLimitStore.delete(ip);
}
