const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function getMonthlyReport(req, res, next) {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const startDate = new Date(year, month - 1, 1);
    const endDate = new Date(year, month, 0, 23, 59, 59);

    const items = await prisma.item.findMany({
      where: { userId: req.userId },
      include: {
        purchaseRecords: {
          where: { purchasedAt: { gte: startDate, lte: endDate } },
          orderBy: { purchasedAt: 'asc' },
        },
      },
    });

    const totalPurchases = items.reduce((sum, item) => sum + item.purchaseRecords.length, 0);

    const categoryBreakdown = items
      .map((item) => ({
        itemId: item.id,
        itemName: item.name,
        emoji: item.emoji,
        count: item.purchaseRecords.length,
      }))
      .filter((c) => c.count > 0)
      .sort((a, b) => b.count - a.count);

    // Daily activity for bar chart
    const daysInMonth = new Date(year, month, 0).getDate();
    const dailyActivity = Array.from({ length: daysInMonth }, (_, i) => ({
      day: i + 1,
      count: 0,
    }));

    for (const item of items) {
      for (const record of item.purchaseRecords) {
        const day = new Date(record.purchasedAt).getDate();
        dailyActivity[day - 1].count += 1;
      }
    }

    res.json({
      month,
      year,
      totalPurchases,
      categoryBreakdown,
      dailyActivity,
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getMonthlyReport };
