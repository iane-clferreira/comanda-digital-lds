import { z } from "zod";

export const comandaPedidoParamSchema = z.object({
  comandaId: z.string().uuid("Identificador de comanda inválido."),
});

export const pedidoParamSchema = z.object({
  id: z.string().uuid("Identificador de pedido inválido."),
});

export const criarPedidoSchema = z.object({
  observacao: z.string().optional(),
  itens: z.array(
    z.object({
      produtoId: z.string().uuid("Identificador de produto inválido."),
      quantidade: z.number().int().positive("A quantidade deve ser superior a zero."),
      observacao: z.string().optional(),
    })
  ).min(1, "O pedido tem de incluir pelo menos um produto."),
});

export const atualizarStatusPedidoSchema = z.object({
  status: z.enum(["PENDENTE", "EM_PREPARACAO", "PRONTO", "ENTREGUE", "CANCELADO"]),
});

export type CriarPedidoInput = z.infer<typeof criarPedidoSchema>;
export type AtualizarStatusPedidoInput = z.infer<typeof atualizarStatusPedidoSchema>;