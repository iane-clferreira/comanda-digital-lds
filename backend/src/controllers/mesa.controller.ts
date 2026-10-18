import { FastifyRequest, FastifyReply } from "fastify";
import { MesaService } from "../services/mesa.service.js";
import { criarMesaSchema, mesaIdParamSchema } from "../validators/mesa.validator.js";

const mesaService = new MesaService();

export class MesaController {
  async listar(request: FastifyRequest, reply: FastifyReply) {
    const mesas = await mesaService.listarTodas();
    return reply.send(mesas);
  }

  async criar(request: FastifyRequest, reply: FastifyReply) {
    const { numero } = criarMesaSchema.parse(request.body);

    try {
      const mesa = await mesaService.criar(numero);
      return reply.status(201).send(mesa);
    } catch (err: any) {
      if (err.message === "MESA_JA_EXISTE") {
        return reply
          .status(409)
          .send({ erro: "Já existe uma mesa criada com esta numeração." });
      }
      throw err;
    }
  }

  async excluir(request: FastifyRequest, reply: FastifyReply) {
    const { id } = mesaIdParamSchema.parse(request.params);

    try {
      await mesaService.excluir(id);
      return reply.status(204).send();
    } catch (err: any) {
      if (err.message === "MESA_NAO_ENCONTRADA") {
        return reply.status(404).send({ erro: "Mesa não encontrada." });
      }
      if (err.message === "MESA_OCUPADA") {
        return reply
          .status(409)
          .send({ erro: "Não é possível excluir uma mesa ocupada. Encerre a conta primeiro." });
      }
      throw err;
    }
  }
}
