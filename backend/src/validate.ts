/** Trims and collapses whitespace; anything that isn't a string becomes "". */
export const text = (v: unknown) => (typeof v === "string" ? v.trim().replace(/\s+/g, " ") : "");

export const parseEmail = (v: unknown) => {
  const email = text(v).toLowerCase();
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ? email : undefined;
};
