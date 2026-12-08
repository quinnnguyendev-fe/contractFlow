
export function formatCurrency(
  value: number,
  currency: string,
  locale: string = "en",
) {
  const intlLocale = locale === "vi" ? "vi-VN" : "en-US";

  return new Intl.NumberFormat(intlLocale, {
    style: "currency",
    currency,
    maximumFractionDigits: 0,
  }).format(value);
}

export function formatDate(date: string, locale: string = "en") {
  const intlLocale = locale === "vi" ? "vi-VN" : "en-US";
  const parsedDate = new Date(`${date.slice(0, 10)}T00:00:00Z`);

  if (Number.isNaN(parsedDate.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat(intlLocale, {
    month: "short",
    day: "numeric",
    year: "numeric",
    timeZone: "UTC",
  }).format(parsedDate);
}
