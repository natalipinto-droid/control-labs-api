import { Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { ambienteService } from '../container';
import { DomainError } from '../errors/domain.errors';
import { EstadoAmbiente, ICreateAmbientesDTO } from '../dtos/Ambientes.dto';

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

const VALID_ESTADOS: EstadoAmbiente[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'INACTIVO',
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseUuid(rawId: string): string {
  const id = rawId.trim();
  if (!UUID_REGEX.test(id)) {
    throw new DomainError(
      'VALIDATION_ERROR',
      'El identificador del ambiente debe ser un UUID válido.'
    );
  }
  return id;
}

export class AmbienteController {
  // Crear un ambiente
  public static createAmbiente = async (
    req: Request<Record<string, string>, unknown, ICreateAmbientesDTO>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;

    if (authReq.user && authReq.user.rol !== 'ADMIN') {
      throw new DomainError(
        'FORBIDDEN',
        'Solo un administrador puede crear ambientes.'
      );
    }

    const ambiente = await ambienteService.createAmbiente(req.body);

    res.status(201).json({
      success: true,
      message: 'Ambiente creado correctamente.',
      data: ambiente,
    });
  };

  // Obtener todos los ambientes o filtrarlos por bloque o estado
  public static getAmbientesByFilter = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const { bloque, estado } = req.query;

    if (bloque !== undefined && typeof bloque !== 'string') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro bloque debe ser un texto.'
      );
    }

    if (estado !== undefined) {
      if (
        typeof estado !== 'string' ||
        !VALID_ESTADOS.includes(estado as EstadoAmbiente)
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El filtro estado no es válido.'
        );
      }
    }

    // Instructor solo consulta ambientes operativos
    const effectiveEstado =
      authReq.user?.rol === 'INSTRUCTOR'
        ? 'OPERATIVO'
        : (estado as EstadoAmbiente | undefined);

    const ambientes = await ambienteService.getAmbientes({
      bloque,
      estado: effectiveEstado,
    });

    res.status(200).json({
      success: true,
      data: ambientes,
    });
  };

  // Obtener un ambiente por su identificador
  public static getAmbienteById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const id = parseUuid(req.params.id);
    const ambiente = await ambienteService.getAmbienteDetail(id);

    if (
      authReq.user?.rol === 'INSTRUCTOR' &&
      ambiente.estado !== 'OPERATIVO'
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para consultar este ambiente.'
      );
    }

    res.status(200).json({
      success: true,
      data: ambiente,
    });
  };

  // Actualizar un ambiente por su identificador
  public static updateAmbiente = async (
    req: Request<{ id: string }, unknown, Partial<ICreateAmbientesDTO>>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const id = parseUuid(req.params.id);

    if (authReq.user && authReq.user.rol !== 'ADMIN') {
      throw new DomainError(
        'FORBIDDEN',
        'Solo un administrador puede actualizar ambientes.'
      );
    }

    const ambiente = await ambienteService.updateAmbiente(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Ambiente actualizado correctamente.',
      data: ambiente,
    });
  };
}