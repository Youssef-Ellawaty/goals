const MAX_WIDTH = 800;
const MAX_BYTES = 180 * 1024; // <180KB for Firestore Spark Plan safety

export async function compressImageToDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("تعذر قراءة الصورة"));
    reader.onload = () => {
      const img = new Image();
      img.onerror = () => reject(new Error("صيغة الصورة غير مدعومة"));
      img.onload = () => {
        const scale = img.width > MAX_WIDTH ? MAX_WIDTH / img.width : 1;
        const width = Math.round(img.width * scale);
        const height = Math.round(img.height * scale);

        const canvas = document.createElement("canvas");
        canvas.width = width;
        canvas.height = height;
        const ctx = canvas.getContext("2d");
        if (!ctx) {
          reject(new Error("Canvas غير مدعوم"));
          return;
        }
        ctx.drawImage(img, 0, 0, width, height);

        const mime = canvas.toDataURL("image/webp").startsWith("data:image/webp")
          ? "image/webp"
          : "image/jpeg";

        let quality = 0.82;
        let dataUrl = canvas.toDataURL(mime, quality);

        while (dataUrl.length * 0.75 > MAX_BYTES && quality > 0.3) {
          quality -= 0.1;
          dataUrl = canvas.toDataURL(mime, quality);
        }

        if (dataUrl.length * 0.75 > MAX_BYTES) {
          // Final resize fallback
          const smallCanvas = document.createElement("canvas");
          smallCanvas.width = Math.round(width * 0.7);
          smallCanvas.height = Math.round(height * 0.7);
          const sCtx = smallCanvas.getContext("2d");
          if (sCtx) {
            sCtx.drawImage(canvas, 0, 0, smallCanvas.width, smallCanvas.height);
            dataUrl = smallCanvas.toDataURL("image/jpeg", 0.65);
          }
        }

        resolve(dataUrl);
      };
      img.src = String(reader.result);
    };
    reader.readAsDataURL(file);
  });
}
