import Redis from 'ioredis';

export function client() {
  return new Redis(process.env.REDIS_URL || 'redis://127.0.0.1:6379', {
    maxRetriesPerRequest: 1,
    lazyConnect: true,
  });
}

export async function withRedis(fn) {
  const r = client();
  try {
    await r.connect();
    await fn(r);
  } finally {
    r.disconnect();
  }
}

export function log(title, value) {
  console.log(`\n=== ${title} ===`);
  if (value !== undefined) console.log(value);
}
