import type { Comanda } from "./comanda";

export type StatusMesa = "DISPONIVEL" | "OCUPADA";

export interface Mesa {
  id: string;
  numero: number;
  status: StatusMesa;
  // O backend retorna apenas a comanda ABERTA (no máximo uma)
  comandas?: Comanda[];
}
