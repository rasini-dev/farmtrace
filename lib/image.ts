// Resize an uploaded image to a small JPEG data URL so it fits in browser storage.
export function readImage(file: File, max = 480): Promise<string> {
  return new Promise((res, rej) => {
    if (!file.type.startsWith("image/")) return rej(new Error("Choose an image file (JPG or PNG)."));
    const r = new FileReader(); r.onerror = () => rej(new Error("Could not read the file."));
    r.onload = () => { const i = new Image(); i.onerror = () => rej(new Error("Could not read the image."));
      i.onload = () => { const k = Math.min(1, max / Math.max(i.width, i.height)); const c = document.createElement("canvas"); c.width = Math.round(i.width * k); c.height = Math.round(i.height * k); c.getContext("2d")!.drawImage(i, 0, 0, c.width, c.height); res(c.toDataURL("image/jpeg", 0.8)); };
      i.src = String(r.result); };
    r.readAsDataURL(file);
  });
}
