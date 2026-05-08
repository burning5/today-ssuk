const { PrismaClient } = require('@prisma/client');

const prisma = new PrismaClient();

async function registerToken(userId, pushToken) {
  return prisma.notificationSetting.update({
    where: { userId },
    data: { pushToken },
  });
}

async function getSettings(userId) {
  return prisma.notificationSetting.findUnique({ where: { userId } });
}

async function updateSettings(userId, data) {
  return prisma.notificationSetting.update({
    where: { userId },
    data,
  });
}

module.exports = { registerToken, getSettings, updateSettings };
