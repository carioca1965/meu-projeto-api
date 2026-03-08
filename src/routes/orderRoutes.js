const express = require('express');
const orderController = require('../controllers/orderController');
const { authMiddleware } = require('../middleware/authMiddleware');

const router = express.Router();

// All order routes require JWT
router.use(authMiddleware);

// POST /order -> create (base path will be /order when mounted)
router.post('/', orderController.create);
// GET /order/list -> list (must be before /:orderId)
router.get('/list', orderController.list);
// GET /order/:orderId
router.get('/:orderId', orderController.getById);
// PUT /order/:orderId
router.put('/:orderId', orderController.update);
// DELETE /order/:orderId
router.delete('/:orderId', orderController.remove);

module.exports = router;
