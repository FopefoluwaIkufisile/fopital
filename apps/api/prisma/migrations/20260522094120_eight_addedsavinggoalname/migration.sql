/*
  Warnings:

  - Added the required column `savingGoalName` to the `SavingsGoal` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "SavingsGoal" ADD COLUMN     "savingGoalName" TEXT NOT NULL;
