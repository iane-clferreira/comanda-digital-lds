import { z } from "zod";

export const registroUsuarioSchema = z.object({
  nome: z.string().min(2, "O nome deve ter no mínimo 2 caracteres."),
  email: z.string().email("Endereço de e-mail inválido."),
  senha: z.string().min(6, "A palavra-passe deve conter pelo menos 6 caracteres."),
  funcao: z.enum(["ADMIN", "ATENDENTE", "COZINHA"]),
});

export const loginUsuarioSchema = z.object({
  email: z.string().email("Endereço de e-mail inválido."),
  senha: z.string().min(1, "A palavra-passe é obrigatória."),
});

export type RegistroUsuarioInput = z.infer<typeof registroUsuarioSchema>;
export type LoginUsuarioInput = z.infer<typeof loginUsuarioSchema>;