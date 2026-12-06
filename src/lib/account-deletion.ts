import { Prisma } from "@prisma/client";

/**
 * Deletes a user and all user-owned records in strict FK order inside an
 * existing Prisma transaction. Callers deleting a provider account must delete
 * the Provider record (and its child records) first, because Provider.userId
 * references User.id with ON DELETE RESTRICT.
 */
export async function deleteUserRecordsInTx(
  tx: Prisma.TransactionClient,
  userId: string
): Promise<void> {
  await tx.reviewReport.deleteMany({ where: { reporterId: userId } });
  await tx.review.deleteMany({ where: { userId } });
  await tx.favorite.deleteMany({ where: { userId } });
  await tx.lead.deleteMany({ where: { userId } });
  await tx.verification.deleteMany({
    where: { identifier: `phone-otp:${userId}` },
  });
  await tx.session.deleteMany({ where: { userId } });
  await tx.account.deleteMany({ where: { userId } });
  await tx.user.delete({ where: { id: userId } });
}
