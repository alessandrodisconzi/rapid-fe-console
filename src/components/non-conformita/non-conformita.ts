import {
  DocumentEntity,
  type UserMinimalDto,
} from "@/services/api-schema";

/** Tipo documento degli allegati di una N.C. (sono documenti del suo articolo) */
export const TIPO_DOCUMENTO_NC = "DOC_NC";

/**
 * Operatori interni selezionabili in una N.C. Quelli in `assegnati` compaiono
 * sempre, anche se nel frattempo sono stati disattivati.
 */
export function useOperatoriOptions(
  assegnati: () => (UserMinimalDto | undefined)[] = () => [],
) {
  const { data: users, isPending } = useMinimalUsers({ enabled: true });

  const options = computed(() => {
    const interni = (users.value ?? []).filter((u) => !u.cliente);
    const perId = new Map(
      [...assegnati(), ...interni]
        .filter((u) => u?.id != null)
        .map((u) => [u!.id!, u!.fullName || u!.username || ""]),
    );
    return [...perId]
      .map(([value, label]) => ({ value, label }))
      .sort((a, b) => a.label.localeCompare(b.label));
  });

  return { options, isPending };
}

/** Carica gli allegati di una N.C. come documenti DOC_NC dell'articolo. */
export function useUploadAllegatiNc() {
  const { data: tipiDocumento } = useTipiDocumento();
  const { mutateAsync, isPending } = useUploadDocumenti();

  const upload = async (idArticolo: number, files: File[]) => {
    const idTipoDocumento = tipiDocumento.value?.find(
      (t) => t.tipo === TIPO_DOCUMENTO_NC,
    )?.id;
    if (idTipoDocumento == null) throw new Error("Tipo DOC_NC assente");
    await mutateAsync({
      entity: DocumentEntity.ARTICOLO,
      entityId: idArticolo,
      idTipoDocumento,
      files,
    });
  };

  return { upload, isPending };
}
