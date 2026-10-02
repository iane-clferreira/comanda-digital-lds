import { FastifyRequest, FastifyReply } from "fastify";
import { MesaService } from "../services/mesa.service.js";
import { criarMesaSchema } from "../validators/mesa.validator.js";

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
}
