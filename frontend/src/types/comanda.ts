export type StatusItem = 'PREPARANDO' | 'ENTREGUE';

export interface ItemComanda {
  id: string;
  nome: string;
  quantidade: number;
  precoUnitario: number;
  status: StatusItem;
  observacao?: string;
}

export interface ComandaDetalhada {
  id: string;
  numeroMesa: number;
  garcom: string;
  tempoAtivo: string;
  itens: ItemComanda[];
}