import { File, FileExcel, FilePdf, FileWord, Image } from "@primeicons/vue";

export const estensione = (nomeFile?: string) => {
  const dot = nomeFile?.lastIndexOf(".") ?? -1;
  return dot > 0 ? nomeFile!.slice(dot + 1).toLowerCase() : "";
};

const IMMAGINI = ["jpg", "jpeg", "png", "gif", "webp", "bmp", "svg"];

export const isImmagine = (nomeFile?: string) =>
  IMMAGINI.includes(estensione(nomeFile));

/** Icona e colore (classe Tailwind) per estensione del file. */
export function iconaFile(nomeFile?: string): {
  icon: Component;
  color: string;
} {
  const ext = estensione(nomeFile);
  if (ext === "pdf") return { icon: FilePdf, color: "text-red-600" };
  if (["doc", "docx", "odt", "rtf"].includes(ext))
    return { icon: FileWord, color: "text-blue-600" };
  if (["xls", "xlsx", "ods", "csv"].includes(ext))
    return { icon: FileExcel, color: "text-green-700" };
  if (IMMAGINI.includes(ext)) return { icon: Image, color: "text-purple-600" };
  return { icon: File, color: "text-muted-color" };
}

export function formatDimensione(bytes?: number) {
  if (bytes == null) return "";
  if (bytes < 1024) return `${bytes} B`;
  const units = ["KB", "MB", "GB"];
  let value = bytes;
  let u = -1;
  do {
    value /= 1024;
    u++;
  } while (value >= 1024 && u < units.length - 1);
  return `${value.toFixed(value < 10 ? 1 : 0)} ${units[u]}`;
}
