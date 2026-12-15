import { computed, toValue } from "vue";
import { keepPreviousData, useQuery } from "@tanstack/vue-query";
import { DocumentEntity, type DocumentoDto } from "@/services/api-schema";
import type { PageParams } from "@/services/_shared/paging";
import { documentiService } from "@/services/_generated/documenti.service";
import { keys } from "./keys";
import { hasValue, useApiMutation, type Reactive } from "./_shared";

/** Le entità mostrano il conteggio dei documenti: dopo upload/delete vanno rinfrescate. */
const entityKeys: Record<DocumentEntity, readonly unknown[]> = {
  [DocumentEntity.ARTICOLO]: keys.articoli.all,
  [DocumentEntity.COD_ARTICOLO]: keys.codiciArticolo.all,
  [DocumentEntity.ORDINE]: keys.ordini.all,
  [DocumentEntity.USER]: keys.users.all,
  [DocumentEntity.CLIENTE]: keys.clienti.all,
};

// ── Letture ─────────────────────────────────────────────────────────────
export const useDocumenti = (
  filter: Reactive<DocumentoDto>,
  page: Reactive<PageParams> = {},
) =>
  useQuery({
    queryKey: computed(() =>
      keys.documenti.scope("list", {
        filter: toValue(filter),
        page: toValue(page),
      }),
    ),
    queryFn: ({ signal }) =>
      documentiService.findAll(toValue(filter), toValue(page), signal),
    placeholderData: keepPreviousData,
  });

export const useDocumento = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.documenti.scope("detail", toValue(id))),
    queryFn: ({ signal }) =>
      documentiService.findById(toValue(id) as number, signal),
    enabled: hasValue(id),
  });

export const useDocumentiByEntity = (
  entity: Reactive<DocumentEntity>,
  entityId: Reactive<number | undefined>,
  idTipoDocumento?: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.documenti.scope("by-entity", {
        entity: toValue(entity),
        entityId: toValue(entityId),
        idTipoDocumento: toValue(idTipoDocumento),
      }),
    ),
    queryFn: ({ signal }) =>
      documentiService.findByEntityEntityId(
        toValue(entity),
        toValue(entityId) as number,
        toValue(idTipoDocumento),
        signal,
      ),
    enabled: hasValue(entityId),
  });

export const useNoteOperativeDocumenti = (
  idArticolo: Reactive<number | undefined>,
) =>
  useQuery({
    queryKey: computed(() =>
      keys.documenti.scope("note-operative", toValue(idArticolo)),
    ),
    queryFn: ({ signal }) =>
      documentiService.findNoteOperativeByArticolo(
        toValue(idArticolo) as number,
        signal,
      ),
    enabled: hasValue(idArticolo),
  });

/** Blob del documento per l'anteprima (es. URL.createObjectURL). Il contenuto non cambia: cache lunga. */
export const useDocumentoPreview = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.documenti.scope("preview", toValue(id))),
    queryFn: ({ signal }) =>
      documentiService.findPreview(toValue(id) as number, signal),
    enabled: hasValue(id),
    staleTime: Infinity,
  });

export const useDocumentoThumbnail = (id: Reactive<number | undefined>) =>
  useQuery({
    queryKey: computed(() => keys.documenti.scope("thumbnail", toValue(id))),
    queryFn: ({ signal }) =>
      documentiService.findThumbnail(toValue(id) as number, signal),
    enabled: hasValue(id),
    staleTime: Infinity,
  });

// ── Scritture ───────────────────────────────────────────────────────────
type UploadVars<F> = {
  entity: DocumentEntity;
  entityId: number;
  idTipoDocumento: number;
  files: F;
};

const afterUpload = (v: { entity: DocumentEntity }) =>
  [keys.documenti.all, entityKeys[v.entity]] as const;

export const useUploadDocumento = () =>
  useApiMutation(
    ({ entity, entityId, idTipoDocumento, files }: UploadVars<Blob>) =>
      documentiService.upload(entity, entityId, idTipoDocumento, files),
    "Errore nel caricamento del documento",
    afterUpload,
  );

/** Rende univoci i nomi dei file caricati insieme: "a.pdf", "a (1).pdf", "a (2).pdf", ... */
function rinominaDuplicati(files: File[]): File[] {
  const usati = new Set<string>();
  return files.map((file) => {
    const dot = file.name.lastIndexOf(".");
    const base = dot > 0 ? file.name.slice(0, dot) : file.name;
    const ext = dot > 0 ? file.name.slice(dot) : "";

    let nome = file.name;
    for (let i = 1; usati.has(nome); i++) nome = `${base} (${i})${ext}`;
    usati.add(nome);

    return nome === file.name
      ? file
      : new File([file], nome, { type: file.type });
  });
}

export const useUploadDocumenti = () =>
  useApiMutation(
    ({ entity, entityId, idTipoDocumento, files }: UploadVars<File[]>) =>
      documentiService.uploadMultiple(
        entity,
        entityId,
        idTipoDocumento,
        rinominaDuplicati(files),
      ),
    "Errore nel caricamento dei documenti",
    afterUpload,
  );

export const useDeleteDocumento = () =>
  useApiMutation(
    documentiService.remove,
    "Errore nella cancellazione del documento",
    [keys.documenti.all, ...Object.values(entityKeys)],
  );

/** Scarica il Blob; per salvarlo: `saveBlob(blob, doc.nomeFile)`. */
export const useDownloadDocumento = () =>
  useApiMutation(
    (id: number) => documentiService.findDownload(id),
    "Errore nel download del documento",
  );

export const useDocumentoPdf = () =>
  useApiMutation(
    (body: HtmlRequestDto) => documentiService.pdf(body),
    "Errore nella creazione del PDF",
  );
