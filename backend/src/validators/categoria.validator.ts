import { z } from "zod";

export const criarCategoriaSchema = z.object({
  nome: z.string().trim().min(1, "O nome da categoria é obrigatório."),
});

export type CriarCategoriaInput = z.infer<typeof criarCategoriaSchema>;
