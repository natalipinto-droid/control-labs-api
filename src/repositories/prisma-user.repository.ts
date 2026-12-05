import { PrismaClient } from '@prisma/client';
import { ICreateUserDTO } from '../dtos/User.dto';
import {
  AuthUser,
  User,
  UserFilters,
  UserRepository
} from './user.repository';

type PrismaUser = Awaited<ReturnType<PrismaClient['user']['create']>>;

export class PrismaUserRepository implements UserRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateUserDTO): Promise<User> {
    const user = await this.database.user.create({
      data: {
        ...input,
        activo: input.activo ?? true
      }
    });

    return this.toDomain(user);
  }

  public async findAll(filters: UserFilters = {}): Promise<User[]> {
    const users = await this.database.user.findMany({
      where: {
        ...(filters.rol !== undefined && { rol: filters.rol }),
        ...(filters.activo !== undefined && { activo: filters.activo })
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    return users.map((user: PrismaUser) => this.toDomain(user));
  }

  public async findById(id: string): Promise<User | null> {
    const user = await this.database.user.findUnique({
      where: { id }
    });

    return user ? this.toDomain(user) : null;
  }

  public async findByEmail(email: string): Promise<AuthUser | null> {
    const user = await this.database.user.findUnique({
      where: { email }
    });

    if (!user) return null;

    return {
      id: user.id,
      email: user.email,
      nombre: user.nombre,
      rol: user.rol as AuthUser['rol'],
      activo: user.activo,
      passwordHash: user.passwordHash ?? null
    };
  }

  public async update(
    id: string,
    input: Partial<ICreateUserDTO>
  ): Promise<User | null> {
    const result = await this.database.user.updateMany({
      where: { id },
      data: input
    });

    if (result.count === 0) {
      return null;
    }

    return this.findById(id);
  }

  private toDomain(user: PrismaUser): User {
    return {
      ...user,
      passwordHash: user.passwordHash ?? null,
      createdAt: user.createdAt.toISOString()
    } as User;
  }
}