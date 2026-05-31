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
