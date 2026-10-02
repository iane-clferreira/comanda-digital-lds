import { FastifyInstance } from "fastify";
import { ComandaController } from "../controllers/comanda.controller.js";
import { autenticar } from "../middlewares/auth.js";

const comandaController = new ComandaController();

export async function comandaRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);

  app.post("/mesas/:mesaId/comanda", comandaController.abrir);
  app.get("/comandas/:id", comandaController.buscarPorId);
  app.patch("/comandas/:id/fechar", comandaController.fechar); //falta veificar se o perfil cozinha pode fechar a comanda, ou garçom
}
