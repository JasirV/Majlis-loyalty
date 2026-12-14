import type { Metadata } from "next";
import { CheckoutHeader } from "@/components/checkout/CheckoutHeader";
import { OrderItems } from "@/components/checkout/OrderItems";
import { OrderSummary } from "@/components/checkout/OrderSummary";
import { CartProvider } from "@/features/cart/cart-context";
import { getServerI18n } from "@/i18n/server";

export function generateMetadata(): Metadata {
  const { t } = getServerI18n();

  return {
    title: t.checkout.title,
    description: t.checkout.description,
  };
}

export default function CheckoutPage() {
  const { t } = getServerI18n();

  return (
    <div className="min-h-screen bg-background">
      <CheckoutHeader />

      <main className="mx-auto w-full max-w-content px-5 pb-20 pt-10 sm:px-8 sm:pt-14">
        <div className="max-w-2xl text-start">
          <p className="text-[0.65rem] uppercase tracking-[0.3em] text-gold-strong">
            {t.checkout.eyebrow}
          </p>
          <h1 className="mt-4 text-4xl font-light leading-tight text-foreground sm:text-5xl">
            {t.checkout.title}
          </h1>
          <p className="mt-3 text-sm leading-relaxed text-muted">
            {t.checkout.description}
          </p>
        </div>

        <CartProvider>
          <div className="mt-10 grid grid-cols-1 gap-10 lg:grid-cols-[minmax(0,1fr)_23rem] lg:gap-12 xl:grid-cols-[minmax(0,1fr)_25rem]">
            <section aria-labelledby="order-heading">
              <OrderItems />
            </section>
            <aside aria-labelledby="summary-heading">
              <OrderSummary />
            </aside>
          </div>
        </CartProvider>
      </main>
    </div>
  );
}
