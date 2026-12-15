// useTableTransform.ts
import type {
  CustomPagedModelDtoBase,
  DisplayedHeaderConfig,
  IdTitle,
} from "@/types"; // importa le tue tipizzazioni reali
import { isCustomPagedModelCartellinoMinimalDto } from "@/services/api-typeguards";
// import { getDisplayedHeader } from "@/_helpers/table-headers";

export function useTableTransform() {
  /**
   * Trasforma i valori grezzi dei headers in DisplayedHeaderConfig.
   * Qui puoi applicare qualsiasi logica custom.
   */
  const toDisplayedHeaderConfig = (raw: string): DisplayedHeaderConfig => {
    return getDisplayedHeaderConfig(raw); // tua funzione esistente
  };

  const toDisplayedHeader = (base: IdTitle) => {
    // return getDisplayedHeader(base);
    return base;
  };

  const buildDisplayedHeaders = (headers: IdTitle[]): Array<object> => {
    return headers.map(toDisplayedHeader);
  };

  /**
   * Costruisce gli headers mostrati nella tabella a partire dal DTO.
   */
  const buildCustomDisplayedHeaders = <T extends CustomPagedModelDtoBase>(
    data: T,
    additional?: DisplayedHeaderConfig[],
  ): Array<object> => {
    const source = data.displayedHeaders ?? data.headers ?? [];

    const mapped = source.map(toDisplayedHeaderConfig);

    // Caso speciale: se non c'erano displayedHeaders, aggiungiamo la colonna "Data"
    if (
      isCustomPagedModelCartellinoMinimalDto(data) &&
      !data.displayedHeaders
    ) {
      mapped.unshift({
        key: "data",
        title: "Data",
        sortable: false,
      } as DisplayedHeaderConfig);
    }

    if (additional) {
      mapped.push(...additional);
    }

    return mapped;
  };

  const buildPageNumber = <T extends CustomPagedModelDtoBase>(
    data: T,
  ): number => {
    return data.page?.number ? data.page.number + 1 : 1;
  };

  const itemsPerPageOptions = [
    { value: 10, title: "10" },
    { value: 25, title: "25" },
    { value: 50, title: "50" },
    { value: 100, title: "100" },
  ];

  return {
    itemsPerPageOptions,
    buildCustomDisplayedHeaders,
    buildDisplayedHeaders,
    buildPageNumber,
  };
}
