const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

const EMOJI_MAP = {
  '휴지': '🧻', '화장지': '🧻',
  '생수': '💧', '물': '💧',
  '샴푸': '🧴',
  '쌀': '🍚', '밥': '🍚',
  '영양제': '💊', '비타민': '💊',
  '화장품': '💄', '스킨': '💄',
  '사료': '🐕', '강아지': '🐕',
  '패드': '🐾',
  '세제': '🫧', '빨래': '🫧',
  '치약': '🪥', '칫솔': '🪥',
};

function autoMapEmoji(name) {
  for (const [keyword, emoji] of Object.entries(EMOJI_MAP)) {
    if (name.includes(keyword)) return emoji;
  }
  return '📦';
}

const FREE_TIER_ITEM_LIMIT = 5;

async function createItem(userId, name, emoji, purchaseUrl) {
  // Free tier limit check
  const currentCount = await prisma.item.count({ where: { userId } });
  if (currentCount >= FREE_TIER_ITEM_LIMIT) {
    const err = new Error('무료 플랜은 최대 5개 품목까지 등록 가능합니다. Pro로 업그레이드하세요!');
    err.name = 'PremiumRequired';
    err.statusCode = 403;
    throw err;
  }

  const finalEmoji = emoji || autoMapEmoji(name);
  return prisma.item.create({
    data: { userId, name, emoji: finalEmoji, purchaseUrl },
  });
}

async function getItems(userId) {
  return prisma.item.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
  });
}

async function updateItem(itemId, userId, data) {
  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) {
    const err = new Error('품목을 찾을 수 없습니다');
    err.name = 'NotFoundError';
    throw err;
  }
  if (item.userId !== userId) {
    const err = new Error('권한이 없습니다');
    err.name = 'ForbiddenError';
    throw err;
  }

  return prisma.item.update({
    where: { id: itemId },
    data,
  });
}

async function deleteItem(itemId, userId) {
  const item = await prisma.item.findUnique({ where: { id: itemId } });
  if (!item) {
    const err = new Error('품목을 찾을 수 없습니다');
    err.name = 'NotFoundError';
    throw err;
  }
  if (item.userId !== userId) {
    const err = new Error('권한이 없습니다');
    err.name = 'ForbiddenError';
    throw err;
  }

  await prisma.item.delete({ where: { id: itemId } });
}

module.exports = { createItem, getItems, updateItem, deleteItem };
