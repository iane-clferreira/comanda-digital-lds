import axios from "axios";
import type { Pedido } from "../types/comanda";

const moeda = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "BRL",
});

export function formatarMoeda(valor: number | string) {
  return moeda.format(Number(valor));
}

export function formatarMesa(numero: number) {
  return `Mesa ${String(numero).padStart(2, "0")}`;
}

export function formatarHora(data: string) {
  return new Date(data).toLocaleTimeString("pt-BR", {
    hour: "2-digit",
    minute: "2-digit",
  });
}

export function formatarData(data: string) {
  return new Date(data).toLocaleDateString("pt-BR");
}

export function minutosDesde(data: string, agora = Date.now()) {
  return Math.max(0, Math.floor((agora - new Date(data).getTime()) / 60000));
}

export function formatarDuracao(minutos: number) {
  if (minutos < 60) return `${minutos} min`;
  const horas = Math.floor(minutos / 60);
  const resto = minutos % 60;
  return resto ? `${horas}h ${String(resto).padStart(2, "0")}m` : `${horas}h`;
}

export function iniciais(nome: string) {
  return nome
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((parte) => parte[0].toUpperCase())
    .join("");
}

// Pedidos cancelados não entram na conta
export function totalPedidos(pedidos: Pedido[] = []) {
  return pedidos
    .filter((p) => p.status !== "CANCELADO")
    .reduce(
      (total, pedido) =>
        total +
        pedido.itens.reduce(
          (soma, item) => soma + item.quantidade * Number(item.precoUnitario),
          0,
        ),
      0,
    );
}

export function mensagemErro(err: unknown, padrao = "Ocorreu um erro inesperado.") {
  if (axios.isAxiosError(err)) {
    const erro = err.response?.data?.erro;
    const detalhes = err.response?.data?.detalhes as
      | Record<string, string[]>
      | undefined;
    const primeiroDetalhe = detalhes && Object.values(detalhes)[0]?.[0];
    if (primeiroDetalhe) return primeiroDetalhe;
    if (typeof erro === "string") return erro;
    if (!err.response) return "Não foi possível conectar ao servidor.";
  }
  return padrao;
}
