import { z } from "zod";

export const listarProdutosQuerySchema = z.object({
  busca: z.string().optional(),
  categoriaId: z.string().uuid("Identificador de categoria inválido.").optional(),
});

export const criarProdutoSchema = z.object({
  nome: z.string().min(1, "O nome do produto é obrigatório."),
  descricao: z.string().optional(),
  preco: z.number().positive("O preço deve ser superior a zero."),
  categoriaId: z.string().uuid("Identificador de categoria inválido."),
});

export type ListarProdutosQuery = z.infer<typeof listarProdutosQuerySchema>;
export type CriarProdutoInput = z.infer<typeof criarProdutoSchema>;