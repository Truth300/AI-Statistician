"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.redis = void 0;
exports.generateAnalysisHash = generateAnalysisHash;
exports.getCachedAnalysis = getCachedAnalysis;
exports.setCachedAnalysis = setCachedAnalysis;
const redis_1 = require("@upstash/redis");
const crypto_1 = __importDefault(require("crypto"));
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
// Default mock redis client if env vars are missing, allowing local dev to proceed without error
const hasUpstashConfig = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;
exports.redis = hasUpstashConfig
    ? new redis_1.Redis({
        url: process.env.UPSTASH_REDIS_REST_URL,
        token: process.env.UPSTASH_REDIS_REST_TOKEN,
    })
    : null;
/**
 * Generates a SHA-256 hash from the CV text and Job Description.
 */
function generateAnalysisHash(cvText, jobDescription) {
    const hash = crypto_1.default.createHash('sha256');
    hash.update(cvText + jobDescription);
    return hash.digest('hex');
}
/**
 * Retrieves the cached analysis result if it exists.
 */
async function getCachedAnalysis(hash) {
    if (!exports.redis) {
        console.warn('[CacheService] Redis not configured. Skipping cache get.');
        return null;
    }
    try {
        const cached = await exports.redis.get(`analysis:${hash}`);
        if (cached) {
            console.log(`[CacheService] Cache hit for hash: ${hash}`);
            return cached; // @upstash/redis parses JSON automatically
        }
        return null;
    }
    catch (error) {
        console.error('[CacheService] Error reading from cache:', error);
        return null;
    }
}
/**
 * Saves the analysis result to the cache with an optional TTL (in seconds).
 * Default TTL is 24 hours.
 */
async function setCachedAnalysis(hash, data, ttlSeconds = 86400) {
    if (!exports.redis) {
        console.warn('[CacheService] Redis not configured. Skipping cache set.');
        return;
    }
    try {
        await exports.redis.set(`analysis:${hash}`, data, { ex: ttlSeconds });
        console.log(`[CacheService] Cache set for hash: ${hash}`);
    }
    catch (error) {
        console.error('[CacheService] Error writing to cache:', error);
    }
}
