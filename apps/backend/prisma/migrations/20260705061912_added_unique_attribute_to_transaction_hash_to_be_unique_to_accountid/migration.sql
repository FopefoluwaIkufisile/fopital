/*
  Warnings:

  - A unique constraint covering the columns `[accountId,transactionHash]` on the table `Transaction` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "Transaction_transactionHash_key";

-- CreateIndex
CREATE UNIQUE INDEX "Transaction_accountId_transactionHash_key" ON "Transaction"("accountId", "transactionHash");
