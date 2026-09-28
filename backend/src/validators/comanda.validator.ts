import { z } from "zod";

export const mesaParamSchema = z.object({
  mesaId: z.string().uuid("Identificador de mesa inválido."),
});

export const comandaParamSchema = z.object({
  id: z.string().uuid("Identificador de comanda inválido."),
});

export type MesaParamInput = z.infer<typeof mesaParamSchema>;
export type ComandaParamInput = z.infer<typeof comandaParamSchema>;