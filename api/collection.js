import { redis } from '../lib/redis.js';
import { json } from '../lib/auth.js';
import { currentUser } from '../lib/users.js';
import { getCollection } from '../lib/collection.js';

// ログイン中のユーザーのアイテム一覧
export async function GET(request) {
  if (!redis) return json(503, { error: 'データベースが未設定です' });
  const user = await currentUser(request);
  if (!user) return json(401, { error: 'ログインしてください' });
  return json(200, { items: await getCollection(user.id) });
}
