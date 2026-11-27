import { ok, fail, handleError } from "@/lib/api-response";
import { paymentMethodService } from "@/services/payment-method-service";
import { UpdatePaymentMethodSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

type Params = { params: Promise<{ id: string }> };

export async function GET(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const method = await paymentMethodService.getById(id);
    return ok(method);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Payment method not found", 404);
    }
    return handleError(error);
  }
}

export async function PATCH(request: Request, { params }: Params) {
  try {
    const { id } = await params;
    const body = await request.json();
    const input = UpdatePaymentMethodSchema.parse(body);
    const method = await paymentMethodService.update(id, input);
    return ok(method);
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Payment method not found", 404);
    }
    return handleError(error);
  }
}

export async function DELETE(_request: Request, { params }: Params) {
  try {
    const { id } = await params;
    await paymentMethodService.delete(id);
    return ok({ deleted: true });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    if (error instanceof Error && error.message === "NOT_FOUND") {
      return fail("not_found", "Payment method not found", 404);
    }
    return handleError(error);
  }
}
