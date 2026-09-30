export type StatusMesa = 'DISPONIVEL' | 'OCUPADA';

export interface MesaData {
  id: string; // UUID do backend
  numero: number;
  status: StatusMesa;
  garcom?: string;
  clienteNome?: string;
  total?: number;
  comandaId?: string; // ID da comanda aberta no momento
}