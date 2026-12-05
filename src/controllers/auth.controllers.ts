import { NextFunction, Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { authService } from '../auth-container';
import { ILoginDTO } from '../dtos/auth.dto';
import { DomainError } from '../errors/domain.errors';

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

export class AuthController {
  // Iniciar sesión y obtener token de acceso
  public static login = async (
    req: Request<Record<string, string>, unknown, ILoginDTO>,
    res: Response,
    next: NextFunction
  ): Promise<void> => {
    try {
      const result = await authService.login(req.body.email, req.body.password);

      res.status(200).json({
        success: true,
        message: 'Inicio de sesión exitoso.',
        data: result,
      });
    } catch (error) {
      next(error);
    }
  };

  // Consultar el perfil del usuario autenticado
  public static me = (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ): void => {
    if (!req.user) {
      next(new DomainError('UNAUTHORIZED', 'Debes iniciar sesión para continuar.'));
      return;
    }

    res.status(200).json({
      success: true,
      data: req.user,
    });
  };
}