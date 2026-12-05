import { ICreateUserDTO, RolType } from '../dtos/User.dto';
import { UserRole } from '../auth/roles';

export interface User extends ICreateUserDTO {
  id: string;
  createdAt: string;
  passwordHash: string | null;
}

// Usuario sin el hash, para devolver en las respuestas de la API
export type PublicUser = Omit<User, 'passwordHash'>;

// Usuario que usa el módulo de autenticación
export interface AuthUser {
  id: string;
  email: string;
  nombre: string;
  rol: UserRole;
  activo: boolean;
  passwordHash: string | null;
}

export interface UserFilters {
  rol?: RolType;
  activo?: boolean;
}

export interface UserRepository {
  create(input: ICreateUserDTO): Promise<User>;
  findAll(filters?: UserFilters): Promise<User[]>;
  findById(id: string): Promise<User | null>;
  update(
    id: string,
    input: Partial<ICreateUserDTO>
  ): Promise<User | null>;
  findByEmail(email: string): Promise<AuthUser | null>;
}