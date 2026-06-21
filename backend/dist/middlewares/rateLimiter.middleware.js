"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.rateLimiter = void 0;
const ratelimit_1 = require("@upstash/ratelimit");
const cache_service_1 = require("../services/cache.service");
// Allow 5 requests per minute
const ratelimit = cache_service_1.redis ? new ratelimit_1.Ratelimit({
    redis: cache_service_1.redis,
    limiter: ratelimit_1.Ratelimit.slidingWindow(5, '1 m'),
    analytics: true,
}) : null;
const rateLimiter = async (req, res, next) => {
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
    }
    catch (error) {
        console.error('[RateLimiter] Error:', error);
        next(error);
    }
};
exports.rateLimiter = rateLimiter;
