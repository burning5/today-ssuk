const notificationService = require('../services/notificationService');

async function registerToken(req, res, next) {
  try {
    const { pushToken } = req.body;
    if (!pushToken) {
      return res.status(400).json({ error: 'pushToken은 필수입니다' });
    }

    await notificationService.registerToken(req.userId, pushToken);
    res.json({ message: '토큰이 등록되었습니다' });
  } catch (err) {
    next(err);
  }
}

async function getSettings(req, res, next) {
  try {
    const settings = await notificationService.getSettings(req.userId);
    res.json(settings);
  } catch (err) {
    next(err);
  }
}

async function updateSettings(req, res, next) {
  try {
    const { pushEnabled, nightMode } = req.body;
    const data = {};
    if (pushEnabled !== undefined) data.pushEnabled = pushEnabled;
    if (nightMode !== undefined) data.nightMode = nightMode;

    const settings = await notificationService.updateSettings(req.userId, data);
    res.json(settings);
  } catch (err) {
    next(err);
  }
}

module.exports = { registerToken, getSettings, updateSettings };
