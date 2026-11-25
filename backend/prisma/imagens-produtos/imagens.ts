import { readFileSync } from "node:fs";
import { join } from "node:path";

const pasta = __dirname;

// Nome do produto -> arquivo de imagem desta pasta (créditos em CREDITOS.md)
export const IMAGENS_PRODUTOS: Record<string, string> = JSON.parse(
  readFileSync(join(pasta, "imagens.json"), "utf-8"),
);

// Lê a imagem do produto como data URL, no mesmo formato salvo pelo painel do admin
export function imagemDoProduto(nome: string): string | undefined {
  const arquivo = IMAGENS_PRODUTOS[nome];
  if (!arquivo) return undefined;
  const base64 = readFileSync(join(pasta, arquivo)).toString("base64");
  return `data:image/jpeg;base64,${base64}`;
}
