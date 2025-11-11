/**
 * Simple in-memory rate limiter
 * For production, use Redis-based solution like @upstash/ratelimit
 */

interface RateLimitEntry {
  count: number;
  resetTime: number;
}

const rateLimitMap = new Map<string, RateLimitEntry>();

// Clean up expired entries every 1 hour
setInterval(() => {
  const now = Date.now();
  rateLimitMap.forEach((entry, key) => {
    if (now > entry.resetTime) {
      rateLimitMap.delete(key);
    }
  });
}, 60 * 60 * 1000);

interface RateLimitOptions {
  interval: number; // in milliseconds
  maxRequests: number;
}

interface RateLimitResult {
  success: boolean;
  limit: number;
  remaining: number;
  reset: number;
}

/**
 * Check if request is rate limited
 * @param identifier - Unique identifier (IP address, user ID, email, etc)
 * @param options - Rate limit configuration
 */
export function rateLimit(
  identifier: string,
  options: RateLimitOptions = { interval: 60 * 1000, maxRequests: 5 }
): RateLimitResult {
  const now = Date.now();
  const key = `ratelimit:${identifier}`;

  let entry = rateLimitMap.get(key);

  // Create new entry if doesn't exist or expired
  if (!entry || now > entry.resetTime) {
    entry = {
      count: 0,
      resetTime: now + options.interval,
    };
    rateLimitMap.set(key, entry);
  }

  // Increment counter
  entry.count++;

  const remaining = Math.max(0, options.maxRequests - entry.count);
  const success = entry.count <= options.maxRequests;

  return {
    success,
    limit: options.maxRequests,
    remaining,
    reset: entry.resetTime,
  };
}

/**
 * Get client IP from request headers
 */
export function getClientIp(headers: Headers): string {
  // Check various headers for real IP
  const forwarded = headers.get('x-forwarded-for');
  if (forwarded) {
    return forwarded.split(',')[0].trim();
  }

  const realIp = headers.get('x-real-ip');
  if (realIp) {
    return realIp;
  }

  const cfConnectingIp = headers.get('cf-connecting-ip');
  if (cfConnectingIp) {
    return cfConnectingIp;
  }

  // Fallback
  return 'unknown';
}

/**
 * Preset rate limit configurations
 */
export const rateLimitPresets = {
  // Login attempts: 5 requests per minute
  login: { interval: 60 * 1000, maxRequests: 5 },

  // Register attempts: 3 requests per 15 minutes
  register: { interval: 15 * 60 * 1000, maxRequests: 3 },

  // Password reset: 3 requests per hour
  passwordReset: { interval: 60 * 60 * 1000, maxRequests: 3 },

  // Email verification resend: 5 requests per hour
  emailVerification: { interval: 60 * 60 * 1000, maxRequests: 5 },

  // General API: 100 requests per minute
  api: { interval: 60 * 1000, maxRequests: 100 },
};
