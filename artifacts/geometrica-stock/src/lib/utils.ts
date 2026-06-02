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
    case "approximate": return "#14D8FF";
    default: return "#A7B4C2";
  }
}

export function getStatusLabel(status: string): string {
  switch (status) {
    case "healthy": return "Saudável";
    case "medium": return "Médio";
    case "critical": return "Crítico";
    case "empty": return "Sem estoque";
    case "approximate": return "Aproximado";
    default: return "Desconhecido";
  }
}

export type QuantityType = "unit" | "approximate" | "pallet";

export function getQuantityTypeLabel(type: QuantityType | string | undefined | null): string {
  switch (type) {
    case "unit": return "Unidade";
    case "approximate": return "Aproximado";
    case "pallet": return "Pallet";
    default: return "Unidade";
  }
}

export function getQuantityTypeBadgeColor(type: QuantityType | string | undefined | null): string {
  switch (type) {
    case "unit": return "#14D8FF";
    case "approximate": return "#FFB547";
    case "pallet": return "#23C16B";
    default: return "#14D8FF";
  }
}

export function formatQuantityDisplay(
  quantityType: string | undefined | null,
  quantity: number,
  quantityText: string | null | undefined,
  quantityDecimal: number | null | undefined,
): string {
  const type = quantityType ?? "unit";
  if (type === "approximate") {
    return quantityText?.trim() || "Quantidade aproximada não informada";
  }
  if (type === "pallet") {
    const val = quantityDecimal ?? 0;
    const num = typeof val === "string" ? parseFloat(val) : val;
    if (num === 1) return "1 pallet";
    return `${num % 1 === 0 ? num.toFixed(0) : num.toFixed(1)} pallets`;
  }
  return `${quantity} ${quantity === 1 ? "unidade" : "unidades"}`;
}

export function fileToBase64(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = reject;
    reader.readAsDataURL(file);
  });
}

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
