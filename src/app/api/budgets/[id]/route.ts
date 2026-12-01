import { ok, fail, handleError } from "@/lib/api-response";
import { UpdateBudgetSchema } from "@/lib/schemas/budget";
import { budgetService } from "@/services/budget-service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

function handleBudgetError(error: unknown) {
  if (error instanceof Error) {
    if (error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error.message === "NOT_FOUND") {
      return fail("not_found", "Budget not found", 404);
    }
    if (error.message === "CATEGORY_NOT_FOUND") {
      return fail("invalid_category", "Expense category not found", 400);
    }
  }
  if (
    typeof error === "object" &&
    error !== null &&
    "code" in error &&
    error.code === "23505"
  ) {
    return fail("conflict", "A budget already exists for this month and category", 409);
  }
  return handleError(error);
}

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    return ok(await budgetService.getById(id));
  } catch (error) {
    return handleBudgetError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const input = UpdateBudgetSchema.parse(await request.json());
    return ok(await budgetService.update(id, input));
  } catch (error) {
    return handleBudgetError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await budgetService.remove(id);
    return ok({ deleted: true });
  } catch (error) {
    return handleBudgetError(error);
  }
}
