export function formatRupiah(amount: number): string {
  return new Intl.NumberFormat("id-ID", {
    style: "currency",
    currency: "IDR",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function resolveAvatarSrc(avatar: string): string {
  if (avatar.startsWith("/avatars/")) {
    return avatar.replace("/avatars/", "/");
  }
  return avatar;
}

export function formatShortDay(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00+07:00`);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "short",
  }).format(date);
}

export function formatDayMonth(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00+07:00`);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatFullDate(dateStr: string): string {
  const date = new Date(`${dateStr}T12:00:00+07:00`);
  return new Intl.DateTimeFormat("id-ID", {
    timeZone: "Asia/Jakarta",
    weekday: "long",
    day: "numeric",
    month: "short",
  }).format(date);
}

export function formatSlotTime(slot: string): string {
  return slot.slice(0, 5).replace(":", ".");
}

export function sanitizeNextPath(
  next: string | null | undefined
): string | null {
  if (!next) return null;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) {
    return null;
  }
  return next;
}
