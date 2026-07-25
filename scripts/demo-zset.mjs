import { withRedis, log } from './redis.mjs';

await withRedis(async (r) => {
  await r.del('trending:dishes');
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
  log('After seed TOP 5', await r.zrange('trending:dishes', 0, 4, 'REV', 'WITHSCORES'));
  log('ZINCRBY butter-chicken +700', await r.zincrby('trending:dishes', 700, 'butter-chicken'));
  log('TOP 10 REV WITHSCORES (hero board)', await r.zrange('trending:dishes', 0, 9, 'REV', 'WITHSCORES'));
});
