export function CurrencyDisplay({
  amount,
  currency = "INR",
  showDecimals = true,
  className = "",
}) {
  const num = typeof amount === "number" ? amount : parseFloat(amount || 0);
  const safeNum = Number.isFinite(num) ? num : 0;

  const locale = currency === "INR" ? "en-IN" : "en-US";
  const fractionDigits = showDecimals ? 2 : 0;

  const formatted = new Intl.NumberFormat(locale, {
    style: "currency",
    currency: currency,
    minimumFractionDigits: fractionDigits,
    maximumFractionDigits: fractionDigits,
  }).format(safeNum);

  return (
    <span className={`tabular-nums font-medium ${className}`}>
      {formatted}
    </span>
  );
}

export default CurrencyDisplay;
