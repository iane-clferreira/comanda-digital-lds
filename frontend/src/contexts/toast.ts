import { createContext, useContext } from "react";

export type TipoToast = "sucesso" | "erro" | "info";

export interface ToastContextValue {
  mostrar: (mensagem: string, tipo?: TipoToast) => void;
}

export const ToastContext = createContext<ToastContextValue | null>(null);

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error("useToast deve ser usado dentro de <ToastProvider>");
  return ctx;
}
