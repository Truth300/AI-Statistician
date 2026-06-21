import { Redis } from '@upstash/redis';
import crypto from 'crypto';
import dotenv from 'dotenv';

dotenv.config();

// Default mock redis client if env vars are missing, allowing local dev to proceed without error
const hasUpstashConfig = process.env.UPSTASH_REDIS_REST_URL && process.env.UPSTASH_REDIS_REST_TOKEN;

export const redis = hasUpstashConfig
  ? new Redis({
      url: process.env.UPSTASH_REDIS_REST_URL!,
      token: process.env.UPSTASH_REDIS_REST_TOKEN!,
    })
  : null;

/**
 * Generates a SHA-256 hash from the CV text and Job Description.
 */
export function generateAnalysisHash(cvText: string, jobDescription: string): string {
  const hash = crypto.createHash('sha256');
  hash.update(cvText + jobDescription);
  return hash.digest('hex');
}

/**
 * Retrieves the cached analysis result if it exists.
 */
export async function getCachedAnalysis(hash: string): Promise<any | null> {
  if (!redis) {
    console.warn('[CacheService] Redis not configured. Skipping cache get.');
    return null;
  }
  
  try {
    const cached = await redis.get(`analysis:${hash}`);
    if (cached) {
      console.log(`[CacheService] Cache hit for hash: ${hash}`);
      return cached; // @upstash/redis parses JSON automatically
    }
    return null;
  } catch (error) {
    console.error('[CacheService] Error reading from cache:', error);
    return null;
  }
}

/**
 * Saves the analysis result to the cache with an optional TTL (in seconds).
 * Default TTL is 24 hours.
 */
export async function setCachedAnalysis(hash: string, data: any, ttlSeconds: number = 86400): Promise<void> {
  if (!redis) {
    console.warn('[CacheService] Redis not configured. Skipping cache set.');
    return;
  }
  
  try {
    await redis.set(`analysis:${hash}`, data, { ex: ttlSeconds });
    console.log(`[CacheService] Cache set for hash: ${hash}`);
  } catch (error) {
    console.error('[CacheService] Error writing to cache:', error);
  }
}
