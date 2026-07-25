import { withRedis, log } from './redis.mjs';

await withRedis(async (r) => {
  await r.del('restaurant:biryani-house:tags', 'restaurant:karim:tags');
  await r.sadd('restaurant:biryani-house:tags', 'biryani', 'spicy', 'north-indian');
  await r.sadd('restaurant:karim:tags', 'mughlai', 'spicy', 'delhi');
  log('SINTER (expect spicy)', await r.sinter('restaurant:biryani-house:tags', 'restaurant:karim:tags'));
  await r.sadd('user:deepak:viewed_dishes', 'dish:123', 'dish:456');
  log('SISMEMBER dish:123', await r.sismember('user:deepak:viewed_dishes', 'dish:123'));
});
