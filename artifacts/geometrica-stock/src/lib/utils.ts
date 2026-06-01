import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

export function formatCurrency(value: number): string {
  return new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" }).format(value);
}

export function formatDate(dateStr: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  }).format(new Date(dateStr));
}

export function formatDateShort(dateStr: string): string {
  return new Intl.DateTimeFormat("pt-BR", {
    day: "2-digit", month: "short",
  }).format(new Date(dateStr));
}

export function getStatusColor(status: string): string {
  switch (status) {
    case "healthy": return "#23C16B";
    case "medium": return "#FFB547";
    case "critical": return "#FF5C72";
    default: return "#A7B4C2";
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "healthy": return "Saudável";
    case "medium": return "Médio";
    case "critical": return "Crítico";
    case "empty": return "Sem estoque";
    default: return "Desconhecido";
  }
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

/**
 * Compresses an image file to JPEG, resizing to maxPx on the longest side.
 * Returns base64 data URL. Safe for mobile (canvas-based).
 */
export function compressImage(
  file: File,
  maxPx = 1600,
  quality = 0.82
): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onerror = () => reject(new Error("Falha ao ler arquivo"));
    reader.onload = (ev) => {
      const img = new Image();
      img.onerror = () => reject(new Error("Arquivo inválido ou corrompido"));
      img.onload = () => {
        try {
          let { width, height } = img;
          if (width > maxPx || height > maxPx) {
            if (width >= height) {
              height = Math.round((height / width) * maxPx);
              width = maxPx;
            } else {
              width = Math.round((width / height) * maxPx);
              height = maxPx;
            }
          }
          const canvas = document.createElement("canvas");
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext("2d");
          if (!ctx) { reject(new Error("Canvas não disponível")); return; }
          ctx.drawImage(img, 0, 0, width, height);
          resolve(canvas.toDataURL("image/jpeg", quality));
        } catch (err) {
          reject(err);
        }
      };
      img.src = ev.target!.result as string;
    };
    reader.readAsDataURL(file);
  });
}
