"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

import { ConfirmDialog } from "@/components/admin/ConfirmDialog";
import { Button, type ButtonSize } from "@/components/ui/Button";
import { setPromoActiveAction } from "@/features/admin/actions";
import { useI18n } from "@/i18n/locale-context";

export interface PromoStatusActionProps {
  promoId: string;
  code: string;
  isActive: boolean;
  size?: ButtonSize;
  className?: string;
}

/** Activate or deactivate a promo, with a confirmation dialog. */
export function PromoStatusAction({
  promoId,
  code,
  isActive,
  size = "sm",
  className,
}: PromoStatusActionProps) {
  const router = useRouter();
  const { t } = useI18n();
  const [isOpen, setIsOpen] = useState(false);
  const [isPending, setIsPending] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const copy = t.admin.actions;

  async function handleConfirm() {
    setIsPending(true);
    setError(null);

    try {
      const result = await setPromoActiveAction(promoId, !isActive);

      if (result.status === "error") {
        setError(result.message);
      } else {
        router.refresh();
      }
    } catch {
      setError(copy.changeFailed);
    } finally {
      setIsPending(false);
      setIsOpen(false);
    }
  }

  return (
    <div className={className}>
      <Button
        variant="secondary"
        size={size}
        onClick={() => {
          setError(null);
          setIsOpen(true);
        }}
      >
        {isActive ? t.common.deactivate : t.common.activate}
      </Button>

      {error ? (
        <p role="alert" className="mt-1.5 max-w-[14rem] text-xs text-danger">
          {error}
        </p>
      ) : null}

      <ConfirmDialog
        open={isOpen}
        title={
          isActive
            ? copy.deactivateTitle(code)
            : copy.activateTitle(code)
        }
        description={isActive ? copy.deactivateBody : copy.activateBody}
        confirmLabel={isActive ? t.common.deactivate : t.common.activate}
        tone={isActive ? "danger" : "primary"}
        pending={isPending}
        onConfirm={handleConfirm}
        onClose={() => setIsOpen(false)}
      />
    </div>
  );
}
