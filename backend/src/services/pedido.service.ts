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
        itens: { include: { produto: { omit: { imagem: true } } } },
      },
    });
  }

  async listarCozinha() {
    return await prisma.pedido.findMany({
      where: {
        status: { in: ["PENDENTE", "EM_PREPARACAO", "PRONTO"] },
      },
      include: {
        itens: { include: { produto: { omit: { imagem: true } } } },
        comanda: {
          include: {
            mesa: true,
            abertaPor: { select: { id: true, nome: true } },
          },
        },
      },
      orderBy: { criadoEm: "asc" },
    });
  }

  async atualizarStatus(pedidoId: string, novoStatus: StatusPedido) {
    const pedido = await prisma.pedido.findUnique({ where: { id: pedidoId } });

    if (!pedido) {
      throw new Error("PEDIDO_NAO_ENCONTRADO");
    }

    const agora = new Date();

    return await prisma.pedido.update({
      where: { id: pedidoId },
      data: {
        status: novoStatus,
        // Registra o momento de cada etapa (preserva o primeiro registro)
        ...(novoStatus === "EM_PREPARACAO" && { iniciadoEm: pedido.iniciadoEm ?? agora }),
        ...(novoStatus === "PRONTO" && {
          iniciadoEm: pedido.iniciadoEm ?? agora,
          prontoEm: pedido.prontoEm ?? agora,
        }),
        ...(novoStatus === "ENTREGUE" && { entregueEm: pedido.entregueEm ?? agora }),
      },
    });
  }

  // Indicadores de desempenho da cozinha no dia corrente
  async estatisticasCozinha() {
    const inicioDia = new Date();
    inicioDia.setHours(0, 0, 0, 0);

    const [concluidos, pedidosHoje, canceladosHoje, maisPedidos] = await Promise.all([
      prisma.pedido.findMany({
        where: { prontoEm: { gte: inicioDia } },
        select: { criadoEm: true, iniciadoEm: true, prontoEm: true },
      }),
      prisma.pedido.count({
        where: { criadoEm: { gte: inicioDia }, status: { not: "CANCELADO" } },
      }),
      prisma.pedido.count({
        where: { criadoEm: { gte: inicioDia }, status: "CANCELADO" },
      }),
      prisma.itemPedido.groupBy({
        by: ["produtoId"],
        where: {
          pedido: { criadoEm: { gte: inicioDia }, status: { not: "CANCELADO" } },
        },
        _sum: { quantidade: true },
        orderBy: { _sum: { quantidade: "desc" } },
        take: 3,
      }),
    ]);

    const minutos = (inicio: Date, fim: Date) => (fim.getTime() - inicio.getTime()) / 60000;
    const media = (valores: number[]) =>
      valores.length ? Math.round(valores.reduce((a, b) => a + b, 0) / valores.length) : null;

    const produtos = await prisma.produto.findMany({
      where: { id: { in: maisPedidos.map((m) => m.produtoId) } },
      select: { id: true, nome: true },
    });
    const nomes = new Map(produtos.map((p) => [p.id, p.nome]));

    return {
      pedidosHoje,
      concluidosHoje: concluidos.length,
      canceladosHoje,
      // Tempo total percebido pelo cliente: do envio do pedido até ficar pronto
      tempoMedioPreparo: media(concluidos.map((p) => minutos(p.criadoEm, p.prontoEm!))),
      // Tempo que o pedido esperou na fila antes de começar a ser preparado
      tempoMedioFila: media(
        concluidos
          .filter((p) => p.iniciadoEm)
          .map((p) => minutos(p.criadoEm, p.iniciadoEm!)),
      ),
      maisPedidos: maisPedidos.map((m) => ({
        produtoId: m.produtoId,
        nome: nomes.get(m.produtoId) ?? "Produto",
        quantidade: m._sum.quantidade ?? 0,
      })),
    };
  }
}
