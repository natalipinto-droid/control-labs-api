import { PrismaClient } from '@prisma/client';
import { ICreateEquiposDTO } from '../dtos/equipos.dto';
import {
  Equipo,
  EquipoFilters,
  EquipoRepository
} from './equipos.repository';

type PrismaEquipment = Awaited<
  ReturnType<PrismaClient['equipment']['create']>
>;

export class PrismaEquipoRepository implements EquipoRepository {
  constructor(private readonly database: PrismaClient) {}

  public async create(input: ICreateEquiposDTO): Promise<Equipo> {
    const equipment = await this.database.equipment.create({
      data: { ...input }
    });

    return this.toDomain(equipment);
  }

  public async findAll(filters: EquipoFilters = {}): Promise<Equipo[]> {
    const equipments = await this.database.equipment.findMany({
      where: {
        ...(filters.roomId && { roomId: filters.roomId }),
        ...(filters.tipo && { tipo: filters.tipo }),
        ...(filters.estado && { estado: filters.estado })
      },
      orderBy: {
        codigoActivo: 'asc'
      }
    });

    return equipments.map((equipment: PrismaEquipment) =>
      this.toDomain(equipment)
    );
  }

  public async findById(id: string): Promise<Equipo | null> {
    const equipment = await this.database.equipment.findUnique({
      where: { id }
    });

    return equipment ? this.toDomain(equipment) : null;
  }

  public async update(
    id: string,
    input: Partial<ICreateEquiposDTO>
  ): Promise<Equipo | null> {
    const result = await this.database.equipment.updateMany({
      where: { id },
      data: input
    });

    if (result.count === 0) {
      return null;
    }

    return this.findById(id);
  }

  private toDomain(equipment: PrismaEquipment): Equipo {
    return { ...equipment } as Equipo;
  }
}