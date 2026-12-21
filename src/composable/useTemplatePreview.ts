import { computed, toValue } from "vue";
import type { Reactive } from "@/queries/_shared";

/**
 * Anteprima PDF di un template HTML, aperta in una nuova scheda.
 * Ogni `{{chiave}}` del dizionario articolo viene sostituita da `[descrizione del campo]`.
 */
export const useTemplatePreview = (html: Reactive<string>) => {
  const { data: fields } = useArticoloDictionary();
  const { mutate: generatePdf, isPending } = useDocumentoPdf();

  const dictionary = computed(() =>
    Object.fromEntries(
      (fields.value ?? [])
        .filter((f) => f.valore)
        .map((f) => [
          f.valore!.replace(/^\{\{|\}\}$/g, ""),
          `[${f.descrizione ?? f.valore}]`,
        ]),
    ),
  );

  const preview = () => {
    // La scheda va aperta subito al click, altrimenti il browser blocca il popup
    const tab = window.open("", "_blank");
    generatePdf(
      { content: encodeBase64(toValue(html)), dictionary: dictionary.value },
      {
        onSuccess: (blob) => openBlob(blob, tab),
        onError: () => tab?.close(),
      },
    );
  };

  return { fields, preview, isGenerating: isPending };
};
