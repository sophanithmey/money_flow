import { ok, fail, handleError } from "@/lib/api-response";
import { UpdateSubscriptionSchema } from "@/lib/schemas/subscription";
import { subscriptionService } from "@/services/subscription-service";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = UpdateSubscriptionSchema.parse(body);
    const updated = await subscriptionService.update(id, input);
    return ok(updated);
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return fail("unauthorized", "Authentication required", 401);
      }
      if (error.message === "NOT_FOUND") {
        return fail("not_found", "Subscription not found", 404);
      }
    }
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await subscriptionService.remove(id);
    return ok({ deleted: true });
  } catch (error) {
    if (error instanceof Error) {
      if (error.message === "UNAUTHORIZED") {
        return fail("unauthorized", "Authentication required", 401);
      }
      if (error.message === "NOT_FOUND") {
        return fail("not_found", "Subscription not found", 404);
      }
    }
    return handleError(error);
  }
}
