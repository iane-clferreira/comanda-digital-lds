import Fastify from "fastify";
import cors from "@fastify/cors";
import jwt from "@fastify/jwt";
import { ZodError } from "zod";

import { authRoutes } from "./routes/auth.routes.js";
import { mesaRoutes } from "./routes/mesa.routes.js";
import { produtoRoutes } from "./routes/produto.routes.js";
import { comandaRoutes } from "./routes/comanda.routes.js";
import { pedidoRoutes } from "./routes/pedido.routes.js";
import { categoriaRoutes } from "./routes/categoria.routes.js";
import { usuarioRoutes } from "./routes/usuario.routes.js";

const app = Fastify({
  logger: true,
  bodyLimit: 2 * 1024 * 1024,
});

// Tratamento global de erros de validação
app.setErrorHandler((error, request, reply) => {
  if (error instanceof ZodError) {
    return reply.status(400).send({
      erro: "Falha de validação nos dados enviados.",
      detalhes: error.flatten().fieldErrors,
    });
  }

  app.log.error(error);
  return reply.status(500).send({ erro: "Erro interno no servidor." });
});

app.register(cors, {
  origin: true,
  methods: ["GET", "POST", "PUT", "PATCH", "DELETE"],
});

// Validação do JWT
const jwtSecret = process.env.JWT_SECRET;

if (!jwtSecret) {
  throw new Error("FATAL: A variável de ambiente JWT_SECRET não foi definida.");
}

app.register(jwt, {
  secret: jwtSecret,
});

app.register(authRoutes);
app.register(mesaRoutes);
app.register(produtoRoutes);
app.register(comandaRoutes);
app.register(pedidoRoutes);
app.register(categoriaRoutes);
app.register(usuarioRoutes);

const port = Number(process.env.PORT) || 3333;

try {
  app.listen({ port, host: "0.0.0.0" });
  console.log(
    `\nServidor Comanda Digital operacional em: http://localhost:${port}`,
  );
} catch (err) {
  app.log.error(err);
  process.exit(1);
}
