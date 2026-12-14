import { Redis } from '@upstash/redis';

const url = process.env.KV_REST_API_URL || process.env.UPSTASH_REDIS_REST_URL || '';
const token = process.env.KV_REST_API_TOKEN || process.env.UPSTASH_REDIS_REST_TOKEN || '';

export const isRedisConfigured = Boolean(url && token);

// In-memory fallback store used when Upstash Redis credentials are not configured
const memoryKV = new Map();

const memoryClient = {
  async get(key) {
    return memoryKV.has(key) ? memoryKV.get(key) : null;
  },
  async set(key, value) {
    memoryKV.set(key, value);
    return 'OK';
  },
  async incr(key) {
    const next = Number(memoryKV.get(key) || 0) + 1;
    memoryKV.set(key, next);
    return next;
  },
};

export const redis = isRedisConfigured ? new Redis({ url, token }) : memoryClient;
