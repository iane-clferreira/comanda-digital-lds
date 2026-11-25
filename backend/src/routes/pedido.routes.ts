import { FastifyInstance } from "fastify";
import { PedidoController} from "../controllers/pedido.controller.js";
import { autenticar, autorizar } from "../middlewares/auth.js";

const pedidoController = new PedidoController();

export async function pedidoRoutes(app: FastifyInstance) {
  app.addHook("onRequest", autenticar);

  app.post("/comandas/:comandaId/pedidos", pedidoController.criar);
  app.get("/cozinha/pedidos", { preHandler: [autorizar(["COZINHA", "ADMIN"])] }, pedidoController.listarCozinha);
  app.get("/cozinha/estatisticas", { preHandler: [autorizar(["COZINHA", "ADMIN"])] }, pedidoController.estatisticasCozinha);
  app.patch("/pedidos/:id/status", pedidoController.atualizarStatus);
}