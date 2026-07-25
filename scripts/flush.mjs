import { withRedis, log } from './redis.mjs';
await withRedis(async (r) => {
  await r.flushdb();
  log('FLUSHDB done');
});
