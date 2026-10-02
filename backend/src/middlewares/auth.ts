import { FastifyRequest, FastifyReply } from "fastify";
import { FuncaoUsuario } from "@prisma/client";

export async function autenticar(request: FastifyRequest, reply: FastifyReply) {
  try {
    await request.jwtVerify();
  } catch {
    return reply.status(401).send({ erro: "Token inválido ou não fornecido." });
  }
}

export function autorizar(funcoesPermitidas: FuncaoUsuario[]) {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    const user = request.user as { sub: string; funcao: FuncaoUsuario };
    if (!funcoesPermitidas.includes(user.funcao)) {
      return reply
        .status(403)
        .send({ erro: "Acesso não autorizado para o perfil do utilizador." });
    }
  };
}
