import { Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { equipoService } from '../container';
import { DomainError } from '../errors/domain.errors';
import {
  EstadoEquipo,
  ICreateEquiposDTO,
  TipoEquipo,
} from '../dtos/equipos.dto';

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

const VALID_TIPOS: TipoEquipo[] = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV',
];

const VALID_ESTADOS: EstadoEquipo[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO',
];

const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

function parseUuid(rawId: string): string {
  const id = rawId.trim();
  if (!UUID_REGEX.test(id)) {
    throw new DomainError(
      'VALIDATION_ERROR',
      'El identificador del equipo debe ser un UUID válido.'
    );
  }
  return id;
}

export class EquipoController {
  // Crear un equipo
  public static createEquipo = async (
    req: Request<Record<string, string>, unknown, ICreateEquiposDTO>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;

    if (
      authReq.user &&
      authReq.user.rol !== 'ADMIN' &&
      authReq.user.rol !== 'GUARDA'
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para registrar equipos.'
      );
    }

    const equipo = await equipoService.createEquipo(req.body);

    res.status(201).json({
      success: true,
      message: 'Equipo registrado correctamente.',
      data: equipo,
    });
  };

  // Obtener todos los equipos o filtrarlos por ambiente, tipo o estado
  public static getEquiposByFilter = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const { roomId, tipo, estado } = req.query;

    if (roomId !== undefined && typeof roomId !== 'string') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un texto.'
      );
    }

    if (tipo !== undefined) {
      if (typeof tipo !== 'string' || !VALID_TIPOS.includes(tipo as TipoEquipo)) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El filtro tipo no es válido.'
        );
      }
    }

    if (estado !== undefined) {
      if (
        typeof estado !== 'string' ||
        !VALID_ESTADOS.includes(estado as EstadoEquipo)
      ) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El filtro estado no es válido.'
        );
      }
    }

    // Instructor solo consulta equipos operativos
    const effectiveEstado =
      authReq.user?.rol === 'INSTRUCTOR'
        ? 'OPERATIVO'
        : (estado as EstadoEquipo | undefined);

    const equipos = await equipoService.getEquipos({
      roomId,
      tipo: tipo as TipoEquipo | undefined,
      estado: effectiveEstado,
    });

    res.status(200).json({
      success: true,
      data: equipos,
    });
  };

  // Obtener un equipo por su identificador
  public static getEquipoById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const id = parseUuid(req.params.id);
    const equipo = await equipoService.getEquipoDetail(id);

    if (
      authReq.user?.rol === 'INSTRUCTOR' &&
      equipo.estado !== 'OPERATIVO'
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para consultar este equipo.'
      );
    }

    res.status(200).json({
      success: true,
      data: equipo,
    });
  };

  // Actualizar un equipo por su identificador
  public static updateEquipo = async (
    req: Request<{ id: string }, unknown, Partial<ICreateEquiposDTO>>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const id = parseUuid(req.params.id);

    if (
      authReq.user &&
      authReq.user.rol !== 'ADMIN' &&
      authReq.user.rol !== 'GUARDA'
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para actualizar equipos.'
      );
    }

    const equipo = await equipoService.updateEquipo(id, req.body);

    res.status(200).json({
      success: true,
      message: 'Equipo actualizado correctamente.',
      data: equipo,
    });
  };
}