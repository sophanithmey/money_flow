import { ok, fail, handleError } from "@/lib/api-response";
import { categoryService } from "@/services/category-service";
import { UpdateCategorySchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const category = await categoryService.getById(id);
    return ok(category);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Category not found", 404);
    }
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = UpdateCategorySchema.parse(body);
    const category = await categoryService.update(id, input);
    return ok(category);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Category not found", 404);
    }
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await categoryService.delete(id);
    return ok({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Category not found", 404);
    }
    return handleError(error);
  }
}
