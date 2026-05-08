const purchaseService = require('../services/purchaseService');

async function recordPurchase(req, res, next) {
  try {
    const { itemId, purchasedAt } = req.body;
    if (!itemId) {
      return res.status(400).json({ error: 'itemId는 필수입니다' });
    }

    const record = await purchaseService.recordPurchase(itemId, req.userId, purchasedAt);
    res.status(201).json(record);
  } catch (err) {
    next(err);
  }
}

async function getPurchaseHistory(req, res, next) {
  try {
    const { itemId } = req.params;
    const records = await purchaseService.getPurchaseHistory(itemId, req.userId);
    res.json(records);
  } catch (err) {
    next(err);
  }
}

async function deletePurchase(req, res, next) {
  try {
    const { id } = req.params;
    await purchaseService.deletePurchase(id, req.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { recordPurchase, getPurchaseHistory, deletePurchase };
