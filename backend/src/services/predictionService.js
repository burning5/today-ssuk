const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

function calculateAverageCycle(records) {
  if (records.length < 2) return null;

  let totalDays = 0;
  for (let i = 1; i < records.length; i++) {
    const diff = records[i].purchasedAt - records[i - 1].purchasedAt;
    totalDays += diff / (1000 * 60 * 60 * 24);
  }

  return Math.round((totalDays / (records.length - 1)) * 10) / 10;
}

function getExpectedShortageDate(lastPurchaseDate, averageCycle) {
  if (!lastPurchaseDate || !averageCycle) return null;
  const shortage = new Date(lastPurchaseDate);
  shortage.setDate(shortage.getDate() + Math.round(averageCycle));
  return shortage;
}

function getRiskLevel(daysSince, averageCycle) {
  if (!averageCycle) return { riskLevel: 'safe', riskPercentage: 0 };

  const riskPercentage = Math.round((daysSince / averageCycle) * 100);

  let riskLevel;
  if (riskPercentage <= 50) riskLevel = 'safe';
  else if (riskPercentage <= 80) riskLevel = 'caution';
  else riskLevel = 'critical';

  return { riskLevel, riskPercentage };
}

function getRecommendationStatus(shortageDate) {
  if (!shortageDate) return 'comfortable';

  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const shortage = new Date(shortageDate);
  shortage.setHours(0, 0, 0, 0);

  const diffDays = Math.ceil((shortage - today) / (1000 * 60 * 60 * 24));

  if (diffDays <= 0) return 'today';
  if (diffDays <= 7) return 'this_week';
  return 'comfortable';
}

async function getRecommendations(userId) {
  const items = await prisma.item.findMany({
    where: { userId },
    include: { purchaseRecords: { orderBy: { purchasedAt: 'asc' } } },
  });

  const recommendations = items.map((item) => {
    const records = item.purchaseRecords;
    const averageCycle = calculateAverageCycle(records);
    const lastRecord = records[records.length - 1];
    const lastPurchaseDate = lastRecord ? lastRecord.purchasedAt : null;

    const shortageDate = getExpectedShortageDate(lastPurchaseDate, averageCycle);

    const today = new Date();
    const daysSince = lastPurchaseDate
      ? Math.floor((today - lastPurchaseDate) / (1000 * 60 * 60 * 24))
      : null;

    const { riskLevel, riskPercentage } = getRiskLevel(daysSince, averageCycle);
    const status = getRecommendationStatus(shortageDate);

    return {
      itemId: item.id,
      itemName: item.name,
      emoji: item.emoji,
      status,
      expectedShortageDate: shortageDate,
      averageCycle,
      daysSinceLastPurchase: daysSince,
      lastPurchaseDate: lastPurchaseDate,
      riskLevel,
      riskPercentage,
      purchaseUrl: item.purchaseUrl,
    };
  });

  recommendations.sort((a, b) => b.riskPercentage - a.riskPercentage);
  return recommendations;
}

async function getInventoryStatus(userId) {
  const items = await prisma.item.findMany({
    where: { userId },
    include: { purchaseRecords: { orderBy: { purchasedAt: 'asc' } } },
  });

  return items.map((item) => {
    const records = item.purchaseRecords;
    const averageCycle = calculateAverageCycle(records);
    const lastRecord = records[records.length - 1];
    const lastPurchaseDate = lastRecord ? lastRecord.purchasedAt : null;

    const today = new Date();
    const daysSince = lastPurchaseDate
      ? Math.floor((today - lastPurchaseDate) / (1000 * 60 * 60 * 24))
      : null;

    const remainingDays = averageCycle && daysSince !== null
      ? Math.max(0, Math.round(averageCycle - daysSince))
      : null;

    const { riskLevel, riskPercentage } = getRiskLevel(daysSince, averageCycle);

    return {
      itemId: item.id,
      itemName: item.name,
      emoji: item.emoji,
      remainingDays,
      averageCycle,
      riskLevel,
      riskPercentage,
      purchaseUrl: item.purchaseUrl,
    };
  }).sort((a, b) => b.riskPercentage - a.riskPercentage);
}

async function getCalendarEvents(userId, month, year) {
  const startDate = new Date(year, month - 1, 1);
  const endDate = new Date(year, month, 0, 23, 59, 59);

  const items = await prisma.item.findMany({
    where: { userId },
    include: {
      purchaseRecords: {
        where: { purchasedAt: { gte: startDate, lte: endDate } },
        orderBy: { purchasedAt: 'asc' },
      },
    },
  });

  const events = [];

  for (const item of items) {
    for (const record of item.purchaseRecords) {
      events.push({
        date: record.purchasedAt,
        type: 'purchased',
        itemName: item.name,
        emoji: item.emoji,
      });
    }

    const allRecords = await prisma.purchaseRecord.findMany({
      where: { itemId: item.id },
      orderBy: { purchasedAt: 'asc' },
    });

    const averageCycle = calculateAverageCycle(allRecords);
    const lastRecord = allRecords[allRecords.length - 1];

    if (averageCycle && lastRecord) {
      const shortageDate = getExpectedShortageDate(lastRecord.purchasedAt, averageCycle);
      if (shortageDate >= startDate && shortageDate <= endDate) {
        events.push({
          date: shortageDate,
          type: 'expected',
          itemName: item.name,
          emoji: item.emoji,
        });

        const recommendDate = new Date(shortageDate);
        recommendDate.setDate(recommendDate.getDate() - 3);
        if (recommendDate >= startDate && recommendDate <= endDate) {
          events.push({
            date: recommendDate,
            type: 'recommended',
            itemName: item.name,
            emoji: item.emoji,
          });
        }
      }
    }
  }

  events.sort((a, b) => a.date - b.date);
  return events;
}

module.exports = {
  calculateAverageCycle,
  getExpectedShortageDate,
  getRiskLevel,
  getRecommendationStatus,
  getRecommendations,
  getInventoryStatus,
  getCalendarEvents,
};
