const itemService = require('../services/itemService');

async function getItems(req, res, next) {
  try {
    const items = await itemService.getItems(req.userId);
    res.json(items);
  } catch (err) {
    next(err);
  }
}

async function createItem(req, res, next) {
  try {
    const { name, emoji, purchaseUrl } = req.body;

    if (!name || name.length === 0 || name.length > 50) {
      return res.status(400).json({ error: '품목명은 1~50자 필수입니다' });
    }
    if (purchaseUrl && !purchaseUrl.match(/^https?:\/\//)) {
      return res.status(400).json({ error: 'URL은 http:// 또는 https://로 시작해야 합니다' });
    }

    const item = await itemService.createItem(req.userId, name, emoji, purchaseUrl);
    res.status(201).json(item);
  } catch (err) {
    next(err);
  }
}

async function updateItem(req, res, next) {
  try {
    const { id } = req.params;
    const data = req.body;

    if (data.name !== undefined && (data.name.length === 0 || data.name.length > 50)) {
      return res.status(400).json({ error: '품목명은 1~50자 필수입니다' });
    }
    if (data.purchaseUrl && !data.purchaseUrl.match(/^https?:\/\//)) {
      return res.status(400).json({ error: 'URL은 http:// 또는 https://로 시작해야 합니다' });
    }

    const item = await itemService.updateItem(id, req.userId, data);
    res.json(item);
  } catch (err) {
    next(err);
  }
}

async function deleteItem(req, res, next) {
  try {
    const { id } = req.params;
    await itemService.deleteItem(id, req.userId);
    res.status(204).send();
  } catch (err) {
    next(err);
  }
}

module.exports = { getItems, createItem, updateItem, deleteItem };
