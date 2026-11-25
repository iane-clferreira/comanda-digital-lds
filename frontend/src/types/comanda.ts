import type { Produto } from "./cardapio";

export type StatusPedido =
  | "PENDENTE"
  | "EM_PREPARACAO"
  | "PRONTO"
  | "ENTREGUE"
  | "CANCELADO";

export type StatusComanda = "ABERTA" | "FECHADA";

export interface ItemPedido {
  id: string;
  quantidade: number;
  precoUnitario: number | string;
  observacao?: string | null;
  produtoId: string;
  produto?: Produto;
}

export interface Pedido {
  id: string;
  status: StatusPedido;
  observacao?: string | null;
  criadoEm: string;
  iniciadoEm?: string | null;
  prontoEm?: string | null;
  entregueEm?: string | null;
  itens: ItemPedido[];
}

export interface Comanda {
  id: string;
  status: StatusComanda;
  abertaEm: string;
  fechadaEm?: string | null;
  mesaId: string;
  mesa?: { id: string; numero: number };
  abertaPor?: { id?: string; nome: string };
  pedidos?: Pedido[];
}

export interface PedidoCozinha extends Pedido {
  comanda: Comanda & { mesa: { id: string; numero: number } };
}

export interface EstatisticasCozinha {
  pedidosHoje: number;
  concluidosHoje: number;
  canceladosHoje: number;
  // Minutos; null quando ainda não há pedidos concluídos no dia
  tempoMedioPreparo: number | null;
  tempoMedioFila: number | null;
  maisPedidos: Array<{ produtoId: string; nome: string; quantidade: number }>;
}

export interface ItemPedidoInput {
  produtoId: string;
  quantidade: number;
  observacao?: string;
}

export const ROTULO_STATUS_PEDIDO: Record<StatusPedido, string> = {
  PENDENTE: "Na fila",
  EM_PREPARACAO: "Preparando",
  PRONTO: "Pronto",
  ENTREGUE: "Entregue",
  CANCELADO: "Cancelado",
};

export const CLASSE_STATUS_PEDIDO: Record<StatusPedido, string> = {
  PENDENTE: "badge-neutral",
  EM_PREPARACAO: "badge-warning",
  PRONTO: "badge-info",
  ENTREGUE: "badge-success",
  CANCELADO: "badge-danger",
};
