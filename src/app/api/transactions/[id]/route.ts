import { ok, fail, handleError } from "@/lib/api-response";
import { transactionService } from "@/services/transaction-service";
import { UpdateTransactionSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const transaction = await transactionService.getById(id);
    return ok(transaction);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Transaction not found", 404);
    }
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = UpdateTransactionSchema.parse(body);
    const transaction = await transactionService.update(id, input);
    return ok(transaction);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Transaction not found", 404);
    }
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await transactionService.delete(id);
    return ok({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Transaction not found", 404);
    }
    return handleError(error);
  }
}
