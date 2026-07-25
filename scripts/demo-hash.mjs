import { withRedis, log } from './redis.mjs';

await withRedis(async (r) => {
  await r.hset('restaurant:biryani-house', {
    name: 'Biryani House',
    rating: '4.6',
    is_open: '1',
    total_orders: '100',
  });
  log('HMGET name rating', await r.hmget('restaurant:biryani-house', 'name', 'rating'));
  log('HINCRBY total_orders', await r.hincrby('restaurant:biryani-house', 'total_orders', 1));
  log('HGETALL', await r.hgetall('restaurant:biryani-house'));
});
