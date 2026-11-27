import { Chip } from "@/components/ui/chip";
import type { PaymentMethod } from "@/types/transaction";

type Props = {
  value: string | null;
  onChange: (id: string) => void;
  paymentMethods: PaymentMethod[];
};

export function PaymentChips({ value, onChange, paymentMethods }: Props) {
  return (
    <div
      role="group"
      aria-label="Payment method"
      className="no-scrollbar -mx-1 flex gap-2 overflow-x-auto px-1 py-1"
    >
      {paymentMethods.map((m) => (
        <Chip key={m.id} selected={value === m.id} onClick={() => onChange(m.id)}>
          {m.name}
        </Chip>
      ))}
    </div>
  );
}
