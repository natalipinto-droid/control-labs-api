import { ICreateEquiposDTO, TipoEquipo, EstadoEquipo } from '../dtos/equipos.dto';
import { DomainError } from '../errors/domain.errors';
import {
  Equipo,
  EquipoFilters,
  EquipoRepository
} from '../repositories/equipos.repository';

const VALID_TIPOS: TipoEquipo[] = [
  'COMPUTADOR',
  'MOUSE',
  'TECLADO',
  'CARGADOR',
  'TELEVISOR',
  'CONTROL_TV'
];

const VALID_ESTADOS: EstadoEquipo[] = [
  'OPERATIVO',
  'MANTENIMIENTO',
  'FUERA_DE_SERVICIO'
];

export class EquipoService {
  constructor(private readonly equipoRepository: EquipoRepository) {}

  public async createEquipo(input: ICreateEquiposDTO): Promise<Equipo> {
    const placaSena = input.placaSena?.trim();
    const codigoActivo = input.codigoActivo?.trim();
    const estado: EstadoEquipo = input.estado ?? 'OPERATIVO';

    if (!placaSena) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La placa SENA del equipo es obligatoria.'
      );
    }
    if (!codigoActivo) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El código activo del equipo es obligatorio.'
      );
    }
    if (!this.isUuid(input.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El roomId debe ser un UUID válido.'
      );
    }
    if (!VALID_TIPOS.includes(input.tipo)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El tipo de equipo no es válido.'
      );
    }
    if (!VALID_ESTADOS.includes(estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del equipo no es válido.'
      );
    }

    return this.equipoRepository.create({
      placaSena,
      codigoActivo,
      tipo: input.tipo,
      roomId: input.roomId.toLowerCase(),
      estado
    });
  }

  public async getEquipos(filters: EquipoFilters = {}): Promise<Equipo[]> {
    if (filters.roomId !== undefined && !this.isUuid(filters.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un UUID válido.'
      );
    }
    if (filters.tipo !== undefined && !VALID_TIPOS.includes(filters.tipo)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro tipo no es válido.'
      );
    }
    if (filters.estado !== undefined && !VALID_ESTADOS.includes(filters.estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro estado no es válido.'
      );
    }

    return this.equipoRepository.findAll({
      roomId: filters.roomId?.toLowerCase(),
      tipo: filters.tipo,
      estado: filters.estado
    });
  }

  public async getEquipoDetail(id: string): Promise<Equipo> {
    const validId = this.validateId(id);
    const equipo = await this.equipoRepository.findById(validId);

    if (!equipo) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${validId}.`
      );
    }

    return equipo;
  }

  public async updateEquipo(
    id: string,
    input: Partial<ICreateEquiposDTO>
  ): Promise<Equipo> {
    const validId = this.validateId(id);

    const currentEquipo = await this.equipoRepository.findById(validId);
    if (!currentEquipo) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${validId}.`
      );
    }

    if (input.placaSena !== undefined && input.placaSena.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La placa SENA no puede estar vacía.'
      );
    }
    if (input.codigoActivo !== undefined && input.codigoActivo.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El código activo no puede estar vacío.'
      );
    }
    if (input.roomId !== undefined && !this.isUuid(input.roomId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El roomId debe ser un UUID válido.'
      );
    }
    if (input.tipo !== undefined && !VALID_TIPOS.includes(input.tipo)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El tipo de equipo no es válido.'
      );
    }

    if (input.estado !== undefined) {
      if (!VALID_ESTADOS.includes(input.estado)) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El estado del equipo no es válido.'
        );
      }
      if (
        currentEquipo.estado === 'FUERA_DE_SERVICIO' &&
        input.estado === 'OPERATIVO'
      ) {
        throw new DomainError(
          'CONFLICT',
          'Un equipo FUERA_DE_SERVICIO debe pasar primero por MANTENIMIENTO antes de volver a OPERATIVO.'
        );
      }
    }

    const updatedEquipo = await this.equipoRepository.update(validId, {
      ...(input.placaSena !== undefined && { placaSena: input.placaSena.trim() }),
      ...(input.codigoActivo !== undefined && { codigoActivo: input.codigoActivo.trim() }),
      ...(input.tipo !== undefined && { tipo: input.tipo }),
      ...(input.roomId !== undefined && { roomId: input.roomId.toLowerCase() }),
      ...(input.estado !== undefined && { estado: input.estado })
    });

    if (!updatedEquipo) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un equipo con identificador ${validId}.`
      );
    }

    return updatedEquipo;
  }

  private validateId(id: string): string {
    const normalizedId = id?.trim();
    if (!normalizedId || !this.isUuid(normalizedId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del equipo debe ser un UUID válido.'
      );
    }
    return normalizedId.toLowerCase();
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }
}