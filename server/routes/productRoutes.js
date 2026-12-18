const express = require('express');
const router = express.Router();
const productController = require('../controllers/productController');
const { protect } = require('../middleware/authMiddleware');
const { authorizeRoles } = require('../middleware/roleMiddleware');
const upload = require('../middleware/uploadMiddleware');

router.get('/categories', productController.getCategories);
router.get('/my-products', protect, authorizeRoles('farmer', 'admin'), productController.getMyProducts);
router.get('/', productController.getProducts);
router.get('/:id', productController.getProductById);

router.post(
  '/',
  protect,
  authorizeRoles('farmer', 'admin'),
  upload.array('images', 5),
  productController.createProduct
);
router.put(
  '/:id',
  protect,
  authorizeRoles('farmer', 'admin'),
  upload.array('images', 5),
  productController.updateProduct
);
router.delete('/:id', protect, authorizeRoles('farmer', 'admin'), productController.deleteProduct);

router.post('/:id/reviews', protect, productController.addProductReview);

module.exports = router;
