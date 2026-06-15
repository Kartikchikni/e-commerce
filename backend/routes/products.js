const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect, adminOnly } = require('../middleware/auth');

router.get('/', productController.getProducts);
router.get('/flash-sales', productController.getFlashSales);
router.get('/featured', productController.getFeatured);
router.get('/admin/stats', protect, adminOnly, productController.getAdminStats);
router.get('/:id', productController.getProduct);
router.get('/:id/related', productController.getRelated);
router.post('/', protect, adminOnly, productController.createProduct);
router.put('/:id', protect, adminOnly, productController.updateProduct);
router.delete('/:id', protect, adminOnly, productController.deleteProduct);

module.exports = router;
