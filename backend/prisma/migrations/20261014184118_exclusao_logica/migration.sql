-- AlterTable
ALTER TABLE "Categoria" ADD COLUMN     "ativa" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Mesa" ADD COLUMN     "ativa" BOOLEAN NOT NULL DEFAULT true;

-- AlterTable
ALTER TABLE "Produto" ADD COLUMN     "ativo" BOOLEAN NOT NULL DEFAULT true;
