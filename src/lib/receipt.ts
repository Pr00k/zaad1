import { z } from "zod";

export const receiptImageSchema = z.object({
  image: z.string().max(2_800_000).regex(/^data:image\/jpeg;base64,[A-Za-z0-9+/]+={0,2}$/),
  consent: z.literal(true),
});

const dateSchema = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).refine((value) => {
  const date = new Date(`${value}T12:00:00Z`);
  return Number.isFinite(date.getTime()) && date.toISOString().slice(0, 10) === value;
});
export const receiptResultSchema = z.object({
  amount: z.string().regex(/^\d{1,10}(\.\d{1,2})?$/).nullable(),
  merchant: z.string().max(80).nullable(),
  date: dateSchema.nullable(),
  currency: z.string().regex(/^[A-Z]{3}$/).nullable(),
  uncertain: z.boolean(),
});
export type ReceiptResult = z.infer<typeof receiptResultSchema>;

export function receiptHundredths(amount: string | null): number | null {
  if (amount === null || !/^\d{1,10}(\.\d{1,2})?$/.test(amount)) return null;
  const [whole = "0", fraction = ""] = amount.split(".");
  const value = Number(whole) * 100 + Number(fraction.padEnd(2, "0"));
  return Number.isSafeInteger(value) && value > 0 ? value : null;
}

/** Resize locally, remove metadata and never crop the receipt. */
export async function prepareReceipt(file: File): Promise<string> {
  if (!["image/jpeg", "image/png", "image/webp"].includes(file.type) || file.size > 12 * 1024 * 1024) throw new Error("receiptFileError");
  const url = URL.createObjectURL(file);
  try {
    const image = new Image();
    image.src = url;
    await image.decode();
    if (image.width * image.height > 40_000_000) throw new Error("receiptFileError");
    const scale = Math.min(1, 1800 / Math.max(image.width, image.height));
    const canvas = document.createElement("canvas");
    canvas.width = Math.max(1, Math.round(image.width * scale));
    canvas.height = Math.max(1, Math.round(image.height * scale));
    const ctx = canvas.getContext("2d");
    if (!ctx) throw new Error("receiptFileError");
    ctx.drawImage(image, 0, 0, canvas.width, canvas.height);
    const data = canvas.toDataURL("image/jpeg", 0.85);
    return receiptImageSchema.shape.image.parse(data);
  } finally { URL.revokeObjectURL(url); }
}