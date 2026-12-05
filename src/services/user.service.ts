import { ICreateUserDTO, RolType } from '../dtos/User.dto';
import { DomainError } from '../errors/domain.errors';
import {
  User,
  UserFilters,
  UserRepository
} from '../repositories/user.repository';

const VALID_ROLES: RolType[] = ['ADMIN', 'GUARDA', 'INSTRUCTOR'];

export class UserService {
  constructor(private readonly userRepository: UserRepository) {}

  public async createUser(input: ICreateUserDTO): Promise<User> {
    const email = input.email?.trim().toLowerCase();
    const nombre = input.nombre?.trim();

    if (!email) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El correo electrónico del usuario es obligatorio.'
      );
    }
    if (!this.isValidEmail(email)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El formato del correo electrónico no es válido.'
      );
    }
    if (!nombre) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre del usuario es obligatorio.'
      );
    }
    if (!VALID_ROLES.includes(input.rol)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El rol del usuario no es válido.'
      );
    }

    return this.userRepository.create({
      email,
      nombre,
      rol: input.rol,
      activo: input.activo ?? true
    });
  }

  public async getUsers(filters: UserFilters = {}): Promise<User[]> {
    if (filters.rol !== undefined && !VALID_ROLES.includes(filters.rol)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro rol no es válido.'
      );
    }

    return this.userRepository.findAll({
      rol: filters.rol,
      activo: filters.activo
    });
  }

  public async getUserDetail(id: string): Promise<User> {
    this.validateId(id);
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return user;
  }

  public async updateUser(
    id: string,
    input: Partial<ICreateUserDTO>
  ): Promise<User> {
    this.validateId(id);

    const existingUser = await this.userRepository.findById(id);
    if (!existingUser) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    if (input.email !== undefined) {
      const normalizedEmail = input.email.trim().toLowerCase();
      if (!normalizedEmail) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El correo electrónico no puede estar vacío.'
        );
      }
      if (!this.isValidEmail(normalizedEmail)) {
        throw new DomainError(
          'VALIDATION_ERROR',
          'El formato del correo electrónico no es válido.'
        );
      }
    }

    if (input.nombre !== undefined && input.nombre.trim() === '') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El nombre del usuario no puede estar vacío.'
      );
    }

    if (input.rol !== undefined && !VALID_ROLES.includes(input.rol)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El rol del usuario no es válido.'
      );
    }

    const updatedUser = await this.userRepository.update(id, {
      ...(input.email !== undefined && { email: input.email.trim().toLowerCase() }),
      ...(input.nombre !== undefined && { nombre: input.nombre.trim() }),
      ...(input.rol !== undefined && { rol: input.rol }),
      ...(input.activo !== undefined && { activo: input.activo })
    });

    if (!updatedUser) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return updatedUser;
  }

  public async deactivateUser(id: string): Promise<User> {
    this.validateId(id);
    const user = await this.userRepository.findById(id);

    if (!user) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    if (!user.activo) {
      throw new DomainError(
        'CONFLICT',
        'El usuario ya se encuentra inactivo.'
      );
    }

    const updatedUser = await this.userRepository.update(id, { activo: false });
    if (!updatedUser) {
      throw new DomainError(
        'NOT_FOUND',
        `No existe un usuario con identificador ${id}.`
      );
    }

    return updatedUser;
  }

  private validateId(id: string): void {
    if (!this.isUuid(id)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del usuario debe ser un UUID válido.'
      );
    }
  }

  private isUuid(value: string): boolean {
    return /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value);
  }

  private isValidEmail(email: string): boolean {
    return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  }
}