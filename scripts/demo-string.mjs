import { withRedis, log } from './redis.mjs';

await withRedis(async (r) => {
  await r.del('dish:butter-chicken:views');
  await r.set('user:session:deepak', 'jwt-demo', 'EX', 3600);
  log('GET session', await r.get('user:session:deepak'));
  log('TTL', await r.ttl('user:session:deepak'));
  log('INCR views', await r.incr('dish:butter-chicken:views'));
  log('INCR views again', await r.incr('dish:butter-chicken:views'));
});
