import { FastifyRequest, FastifyReply } from "fastify";
import { ComandaService } from "../services/comanda.service.js";
import {
  mesaParamSchema,
  comandaParamSchema,
} from "../validators/comanda.validator.js";

const comandaService = new ComandaService();

export class ComandaController {
  async abrir(request: FastifyRequest, reply: FastifyReply) {
    const { mesaId } = mesaParamSchema.parse(request.params);
    const usuarioId = (request.user as { sub: string }).sub;

    try {
      const comanda = await comandaService.abrir(mesaId, usuarioId);
      return reply.status(201).send(comanda);
    } catch (err: any) {
      if (err.message === "MESA_JA_OCUPADA") {
        return reply
          .status(400)
          .send({ erro: "Esta mesa já possui uma comanda em aberto." });
      }
      throw err;
    }
  }

  async buscarPorId(request: FastifyRequest, reply: FastifyReply) {
    const { id } = comandaParamSchema.parse(request.params);

    try {
      const comanda = await comandaService.buscarPorId(id);
      return reply.send(comanda);
    } catch (err: any) {
      if (err.message === "COMANDA_NAO_ENCONTRADA") {
        return reply.status(404).send({ erro: "Comanda não encontrada." });
      }
      throw err;
    }
  }

  async fechar(request: FastifyRequest, reply: FastifyReply) {
    const { id } = comandaParamSchema.parse(request.params);

    try {
      const resultado = await comandaService.fechar(id);
      return reply.send(resultado);
    } catch (err: any) {
      if (err.message === "COMANDA_INVALIDA_OU_ENCERRADA") {
        return reply
          .status(400)
          .send({ erro: "Comanda inexistente ou já finalizada." });
      }
      throw err;
    }
  }
}
