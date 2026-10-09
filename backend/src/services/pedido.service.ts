import { prisma } from "../lib/prisma.js";
import { StatusPedido } from "@prisma/client";
import { CriarPedidoInput } from "../validators/pedido.validator.js";

export class PedidoService {
  async criar(comandaId: string, dados: CriarPedidoInput) {
    const comanda = await prisma.comanda.findUnique({
      where: { id: comandaId },
    });

    if (!comanda || comanda.status !== "ABERTA") {
      throw new Error("COMANDA_INEXISTENTE_OU_FECHADA");
    }

    const idsProdutos = dados.itens.map((i) => i.produtoId);
    const produtos = await prisma.produto.findMany({
      where: { id: { in: idsProdutos } },
    });

    const mapaPrecos = new Map(produtos.map((p) => [p.id, p.preco]));

    return await prisma.pedido.create({
      data: {
        comandaId,
        observacao: dados.observacao,
        status: "PENDENTE",
        itens: {
          create: dados.itens.map((item) => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade,
            precoUnitario: mapaPrecos.get(item.produtoId) ?? 0,
            observacao: item.observacao,
          })),
        },
      },
      include: {
        itens: { include: { produto: true } },
      },
    });
  }

  async listarCozinha() {
    return await prisma.pedido.findMany({
      where: {
        status: { in: ["PENDENTE", "EM_PREPARACAO", "PRONTO"] },
      },
      include: {
        itens: { include: { produto: true } },
        comanda: { include: { mesa: true } },
      },
      orderBy: { criadoEm: "asc" },
    });
  }

  async atualizarStatus(pedidoId: string, novoStatus: StatusPedido) {
    const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId } });

    if (!pedido) {
      throw new Error("PEDIDO_NAO_ENCONTRADO");
    }

    return await prisma.pedido.update({
      where: { id: pedidoId },
      data: { status: novoStatus },
    });
  }
}
