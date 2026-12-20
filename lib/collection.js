import { redis } from './redis.js';

// 100点を取ったときにもらえる、このアプリのオリジナルアイテム
// rarity: 1=ふつう 2=レア 3=超レア（weight の比率で出やすさが決まる）
const WEIGHT = { 1: 70, 2: 25, 3: 5 };
export const COLLECTION = [
  { id: 'pencil', emoji: '✏️', name: 'ひらめきえんぴつ', rarity: 1 },
  { id: 'book', emoji: '📘', name: 'ことばの書', rarity: 1 },
  { id: 'key', emoji: '🗝️', name: '発音のカギ', rarity: 1 },
  { id: 'lamp', emoji: '💡', name: 'なるほどランプ', rarity: 1 },
  { id: 'bell', emoji: '🔔', name: '集中ベル', rarity: 1 },
  { id: 'magnet', emoji: '🧲', name: '暗記マグネット', rarity: 1 },
  { id: 'leaf', emoji: '🍀', name: '四つ葉のしおり', rarity: 1 },
  { id: 'puzzle', emoji: '🧩', name: '文法ピース', rarity: 1 },
  { id: 'compass', emoji: '🧭', name: '長文コンパス', rarity: 2 },
  { id: 'hourglass', emoji: '⏳', name: '時の砂時計', rarity: 2 },
  { id: 'scope', emoji: '🔭', name: '先読み望遠鏡', rarity: 2 },
  { id: 'scroll', emoji: '📜', name: 'いにしえの単語帳', rarity: 2 },
  { id: 'orb', emoji: '🔮', name: '予想問題の水晶', rarity: 2 },
  { id: 'gem', emoji: '💎', name: '満点ダイヤ', rarity: 3 },
  { id: 'crown', emoji: '👑', name: '単語王の冠', rarity: 3 },
  { id: 'rocket', emoji: '🚀', name: '合格ロケット', rarity: 3 },
];

const collectionKey = (userId) => `flashcard:collection:${userId.toLowerCase()}`;

// rnd は 0以上1未満。先にレア度を決め、その中から1つを選ぶ
export function pickItem(rnd = Math.random) {
  let r = rnd() * Object.values(WEIGHT).reduce((a, b) => a + b, 0);
  const rarity = Number(Object.keys(WEIGHT).find((k) => (r -= WEIGHT[k]) < 0) ?? 1);
  const list = COLLECTION.filter((x) => x.rarity === rarity);
  return list[Math.floor(rnd() * list.length)];
}

export async function awardItem(userId) {
  const item = pickItem();
  const count = await redis.hincrby(collectionKey(userId), item.id, 1);
  return { ...item, count, isNew: count === 1 };
}

// 全アイテムと持っている数。持っていないものは名前を伏せる
export async function getCollection(userId) {
  const owned = (await redis.hgetall(collectionKey(userId))) ?? {};
  return COLLECTION.map((x) => {
    const count = Number(owned[x.id]) || 0;
    return { ...x, name: count ? x.name : null, count };
  });
}

export const deleteCollections = (ids) => redis.del(...ids.map(collectionKey));
