import { Request, Response, NextFunction } from 'express';
import { Ratelimit } from '@upstash/ratelimit';
import { redis } from '../services/cache.service';

// Allow 5 requests per minute
const ratelimit = redis ? new Ratelimit({
  redis: redis,
  limiter: Ratelimit.slidingWindow(5, '1 m'),
  analytics: true,
}) : null;

export const rateLimiter = async (req: Request, res: Response, next: NextFunction) => {
  if (!ratelimit) {
    // If Redis is not configured, skip rate limiting (useful for local dev)
    console.warn('[RateLimiter] Redis not configured. Skipping rate limit.');
    return next();
  }

  try {
    // Use IP address as the identifier. 
    const identifier = req.ip || 'anonymous';
    
    const { success, limit, remaining, reset } = await ratelimit.limit(identifier);

    // Set standard RateLimit headers for the client
    res.setHeader('X-RateLimit-Limit', limit);
    res.setHeader('X-RateLimit-Remaining', remaining);
    res.setHeader('X-RateLimit-Reset', reset);

    if (!success) {
      res.status(429).json({ 
        error: 'Too many requests. Please try again later.' 
      });
      return;
    }

    next();
  } catch (error) {
    console.error('[RateLimiter] Error:', error);
    next(error); 
  }
};
