import { FastifyInstance } from "fastify";
import { MesaController } from "../controllers/mesa.controller.js";
import { autenticar } from "../middlewares/auth.js";

const mesaController = new MesaController();

export async function mesaRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);

  app.get("/mesas", mesaController.listar);
  app.post("/mesas", mesaController.criar);
}
