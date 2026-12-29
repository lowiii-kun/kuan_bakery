"use client";
export default function Photo({ name, label }: { name: string; label: string }) {
  async function shrink(e: React.ChangeEvent<HTMLInputElement>) {
    const input = e.target, file = input.files?.[0];
    if (!file) return;
    const img = await createImageBitmap(file);
    const k = Math.min(1, 1200 / Math.max(img.width, img.height));
    const c = document.createElement("canvas");
    c.width = img.width * k; c.height = img.height * k;
    const g = c.getContext("2d")!;
    g.fillStyle = "#fff"; g.fillRect(0, 0, c.width, c.height);
    g.drawImage(img, 0, 0, c.width, c.height);
    c.toBlob((b) => { const box = new DataTransfer(); box.items.add(new File([b!], "photo.jpg", { type: "image/jpeg" })); input.files = box.files; }, "image/jpeg", 0.8);
  }
  return <label>{label}<input type="file" name={name} accept="image/*" onChange={shrink} /></label>;
}
