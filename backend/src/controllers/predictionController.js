const predictionService = require('../services/predictionService');

async function getRecommendations(req, res, next) {
  try {
    const recommendations = await predictionService.getRecommendations(req.userId);
    res.json(recommendations);
  } catch (err) {
    next(err);
  }
}

async function getInventory(req, res, next) {
  try {
    const inventory = await predictionService.getInventoryStatus(req.userId);
    res.json(inventory);
  } catch (err) {
    next(err);
  }
}

async function getCalendar(req, res, next) {
  try {
    const month = parseInt(req.query.month) || new Date().getMonth() + 1;
    const year = parseInt(req.query.year) || new Date().getFullYear();

    const events = await predictionService.getCalendarEvents(req.userId, month, year);
    res.json(events);
  } catch (err) {
    next(err);
  }
}

module.exports = { getRecommendations, getInventory, getCalendar };
