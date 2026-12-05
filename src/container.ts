import { PrismaClient } from '@prisma/client';
import { PrismaLoanRepository } from './repositories/prisma-loan.repository';
import { LoanService } from './services/loan.service';
import { PrismaUserRepository } from './repositories/prisma-user.repository';
import { UserService } from './services/user.service';
import { PrismaEquipoRepository } from './repositories/prisma-equipos.repository';
import { EquipoService } from './services/equipos.service';
import { PrismaAmbienteRepository } from './repositories/prisma-ambientes.repository';
import { AmbienteService } from './services/ambientes.service';

const prisma = new PrismaClient();

// Instancias y exportaciones para Loans (Préstamos)
const loanRepository = new PrismaLoanRepository(prisma);
export const loanService = new LoanService(loanRepository);

// Instancias y exportaciones para Users (Usuarios)
const userRepository = new PrismaUserRepository(prisma);
export const userService = new UserService(userRepository);

// Instancias y exportaciones para Equipos
const equipoRepository = new PrismaEquipoRepository(prisma);
export const equipoService = new EquipoService(equipoRepository);

// Instancias y exportaciones para Ambientes
const ambienteRepository = new PrismaAmbienteRepository(prisma);
export const ambienteService = new AmbienteService(ambienteRepository);