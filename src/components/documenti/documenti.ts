import type { Component } from "vue";
import { File, FileExcel, FilePdf, FileWord, Image } from "@primeicons/vue";
import type {
  DocumentiByTipoDto,
  DocumentoMinimalDto,
  TipoDocumentoDto,
} from "@/services/api-schema";

/** Documento appiattito con il suo tipo (l'API li restituisce raggruppati per tipo). */
export type DocumentoRow = DocumentoMinimalDto & {
  id: number;
  tipo: TipoDocumentoDto;
};

export type DocumentiViewMode = "grid" | "list";

export const flattenDocumenti = (
  gruppi: DocumentiByTipoDto[] | undefined,
): DocumentoRow[] =>
  (gruppi ?? []).flatMap((g) =>
    (g.documenti ?? [])
      .filter((d): d is DocumentoMinimalDto & { id: number } => d.id != null)
      .map((d) => ({ ...d, tipo: g.tipoDocumento ?? {} })),
  );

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
  if (IMMAGINI.includes(ext))
    return { icon: Image, color: "text-purple-600" };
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

export const formatDataOra = (data?: string) =>
  data ? dayjs(data).format("DD/MM/YYYY HH:mm") : "";

/** Permessi per tipo documento: i codici in Permessi.DOCUMENTI coincidono con TipoDocumento.tipo. */
export function useDocumentiPermessi() {
  const { isAuthorized } = useAuthorization();

  const permessi = (tipo?: string) =>
    tipo && tipo in Permessi.DOCUMENTI
      ? Permessi.DOCUMENTI[tipo as keyof typeof Permessi.DOCUMENTI]
      : undefined;

  return {
    canRead: (tipo?: string) => {
      const p = permessi(tipo);
      return !!p && isAuthorized(p.READ);
    },
    canCreate: (tipo?: string) => {
      const p = permessi(tipo);
      return !!p && isAuthorized(p.CREATE);
    },
    canDelete: (tipo?: string) => {
      const p = permessi(tipo);
      return !!p && isAuthorized(p.DELETE);
    },
  };
}
