import { Router } from 'express';
import { UserController } from '../controllers/users.controllers';
import { validateLoginPayload } from '../middlewares/validateUser.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get('/', authorize('ADMIN'), UserController.getUsersByFilter);
router.post('/', authorize('ADMIN'), validateLoginPayload, UserController.createUser);
router.get('/:id', authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'), UserController.getUserById);
router.patch('/rol', authorize('ADMIN'), UserController.updateUser);
router.patch('/:id/delete', authorize('ADMIN'), UserController.updateUser);

export default router;