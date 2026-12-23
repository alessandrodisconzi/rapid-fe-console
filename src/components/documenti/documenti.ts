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
