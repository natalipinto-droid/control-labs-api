import { Router } from 'express';
import { EquipoController } from '../controllers/equipos.controllers';
import { validateEquipoPayload } from '../middlewares/validateEquipos.middleware';
import { authenticate, authorize } from '../middlewares/auth.middleware';

const router = Router();

router.use(authenticate);

router.post(
  '/',
  authorize('ADMIN', 'GUARDA'),
  validateEquipoPayload,
  EquipoController.createEquipo
);

router.get(
  '/',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  EquipoController.getEquiposByFilter
);

router.get(
  '/:id/ambiente',
  authorize('ADMIN', 'GUARDA', 'INSTRUCTOR'),
  EquipoController.getEquiposByFilter
);

router.patch(
  '/estado',
  authorize('ADMIN', 'GUARDA'),
  EquipoController.updateEquipo
);

export default router;