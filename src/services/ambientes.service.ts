import { ICreateAmbientesDTO, EstadoAmbiente } from '../dtos/Ambientes.dto';
import { DomainError } from '../errors/domain.errors';
import {
  Ambiente,
  AmbienteFilters,
  AmbienteRepository
} from '../repositories/ambientes.repository';

const VALID_ESTADOS: EstadoAmbiente[] = ['OPERATIVO', 'MANTENIMIENTO', 'INACTIVO'];
const UUID_REGEX =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

export class AmbienteService {
  constructor(private readonly ambienteRepository: AmbienteRepository) {}

  public async createAmbiente(input: ICreateAmbientesDTO): Promise<Ambiente> {
    const nombre = input.nombre?.trim();
    const bloque = input.bloque?.trim();
    const estado: EstadoAmbiente = input.estado ?? 'OPERATIVO';

    if (!nombre) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre del ambiente es obligatorio.'
      );
    }
    if (!bloque) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El bloque del ambiente es obligatorio.'
      );
    }
    if (!Number.isInteger(input.capacidadPcs) || input.capacidadPcs < 0) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un número entero mayor o igual a 0.'
      );
    }
    if (!VALID_ESTADOS.includes(estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del ambiente no es válido.'
      );
    }
    if (estado === 'OPERATIVO' && input.capacidadPcs === 0) {
      throw new DomainError(
        'CONFLICT',
        'Un ambiente operativo debe tener al menos 1 PC disponible.'
      );
    }

    return this.ambienteRepository.create({
      nombre,
      bloque,
      capacidadPcs: input.capacidadPcs,
      estado
    });
  }

  public async getAmbientes(filters: AmbienteFilters = {}): Promise<Ambiente[]> {
    if (filters.estado !== undefined && !VALID_ESTADOS.includes(filters.estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro estado no es válido.'
      );
    }

    return this.ambienteRepository.findAll({
      bloque: filters.bloque?.trim(),
      estado: filters.estado
    });
  }

  public async getAmbienteDetail(id: string): Promise<Ambiente> {
    const validId = this.validateId(id);
    const ambiente = await this.ambienteRepository.findById(validId);

    if (!ambiente) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${validId}.`
      );
    }

    return ambiente;
  }

  public async updateAmbiente(
    id: string,
    input: Partial<ICreateAmbientesDTO>
  ): Promise<Ambiente> {
    const validId = this.validateId(id);

    const currentAmbiente = await this.ambienteRepository.findById(validId);
    if (!currentAmbiente) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${validId}.`
      );
    }

    if (input.nombre !== undefined && input.nombre.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre del ambiente no puede estar vacío.'
      );
    }
    if (input.bloque !== undefined && input.bloque.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El bloque del ambiente no puede estar vacío.'
      );
    }
    if (
      input.capacidadPcs !== undefined &&
      (!Number.isInteger(input.capacidadPcs) || input.capacidadPcs < 0)
    ) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La capacidad de PCs debe ser un número entero mayor o igual a 0.'
      );
    }
    if (input.estado !== undefined && !VALID_ESTADOS.includes(input.estado)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El estado del ambiente no es válido.'
      );
    }

    const nextCapacidad = input.capacidadPcs ?? currentAmbiente.capacidadPcs;
    const nextEstado = input.estado ?? currentAmbiente.estado;

    if (nextEstado === 'OPERATIVO' && nextCapacidad === 0) {
      throw new DomainError(
        'CONFLICT',
        'No se puede marcar como OPERATIVO un ambiente con 0 PCs.'
      );
    }

    const updatedAmbiente = await this.ambienteRepository.update(validId, {
      ...(input.nombre !== undefined && { nombre: input.nombre.trim() }),
      ...(input.bloque !== undefined && { bloque: input.bloque.trim() }),
      ...(input.capacidadPcs !== undefined && { capacidadPcs: input.capacidadPcs }),
      ...(input.estado !== undefined && { estado: input.estado })
    });

    if (!updatedAmbiente) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un ambiente con identificador ${validId}.`
      );
    }

    return updatedAmbiente;
  }

  private validateId(id: string): string {
    const normalizedId = id?.trim();
    if (!normalizedId || !UUID_REGEX.test(normalizedId)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del ambiente debe ser un UUID válido.'
      );
    }
    return normalizedId;
  }
}