import type {
  ClienteMinimalDto,
  CodiceArticoloMinimalDto,
  DocumentEntity,
  OrdineMinimalDto,
  PageMetadata,
  TipoNonConformita,
} from "@/services/api-schema";
import type z from "zod";

/** Helper: estrae il tipo di `id` da T */
export type IdOf<T extends { id: any }> = T["id"];

// Vincola lo schema ai campi del DTO: se l'API cambia, l'errore emerge in compilazione
export type SchemaShape<T> = { [K in keyof T]: z.ZodType<T[K]> };

export interface SortBy {
  key: string;
  order: boolean | "asc" | "desc" | undefined;
}

export interface FetchOptions {
  page: number;
  sortBy: SortBy[]; // Esplicitamente SortBy[]
  itemsPerPage: number;
}

export interface IdTitle {
  id: string;
  title: string;
}

export interface DateField extends IdTitle {}

export interface CustomPagedModelDtoBase extends PagedModelDtoBase {
  tableName?: string;
  headers?: string[];
  displayedHeaders?: string[];
}

export interface PagedModelDtoBase {
  content?: unknown[];
  page?: PageMetadata;
}

export type DisplayedHeaderConfig = {
  key: string;
  title: string;
  sortable: boolean;
  align: string;
  hidden?: boolean;
};

export type TableHeadersType = typeof TableHeaders;
export type TableHeaderItem = { id: string; title: string };

export interface BaseFiltersUI {
  dateField?: DateField;
  dateRange?: string[];
}

export interface NcFiltersUI extends BaseFiltersUI {
  tipo?: TipoNonConformita;
  clienti?: ClienteMinimalDto[];
}

export interface ArticoliFiltersUI extends BaseFiltersUI {
  stati?: StatoUI[];
  clienti?: ClienteMinimalDto[];
  codiciArticolo?: CodiceArticoloMinimalDto[];
  ordini?: OrdineMinimalDto[];
}

export interface Cartellino {
  id?: number;
  dataInizio?: string;
  oraInizio?: string;
  dataFine?: string;
  oraFine?: string;
  tipo?: string;
}

export interface DocumentoCreate {
  entity: DocumentEntity;
  entityId: number;
  tipoDocumento?: TipoDocumentoDto;
  files: File[];
}

export interface NotificationFilters {
  type?: NotificationType;
  status?: NotificationStatus;
}
