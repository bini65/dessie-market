type NumericValue = number | string | null | undefined;

export type OrderPaymentFields = {
  total?: NumericValue;
  amount_paid_now?: NumericValue;
  balance_due?: NumericValue;
  payment_percent?: NumericValue;
};

function readNumber(value: NumericValue) {
  if (value === null || value === undefined || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? Math.max(0, number) : undefined;
}

export function getOrderPaymentSummary(order: OrderPaymentFields) {
  const storedTotal = readNumber(order.total);
  const storedBalance = readNumber(order.balance_due);
  const storedPaidNow = readNumber(order.amount_paid_now);
  const total = storedTotal ?? ((storedPaidNow ?? 0) + (storedBalance ?? 0));
  const balanceDue = storedBalance ?? Math.max(0, total - (storedPaidNow ?? 0));
  const amountPaidNow = storedPaidNow ?? Math.max(0, total - balanceDue);
  const percentFromAmounts = total > 0 ? Math.round((amountPaidNow / total) * 100) : 100;
  const storedPercent = readNumber(order.payment_percent);
  const paidPercent = Math.min(
    100,
    Math.max(0, storedPercent ?? percentFromAmounts),
  );

  return {
    total,
    amountPaidNow,
    balanceDue,
    paidPercent,
    remainingPercent: 100 - paidPercent,
    isPaidInFull: balanceDue <= 0,
  };
}
