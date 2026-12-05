import { Request, Response } from 'express';
import { AuthenticatedUser } from '../auth/authenticated-user';
import { loanService } from '../container';
import { DomainError } from '../errors/domain.errors';
import { ICreateLoanRequestDTO } from '../dtos/loan.dto';

type AuthenticatedRequest = Request & {
  user?: AuthenticatedUser;
};

export class LoanController {
  // Crear un préstamo
  public static createLoan = async (
    req: Request<Record<string, string>, unknown, ICreateLoanRequestDTO>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;

    if (!authReq.user) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Debes iniciar sesión para continuar.'
      );
    }

    const loan = await loanService.createLoan({
      ...req.body,
      guardaId: authReq.user.id,
    });

    res.status(201).json({
      success: true,
      message: 'Préstamo creado correctamente.',
      data: loan,
    });
  };

  // Obtener todos los préstamos o filtrarlos por sala y rol
  public static getLoansByFilter = async (
    req: Request,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const { roomId } = req.query;

    if (roomId !== undefined && typeof roomId !== 'string') {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El filtro roomId debe ser un texto.'
      );
    }

    const loans = await loanService.getLoans({
      roomId,
      ...(authReq.user?.rol === 'INSTRUCTOR'
        ? { instructorId: authReq.user.id }
        : {}),
      ...(authReq.user?.rol === 'GUARDA'
        ? { guardaId: authReq.user.id }
        : {}),
    });

    res.status(200).json({
      success: true,
      data: loans,
    });
  };

  // Obtener un préstamo por su identificador
  public static getLoanById = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const id = req.params.id.trim();

    if (!id) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo es obligatorio.'
      );
    }

    const loan = await loanService.getLoanDetail(id);

    if (
      authReq.user?.rol === 'INSTRUCTOR' &&
      loan.instructorId !== authReq.user.id
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para consultar este préstamo.'
      );
    }

    if (
      authReq.user?.rol === 'GUARDA' &&
      loan.guardaId !== authReq.user.id
    ) {
      throw new DomainError(
        'FORBIDDEN',
        'No tienes permiso para consultar este préstamo.'
      );
    }

    res.status(200).json({
      success: true,
      data: loan,
    });
  };

  // Aceptar y firmar un préstamo
  public static acceptLoanInventory = async (
    req: Request<{ id: string }>,
    res: Response
  ): Promise<void> => {
    const authReq = req as AuthenticatedRequest;
    const id = req.params.id.trim();

    if (!id) {
      throw new DomainError(
        'VALIDATION_ERROR',
        'El identificador del préstamo es obligatorio.'
      );
    }

    if (!authReq.user) {
      throw new DomainError(
        'UNAUTHORIZED',
        'Debes iniciar sesión para continuar.'
      );
    }

    const currentLoan = await loanService.getLoanDetail(id);

    if (currentLoan.instructorId !== authReq.user.id) {
      throw new DomainError(
        'FORBIDDEN',
        'Solo el instructor asignado puede aceptar este préstamo.'
      );
    }

    const loan = await loanService.acceptLoan(id, authReq.user.id);

    res.status(200).json({
      success: true,
      message: 'Préstamo aceptado y firmado correctamente.',
      data: loan,
    });
  };
}