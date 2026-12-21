<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { CodiceArticoloRequest } from "@/services/api-schema";
import type { SchemaShape } from "@/types";

/** Campi modificabili di un codice articolo */
export type CodiceArticoloFormValues = Required<
  Pick<
    CodiceArticoloRequest,
    | "codice"
    | "codiceLungo"
    | "descrizione"
    | "descrizioneEstesa"
    | "generaConformita"
  >
>;

const props = defineProps<{
  /** Valori di partenza del codice articolo da modificare */
  codiceArticolo?: Partial<CodiceArticoloFormValues>;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: CodiceArticoloFormValues): void;
  (e: "dismiss"): void;
}>();

const schema = z.object({
  codice: z.string().trim().min(1, "Il codice è obbligatorio"),
  codiceLungo: z.string().trim(),
  descrizione: z.string().trim().min(1, "La descrizione è obbligatoria"),
  descrizioneEstesa: z.string().trim(),
  generaConformita: z.boolean(),
} satisfies SchemaShape<CodiceArticoloFormValues>);

const resolver = zodResolver(schema);

const initialValues = {
  codice: props.codiceArticolo?.codice ?? "",
  codiceLungo: props.codiceArticolo?.codiceLungo ?? "",
  descrizione: props.codiceArticolo?.descrizione ?? "",
  descrizioneEstesa: props.codiceArticolo?.descrizioneEstesa ?? "",
  generaConformita: props.codiceArticolo?.generaConformita ?? false,
};

const onFormSubmit = ({ valid, values }: FormSubmitEvent) => {
  if (!valid) return;

  // parse: valori tipizzati e normalizzati (trim)
  emit("submit", schema.parse(values));
};
</script>
<template>
  <Form
    v-slot="$form"
    :resolver="resolver"
    :initialValues="initialValues"
    @submit="onFormSubmit"
    class="flex flex-col w-full"
  >
    <c-text-field
      id="codice"
      name="codice"
      label="Codice"
      required
      autocomplete="off"
      autofocus
      :error="$form.codice?.error?.message"
    />
    <c-text-field
      id="codiceLungo"
      name="codiceLungo"
      label="Codice Lungo"
      autocomplete="off"
      autofocus
      :error="$form.codiceLungo?.error?.message"
    />
    <c-text-field
      id="descrizione"
      name="descrizione"
      label="Descrizione"
      required
      autocomplete="off"
      autofocus
      :error="$form.codice?.error?.message"
    />
    <c-text-field
      id="descrizioneEstesa"
      name="descrizioneEstesa"
      label="Descrizione Estesa"
      autocomplete="off"
      autofocus
      :error="$form.descrizioneEstesa?.error?.message"
    />
    <div class="flex items-center gap-2 mb-4">
      <ToggleSwitch inputId="generaConformita" name="generaConformita" />
      <Label for="generaConformita" class="font-semibold">
        Genera documento di conformità
      </Label>
    </div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button type="submit" label="Salva" :loading="loading" />
    </div>
  </Form>
</template>
<style scoped></style>
