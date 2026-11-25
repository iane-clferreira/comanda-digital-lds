import { z } from "zod";

export const listarProdutosQuerySchema = z.object({
  busca: z.string().optional(),
  categoriaId: z.string().uuid("Identificador de categoria inválido.").optional(),
  // Quando "true", inclui também os produtos indisponíveis (uso do administrador)
  todos: z.enum(["true", "false"]).optional(),
});

export const produtoParamSchema = z.object({
  id: z.string().uuid("Identificador de produto inválido."),
});

// Aceita data URL de imagem (upload) ou endereço http(s)
const imagemSchema = z
  .string()
  .max(1_500_000, "A imagem é grande demais. Use uma imagem menor.")
  .refine(
    (valor) => valor.startsWith("data:image/") || /^https?:\/\//.test(valor),
    "Formato de imagem inválido.",
  );

export const criarProdutoSchema = z.object({
  nome: z.string().min(1, "O nome do produto é obrigatório."),
  descricao: z.string().optional(),
  imagem: imagemSchema.nullable().optional(),
  preco: z.number().positive("O preço deve ser superior a zero."),
  categoriaId: z.string().uuid("Identificador de categoria inválido."),
});

export const atualizarProdutoSchema = criarProdutoSchema
  .extend({
    descricao: z.string().nullable().optional(),
    disponivel: z.boolean(),
  })
  .partial();

export type ListarProdutosQuery = z.infer<typeof listarProdutosQuerySchema>;
export type CriarProdutoInput = z.infer<typeof criarProdutoSchema>;
export type AtualizarProdutoInput = z.infer<typeof atualizarProdutoSchema>;
