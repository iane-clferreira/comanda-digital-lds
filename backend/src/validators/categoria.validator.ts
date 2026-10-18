import { z } from "zod";

export const criarCategoriaSchema = z.object({
  nome: z.string().trim().min(1, "O nome da categoria é obrigatório."),
});

export const categoriaParamSchema = z.object({
  id: z.string().uuid("Identificador de categoria inválido."),
});

export type CriarCategoriaInput = z.infer<typeof criarCategoriaSchema>;
