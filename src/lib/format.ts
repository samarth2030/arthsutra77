export function clamp(n: number, min: number, max: number) {
  return Math.min(max, Math.max(min, n));
}

export function inr(amount: number, maximumFractionDigits = 0) {
  const safe = Number.isFinite(amount) ? amount : 0;
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits,
    minimumFractionDigits: 0,
  }).format(safe);
}

export function inrCompact(amount: number) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";
  if (abs >= 10000000) return `${sign}₹${(abs / 10000000).toFixed(2)} Cr`;
  if (abs >= 100000) return `${sign}₹${(abs / 100000).toFixed(2)} L`;
  return inr(amount);
}

export function inrAxis(amount: number) {
  const safe = Number.isFinite(amount) ? amount : 0;
  const abs = Math.abs(safe);
  const sign = safe < 0 ? "-" : "";
  if (abs === 0) return "₹0";
  if (abs >= 10000000) {
    const cr = abs / 10000000;
    const decimals = cr >= 10 ? 0 : 1;
    return `${sign}₹${parseFloat(cr.toFixed(decimals))}Cr`;
  }
  if (abs >= 100000) {
    const l = abs / 100000;
    const decimals = l >= 10 ? 0 : 1;
    return `${sign}₹${parseFloat(l.toFixed(decimals))}L`;
  }
  if (abs >= 1000) {
    const k = abs / 1000;
    const decimals = k >= 10 ? 0 : 1;
    return `${sign}₹${parseFloat(k.toFixed(decimals))}k`;
  }
  return `${sign}₹${Math.round(abs)}`;
}

export function pct(value: number, digits = 1) {
  const safe = Number.isFinite(value) ? value : 0;
  return `${safe.toFixed(digits)}%`;
}

export function downloadCsv(filename: string, rows: (string | number)[][]) {
  const escape = (v: string | number) => {
    const s = String(v ?? "");
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const csv = rows.map((r) => r.map(escape).join(",")).join("\n");
  const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  URL.revokeObjectURL(url);
}

export function formatMonthYear(date: Date) {
  return date.toLocaleDateString("en-IN", { month: "short", year: "numeric" });
}
