// Pre-seed keys used on camera (SINTER + Sorted Set hero board)
import { withRedis, log } from './redis.mjs';

await withRedis(async (r) => {
  await r.del(
    'restaurant:biryani-house:tags',
    'restaurant:karim:tags',
    'trending:dishes',
    'user:session:deepak',
    'dish:butter-chicken:views',
    'restaurant:biryani-house',
    'user:deepak:recent_orders',
  );

  await r.sadd('restaurant:biryani-house:tags', 'biryani', 'spicy', 'north-indian');
  await r.sadd('restaurant:karim:tags', 'mughlai', 'spicy', 'delhi');

  await r.zadd(
    'trending:dishes',
    4521, 'butter-chicken',
    3890, 'paneer-tikka',
    4100, 'dal-makhani',
    3200, 'chicken-biryani',
    5100, 'masala-dosa',
    2900, 'idli-sambar',
    3600, 'chole-bhature',
    4400, 'hyderabadi-biryani',
  );

  log('Seeded SINTER sets + 8 trending dishes');
  log('SINTER', await r.sinter('restaurant:biryani-house:tags', 'restaurant:karim:tags'));
  log('TOP 5', await r.zrange('trending:dishes', 0, 4, 'REV', 'WITHSCORES'));
});
