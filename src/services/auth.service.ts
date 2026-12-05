import bcrypt from 'bcryptjs';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { createAccessToken, TOKEN_LIFETIME_SECONDS } from '../auth/jwt';
import { DomainError } from '../errors/domain.errors';
import { UserRepository } from '../repositories/user.repository';

export interface LoginResult {
  accessToken: string;
  expiresIn: number;
  user: AuthenticatedUser;
}

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export class AuthService {
  constructor(private readonly userRepository: UserRepository) {}

  public async login(email: string, password: string): Promise<LoginResult> {
    const normalizedEmail = email?.trim().toLowerCase() ?? '';
    const plainPassword = typeof password === 'string' ? password : '';

    if (!normalizedEmail || !EMAIL_REGEX.test(normalizedEmail)) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El correo electrónico debe tener un formato válido.'
      );
    }

    if (!plainPassword) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'La contraseña es obligatoria.'
      );
    }

    const user = await this.userRepository.findByEmail(normalizedEmail);

    if (!user) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Correo o contraseña incorrectos.'
      );
    }

    if (!user.activo) {
      throw new DomainError(
        'FORBIDDEN',
        'El usuario está inactivo. Contacta al administrador.'
      );
    }

    const passwordMatches =
      user.passwordHash !== null &&
      user.passwordHash !== undefined &&
      (await bcrypt.compare(plainPassword, user.passwordHash));

    if (!passwordMatches) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Correo o contraseña incorrectos.'
      );
    }

    const authenticatedUser: AuthenticatedUser = {
      id: user.id,
      email: user.email,
      rol: user.rol
    };

    return {
      accessToken: createAccessToken(authenticatedUser),
      expiresIn: TOKEN_LIFETIME_SECONDS,
      user: authenticatedUser
    };
  }
}