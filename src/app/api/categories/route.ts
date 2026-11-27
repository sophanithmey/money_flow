import { ok, fail, handleError } from "@/lib/api-response";
import { categoryService } from "@/services/category-service";
import { CreateCategorySchema } from "@/lib/schemas";
import { z } from "zod";

export const dynamic = "force-dynamic";

const QuerySchema = z.object({
  kind: z.enum(["expense", "income"]).optional(),
});

export async function GET(request: Request) {
  try {
    const url = new URL(request.url);
    const { kind } = QuerySchema.parse(Object.fromEntries(url.searchParams));
    const categories = await categoryService.list(kind);
    return ok(categories);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const input = CreateCategorySchema.parse(body);
    const category = await categoryService.create(input);
    return ok(category, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
