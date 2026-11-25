import { FastifyRequest, FastifyReply } from "fastify";
import { PedidoService } from "../services/pedido.service.js";
import {
  comandaPedidoParamSchema,
  pedidoParamSchema,
  criarPedidoSchema,
  atualizarStatusPedidoSchema,
} from "../validators/pedido.validator.js";

const pedidoService = new PedidoService();

export class PedidoController {
  async criar(request: FastifyRequest, reply: FastifyReply) {
    const { comandaId } = comandaPedidoParamSchema.parse(request.params);
    const dados = criarPedidoSchema.parse(request.body);

    try {
      const pedido = await pedidoService.criar(comandaId, dados);
      return reply.status(201).send(pedido);
    } catch (err: any) {
      if (err.message === "COMANDA_INEXISTENTE_OU_FECHADA") {
        return reply
          .status(400)
          .send({ erro: "Comanda inexistente ou encerrada." });
      }
      throw err;
    }
  }
  async listarCozinha(request: FastifyRequest, reply: FastifyReply) {
    const pedidos = await pedidoService.listarCozinha();
    return reply.send(pedidos);
  }

  async estatisticasCozinha(request: FastifyRequest, reply: FastifyReply) {
    const estatisticas = await pedidoService.estatisticasCozinha();
    return reply.send(estatisticas);
  }

  async atualizarStatus(request: FastifyRequest, reply: FastifyReply) {
    const { id } = pedidoParamSchema.parse(request.params);
    const { status } = atualizarStatusPedidoSchema.parse(request.body);

    try {
      const pedidoAtualizado = await pedidoService.atualizarStatus(id, status);
      return reply.send(pedidoAtualizado);
    } catch (err: any) {
      if (err.message === "PEDIDO_NAO_ENCONTRADO") {
        return reply.status(404).send({ erro: "Pedido não localizado." });
      }
      throw err;
    }
  }
}
