import { Router } from 'express';
import { 
  getCategories, 
  getProducts, 
  createProduct, 
  updateAvailability, 
  deleteProduct, 
  createCategory, 
  updateProduct,
  getArchivedProducts
} from '../controllers/menuController';

const router = Router();

router.get('/categories', getCategories);
router.post('/categories', createCategory);

router.get('/products/archived', getArchivedProducts); 

router.get('/products', getProducts);
router.post('/products', createProduct);
router.put('/products/:id', updateProduct);
router.patch('/products/:id/availability', updateAvailability);
router.delete('/products/:id', deleteProduct);

export default router;