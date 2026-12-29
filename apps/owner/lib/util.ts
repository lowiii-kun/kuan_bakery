import "server-only";
import { db } from "./supabase";

export const peso = (c: number) => "₱" + (c / 100).toLocaleString("en-PH", { minimumFractionDigits: 2 });
export const today = (back = 0) => new Intl.DateTimeFormat("en-CA", { timeZone: "Asia/Manila" }).format(Date.now() - back * 864e5);

/** Stores a JPEG that the browser already resized. Returns its path, or "" if no file was chosen. */
export async function saveImage(file: FormDataEntryValue | null) {
  if (!(file instanceof File) || !file.size) return "";
  const bytes = new Uint8Array(await file.arrayBuffer());
  if (file.size > 900_000 || bytes[0] !== 0xff || bytes[1] !== 0xd8) throw new Error("image");
  const path = `${crypto.randomUUID()}.jpg`;
  const { error } = await db().storage.from("public-media").upload(path, bytes, { contentType: "image/jpeg" });
  if (error) throw new Error("image");
  return path;
}
