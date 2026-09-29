export type StatusMesa = 'DISPONIVEL' | 'OCUPADA';

export interface MesaData {
  id: string;
  numero: number;
  status: StatusMesa;
  garcom?: string;
  total?: number;
}