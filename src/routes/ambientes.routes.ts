import { Router } from 'express';
import { AmbienteController } from '../controllers/ambientes.controllers';
import { validateAmbientePayload } from '../middlewares/validateAmbientes.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.get(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  AmbienteController.getAmbientesByFilter
);

router.post(
  '/',
  authorize('ADMIN'),
  validateAmbientePayload,
  AmbienteController.createAmbiente
);

router.patch(
  '/:id/delete',
  authorize('ADMIN'),
  AmbienteController.updateAmbiente
);

export default router;