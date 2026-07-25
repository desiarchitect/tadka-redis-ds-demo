import { withRedis, log } from './redis.mjs';

await withRedis(async (r) => {
  await r.del('user:deepak:recent_orders');
  await r.lpush('user:deepak:recent_orders', 'o1', 'o2', 'o3', 'o4');
  log('Before LTRIM', await r.lrange('user:deepak:recent_orders', 0, -1));
  await r.ltrim('user:deepak:recent_orders', 0, 1);
  log('After LTRIM 0 1 (window)', await r.lrange('user:deepak:recent_orders', 0, -1));
});
