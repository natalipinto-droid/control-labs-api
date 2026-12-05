import { EstadoAmbiente, ICreateAmbientesDTO } from '../dtos/Ambientes.dto';

export interface Ambiente {
  id: string;
  nombre: string;
  bloque: string;
  capacidadPcs: number;
  estado: EstadoAmbiente;
}

export interface AmbienteFilters {
  bloque?: string;
  estado?: EstadoAmbiente;
}

export interface AmbienteRepository {
  create(input: ICreateAmbientesDTO): Promise<Ambiente>;
  findAll(filters?: AmbienteFilters): Promise<Ambiente[]>;
  findById(id: string): Promise<Ambiente | null>;
  update(
    id: string,
    input: Partial<ICreateAmbientesDTO>
  ): Promise<Ambiente | null>;
}