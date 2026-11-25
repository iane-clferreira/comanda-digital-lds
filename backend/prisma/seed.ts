import { PrismaClient, FuncaoUsuario } from "@prisma/client";
import bcrypt from "bcryptjs";
import { imagemDoProduto } from "./imagens-produtos/imagens.js";

const prisma = new PrismaClient();

async function main() {
  await prisma.itemPedido.deleteMany();
  await prisma.pedido.deleteMany();
  await prisma.comanda.deleteMany();
  await prisma.produto.deleteMany();
  await prisma.categoria.deleteMany();
  await prisma.mesa.deleteMany();
  await prisma.usuario.deleteMany();

  const senhaPadrao = await bcrypt.hash("123456", 8);

  await prisma.usuario.createMany({
    data: [
      { nome: "Administrador", email: "admin@comanda.com", senhaHash: senhaPadrao, funcao: FuncaoUsuario.ADMIN },
      { nome: "Carlos Atendente", email: "garcom@comanda.com", senhaHash: senhaPadrao, funcao: FuncaoUsuario.ATENDENTE },
      { nome: "Chef Cozinha", email: "cozinha@comanda.com", senhaHash: senhaPadrao, funcao: FuncaoUsuario.COZINHA },
    ],
  });

  await prisma.mesa.createMany({
    data: [{ numero: 1 }, { numero: 2 }, { numero: 3 }, { numero: 4 }, { numero: 5 }],
  });

  const lanches = await prisma.categoria.create({ data: { nome: "Hambúrgueres" } });
  const bebidas = await prisma.categoria.create({ data: { nome: "Bebidas" } });

  await prisma.produto.createMany({
    data: [
      { nome: "Cheeseburger Clássico", descricao: "Pão, carne 160g, cheddar", preco: 28.50, categoriaId: lanches.id },
      { nome: "Smash Burger Duplo", descricao: "Dois smash de 90g e molho especial", preco: 34.00, categoriaId: lanches.id },
      { nome: "Refrigerante Lata", descricao: "Coca-cola ou Guaraná 350ml", preco: 7.00, categoriaId: bebidas.id },
      { nome: "Suco de Laranja 500ml", descricao: "Natural da fruta", preco: 10.00, categoriaId: bebidas.id },
    ].map((produto) => ({ ...produto, imagem: imagemDoProduto(produto.nome) })),
  });

  console.log("Banco semeado com sucesso!");
}

main()
  .catch(async (e) => {
    console.error(e);
    await prisma.$disconnect();
    throw e;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });