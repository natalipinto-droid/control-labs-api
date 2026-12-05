import { Request, Response } from 'express';
import { userService } from '../container';
import { DomainError } from '../errors/domain.errors';
import { ICreateUserDTO, RolType } from '../dtos/User.dto';

const VALID_ROLES: RolType[] = ['ADMIN', 'GUARDA', 'INSTRUCTOR'];
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseUuid(rawId: string): string {
  const id = rawId.trim();
  if (!UUID_REGEX.test(id)) {
    throw new DomainError(
      'VALIDATION_ERROR',
      'El identificador del usuario debe ser un UUID válido.'
    );
  }
  return id;
}

export class UserController {
  // Crear un usuario
  public static createUser = async (
    req: Request<Record<string, string>, unknown, ICreateUserDTO>,
    res: Response
  ): Promise<void> => {
    const user = await userService.createUser(req.body);

    res.status(201).json({
      success: true,
      message: 'Usuario creado correctamente.',
      data: user,
    });
  };

  // Obtener todos los usuarios o filtrarlos por rol o estado activo
  public static getUsersByFilter = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const { rol, activo } = req.query;

    if (rol !== undefined) {
      if (typeof rol !== 'string' || !VALID_ROLES.includes(rol as RolType)) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El filtro rol debe ser ADMIN, GUARDA o INSTRUCTOR.'
        );
      }
    }

    let parsedActivo: boolean | undefined;
    if (activo !== undefined) {
      if (activo === 'true') {
        parsedActivo = true;
      } else if (activo === 'false') {
        parsedActivo = false;
      } else {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El filtro activo debe ser true o false.'
        );
      }
    }

    const users = await userService.getUsers({
      rol: rol as RolType | undefined,
      activo: parsedActivo,
    });

    res.status(200).json({
      success: true,
      data: users,
    });
  };

  // Obtener un usuario por su identificador
  public static getUserById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const id = parseUuid(req.params.id);
    const user = await userService.getUserDetail(id);

    res.status(200).json({
      success: true,
      data: user,
    });
  };

  // Actualizar un usuario por su identificador
  public static updateUser = async (
    req: Request<{ id: string }, unknown, Partial<ICreateUserDTO>>,
    res: Response
  ): Promise<void> => {
    const id = parseUuid(req.params.id);
    const user = await userService.updateUser(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Usuario actualizado correctamente.',
      data: user,
    });
  };

  // Desactivar un usuario por su identificador
  public static deactivateUser = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const id = parseUuid(req.params.id);
    const user = await userService.deactivateUser(id);

    res.status(200).json({
      success: true,
      message: 'Usuario desactivado correctamente.',
      data: user,
    });
  };
}