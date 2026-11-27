import { ok, fail, handleError } from "@/lib/api-response";
import { paymentMethodService } from "@/services/payment-method-service";
import { CreatePaymentMethodSchema } from "@/lib/schemas";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const methods = await paymentMethodService.list();
    return ok(methods);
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
    const input = CreatePaymentMethodSchema.parse(body);
    const method = await paymentMethodService.create(input);
    return ok(method, { status: 201 });
  } catch (error) {
    if (error instanceof Error && error.message === "UNAUTHORIZED") {
      return fail("unauthorized", "Authentication required", 401);
    }
    return handleError(error);
  }
}
