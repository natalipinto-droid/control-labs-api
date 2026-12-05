import { PrismaClient } from '@prisma/client';
import { ICreateAmbientesDTO } from '../dtos/Ambientes.dto';
import {
  Ambiente,
  AmbienteFilters,
  AmbienteRepository
} from './ambientes.repository';

type PrismaRoom = Awaited<ReturnType<PrismaClient['room']['create']>>;

export class PrismaAmbienteRepository implements AmbienteRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateAmbientesDTO): Promise<Ambiente> {
    const room = await this.database.room.create({
      data: {
        ...input,
        estado: input.estado ?? 'OPERATIVO'
      }
    });

    return this.toDomain(room);
  }

  public async findAll(filters: AmbienteFilters = {}): Promise<Ambiente[]> {
    const rooms = await this.database.room.findMany({
      where: {
        ...(filters.bloque && {
          bloque: {
            equals: filters.bloque,
            mode: 'insensitive'
          }
        }),
        ...(filters.estado && {
          estado: filters.estado
        })
      },
      orderBy: {
        nombre: 'asc'
      }
    });

    return rooms.map((room: PrismaRoom) => this.toDomain(room));
  }

  public async findById(id: string): Promise<Ambiente | null> {
    const room = await this.database.room.findUnique({
      where: { id }
    });

    return room ? this.toDomain(room) : null;
  }

  public async update(
    id: string,
    input: Partial<ICreateAmbientesDTO>
  ): Promise<Ambiente | null> {
    const result = await this.database.room.updateMany({
      where: { id },
      data: input
    });

    if (result.count === 0) {
      return null;
    }

    return this.findById(id);
  }

  private toDomain(room: PrismaRoom): Ambiente {
    return {
      id: room.id,
      nombre: room.nombre,
      bloque: room.bloque,
      capacidadPcs: room.capacidadPcs,
      estado: room.estado
    } as Ambiente;
  }
}