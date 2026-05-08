const express = require('express');
const authMiddleware = require('../middlewares/authMiddleware');
const authController = require('../controllers/authController');
const itemController = require('../controllers/itemController');
const purchaseController = require('../controllers/purchaseController');
const predictionController = require('../controllers/predictionController');
const notificationController = require('../controllers/notificationController');
const reportController = require('../controllers/reportController');

const router = express.Router();

// Auth (공개)
router.post('/auth/register', authController.register);
router.post('/auth/login', authController.login);

// Items (인증 필요)
router.get('/items', authMiddleware, itemController.getItems);
router.post('/items', authMiddleware, itemController.createItem);
router.put('/items/:id', authMiddleware, itemController.updateItem);
router.delete('/items/:id', authMiddleware, itemController.deleteItem);

// Purchases (인증 필요)
router.get('/purchases/:itemId', authMiddleware, purchaseController.getPurchaseHistory);
router.post('/purchases', authMiddleware, purchaseController.recordPurchase);
router.delete('/purchases/:id', authMiddleware, purchaseController.deletePurchase);

// Predictions (인증 필요)
router.get('/predictions/recommendations', authMiddleware, predictionController.getRecommendations);
router.get('/predictions/inventory', authMiddleware, predictionController.getInventory);
router.get('/predictions/calendar', authMiddleware, predictionController.getCalendar);

// Notifications (인증 필요)
router.post('/notifications/token', authMiddleware, notificationController.registerToken);
router.get('/notifications/settings', authMiddleware, notificationController.getSettings);
router.put('/notifications/settings', authMiddleware, notificationController.updateSettings);

// Reports (인증 필요)
router.get('/reports/monthly', authMiddleware, reportController.getMonthlyReport);

module.exports = router;
