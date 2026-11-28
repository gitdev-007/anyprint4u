export function normalizePhoneInput(raw: string): string {
  return raw.replace(/[^\d+\-\s()]/g, '').trim();
}

export function parseOptionalQuantity(raw: FormDataEntryValue | null): number | undefined {
  if (raw === null) return undefined;
  const trimmed = String(raw).trim();
  if (!trimmed) return undefined;
  const parsed = Number.parseInt(trimmed, 10);
  if (!Number.isFinite(parsed) || parsed <= 0) return undefined;
  return parsed;
}
