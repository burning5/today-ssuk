const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function recordPurchase(itemId, userId, purchasedAt) {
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

  const data = { itemId };
  if (purchasedAt) {
    data.purchasedAt = new Date(purchasedAt);
  }

  return prisma.purchaseRecord.create({ data });
}

async function getPurchaseHistory(itemId, userId) {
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

  return prisma.purchaseRecord.findMany({
    where: { itemId },
    orderBy: { purchasedAt: 'desc' },
  });
}

async function deletePurchase(purchaseId, userId) {
  const record = await prisma.purchaseRecord.findUnique({
    where: { id: purchaseId },
    include: { item: true },
  });
  if (!record) {
    const err = new Error('구매 기록을 찾을 수 없습니다');
    err.name = 'NotFoundError';
    throw err;
  }
  if (record.item.userId !== userId) {
    const err = new Error('권한이 없습니다');
    err.name = 'ForbiddenError';
    throw err;
  }

  await prisma.purchaseRecord.delete({ where: { id: purchaseId } });
}

async function getRecordsByItemId(itemId) {
  return prisma.purchaseRecord.findMany({
    where: { itemId },
    orderBy: { purchasedAt: 'asc' },
  });
}

module.exports = { recordPurchase, getPurchaseHistory, deletePurchase, getRecordsByItemId };
