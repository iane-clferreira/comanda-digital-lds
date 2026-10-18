import { FastifyInstance } from "fastify";
import { MesaController } from "../controllers/mesa.controller.js";
import { autenticar, autorizar } from "../middlewares/auth.js";

const mesaController = new MesaController();

export async function mesaRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);

  app.get("/mesas", mesaController.listar);
  app.post("/mesas", { preHandler: [autorizar(["ADMIN"])] }, mesaController.criar);
  app.delete("/mesas/:id", { preHandler: [autorizar(["ADMIN"])] }, mesaController.excluir);
}
