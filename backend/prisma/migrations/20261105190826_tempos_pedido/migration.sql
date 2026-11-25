-- AlterTable
ALTER TABLE "Pedido" ADD COLUMN     "entregueEm" TIMESTAMP(3),
ADD COLUMN     "iniciadoEm" TIMESTAMP(3),
ADD COLUMN     "prontoEm" TIMESTAMP(3);

-- CreateIndex
CREATE INDEX "Pedido_prontoEm_idx" ON "Pedido"("prontoEm");

