import { z } from "zod";

export const criarMesaSchema = z.object({
  numero: z.number().int().positive("O número da mesa deve ser um inteiro positivo."),
});

export type CriarMesaInput = z.infer<typeof criarMesaSchema>;