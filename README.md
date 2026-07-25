# Tadka Redis Data Structures Demo

English-only student/demo repo for the Desi Architect video series on Redis data structures.

This project demonstrates how different Redis structures behave in a food-delivery themed scenario inspired by Tadka. It is designed for hands-on learning of strings, hashes, lists, sets, and sorted sets with simple runnable demos.

## Requirements

- Docker Desktop (or any Redis running on `localhost:6379`)
- Node.js 18+

## Quick start

```powershell
cd D:\work\scripts\redis-data-structures\tadka-redis-ds-demo
docker compose up -d
npm install
npm run seed
npm run demo:all
```

## Demos

| Script | Structure | What you see |
|--------|-----------|--------------|
| `npm run demo:string` | String | Session SET/GET + INCR |
| `npm run demo:hash` | Hash | HSET / HMGET / HINCRBY |
| `npm run demo:list` | List | LPUSH then LTRIM window |
| `npm run demo:set` | Set | Dual SADD + SINTER (`spicy`) |
| `npm run demo:zset` | Sorted Set | 8 dishes, ZINCRBY, `ZRANGE ... REV WITHSCORES` |
| `npm run demo:all` | All of the above | Runs every demo script in order |

Each demo opens one Redis connection (`ioredis`), runs a short command sequence, logs results, then disconnects. Override the URL with `REDIS_URL` if needed (default `redis://127.0.0.1:6379`).

### `demo:string` — String (sessions + counters)

**Use case:** opaque session tokens and atomic view counters.

| Key | Role |
|-----|------|
| `user:session:deepak` | Session payload with TTL |
| `dish:butter-chicken:views` | Integer counter as a string |

**Commands**

1. `DEL dish:butter-chicken:views` — reset the counter for a clean run.
2. `SET user:session:deepak jwt-demo EX 3600` — store a string value with a 3600s expiry (`EX` sets TTL in seconds).
3. `GET user:session:deepak` — read the session back.
4. `TTL user:session:deepak` — remaining lifetime in seconds (≤ 3600).
5. `INCR dish:butter-chicken:views` twice — atomic integer increment; Redis creates the key as `"0"` then returns `1`, then `2`.

**Why strings:** simple values, TTL for auth sessions, `INCR` for race-safe counters without read-modify-write in the app.

### `demo:hash` — Hash (restaurant profile)

**Use case:** one restaurant document as field/value pairs (like a small object).

| Key | Fields |
|-----|--------|
| `restaurant:biryani-house` | `name`, `rating`, `is_open`, `total_orders` |

**Commands**

1. `HSET restaurant:biryani-house name ... rating ... is_open ... total_orders ...` — write multiple hash fields in one call.
2. `HMGET restaurant:biryani-house name rating` — fetch only selected fields (partial read).
3. `HINCRBY restaurant:biryani-house total_orders 1` — atomic field increment (`100` → `101`) without rewriting the whole hash.
4. `HGETALL restaurant:biryani-house` — dump every field (handy for demos; prefer targeted `HGET`/`HMGET` in production).

**Why hashes:** group related attributes under one key, update one field without serializing a full JSON blob, and increment numeric fields in place.

### `demo:list` — List (recent orders window)

**Use case:** ordered recent history capped to the last *N* items.

| Key | Role |
|-----|------|
| `user:deepak:recent_orders` | Newest-first list of order ids |

**Commands**

1. `DEL user:deepak:recent_orders` — clear prior demo data.
2. `LPUSH user:deepak:recent_orders o1 o2 o3 o4` — push left; last pushed becomes index `0`. After this call the list is `[o4, o3, o2, o1]` (newest first).
3. `LRANGE ... 0 -1` — full list before trim.
4. `LTRIM ... 0 1` — keep only indexes `0..1` (two newest: `o4`, `o3`); drop the rest.
5. `LRANGE` again — show the capped window.

**Why lists:** O(1) push on ends, natural recency order, and `LTRIM` keeps a fixed-size “last N” feed without custom cleanup logic.

### `demo:set` — Set (tags + membership)

**Use case:** unordered unique tags and “did the user see this?” checks; set algebra for common tags.

| Key | Members |
|-----|---------|
| `restaurant:biryani-house:tags` | `biryani`, `spicy`, `north-indian` |
| `restaurant:karim:tags` | `mughlai`, `spicy`, `delhi` |
| `user:deepak:viewed_dishes` | `dish:123`, `dish:456` |

**Commands**

1. `DEL` both restaurant tag keys — reset.
2. `SADD` on each restaurant — add unique tags (duplicates are ignored by the set type).
3. `SINTER restaurant:biryani-house:tags restaurant:karim:tags` — intersection; demo expects `['spicy']` only.
4. `SADD user:deepak:viewed_dishes dish:123 dish:456` — record views.
5. `SISMEMBER user:deepak:viewed_dishes dish:123` — `1` if present, `0` otherwise (O(1) membership).

**Why sets:** uniqueness, fast membership, and operations like `SINTER` / `SUNION` / `SDIFF` for filters and recommendations.

### `demo:zset` — Sorted set (trending leaderboard)

**Use case:** dishes ranked by a numeric score (orders, views, trending weight).

| Key | Members (score → dish) |
|-----|------------------------|
| `trending:dishes` | e.g. `5100 → masala-dosa`, `4521 → butter-chicken`, … (8 dishes) |

**Commands**

1. `DEL trending:dishes` then `ZADD` with score/member pairs — score is the rank key; member is the dish id.
2. `ZRANGE trending:dishes 0 4 REV WITHSCORES` — top 5 by score descending (`REV` = reverse of ascending rank order).
3. `ZINCRBY trending:dishes 700 butter-chicken` — bump score by 700 (e.g. `4521` → `5221`); may change rank.
4. `ZRANGE ... 0 9 REV WITHSCORES` — full “hero board” top 10 with scores for on-camera display.

**Why sorted sets:** one structure for score + membership, atomic score updates, and efficient range queries by rank or score (`ZRANGE`, `ZREVRANGE` legacy alias, `ZRANGEBYSCORE`).

### `demo:all`

Runs `demo-string` → `demo-hash` → `demo-list` → `demo-set` → `demo-zset` sequentially in one process tree. Stops on the first non-zero exit.

## Seed (`npm run seed`)

Preloads camera-ready data used by set/zset storytelling (and clears a few demo keys first):

- Deletes: restaurant tag sets, `trending:dishes`, session/counter/hash/list keys used elsewhere.
- `SADD` on both restaurant tag sets (same data as `demo:set`).
- `ZADD` eight dishes into `trending:dishes` with fixed scores.
- Logs `SINTER` (expect `spicy`) and `ZRANGE ... 0 4 REV WITHSCORES` (top 5).

Run seed **before** recording set/sorted-set segments if you want a known board without re-running those demos’ own `DEL`/`ZADD` setup.

```powershell
npm run seed
```

## Clean up

```powershell
npm run flush
docker compose down
```

## Troubleshooting

### `connect ECONNREFUSED 127.0.0.1:6379` / `Connection is closed`

The seed and demo scripts connect to Redis at `redis://127.0.0.1:6379`. This error means nothing is accepting connections on that port.

**Checklist**

1. **Docker Desktop is running** — open Docker Desktop and wait until it is fully started.
2. **Start Redis before seeding**:

   ```powershell
   npm run redis:up
   # or: docker compose up -d
   ```

3. **Confirm the host port is published.** Run `docker ps` and check the Redis container. You should see:

   ```text
   0.0.0.0:6379->6379/tcp
   ```

   If you only see `6379/tcp` (no host mapping), the container is up but not reachable from the host. Restart it:

   ```powershell
   npm run redis:down
   npm run redis:up
   ```

4. **Retry seed:**

   ```powershell
   npm run seed
   ```

**Optional:** point at another Redis instance with:

```powershell
$env:REDIS_URL = "redis://127.0.0.1:6379"
npm run seed
```
