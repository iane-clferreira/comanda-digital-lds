// Aplica as imagens de prisma/imagens-produtos aos produtos já cadastrados,
// casando pelo nome. Só preenche produtos sem imagem; use --forcar para substituir.
import { PrismaClient } from "@prisma/client";
import { IMAGENS_PRODUTOS, imagemDoProduto } from "./imagens-produtos/imagens.js";

const prisma = new PrismaClient();
const forcar = process.argv.includes("--forcar");

async function main() {
  for (const nome of Object.keys(IMAGENS_PRODUTOS)) {
    const { count } = await prisma.produto.updateMany({
      where: { nome, ...(forcar ? {} : { imagem: null }) },
      data: { imagem: imagemDoProduto(nome) },
    });
    console.log(`${count > 0 ? "✔" : "–"} ${nome}${count > 0 ? "" : " (não encontrado ou já tem imagem)"}`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
