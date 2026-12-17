<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { DestinazioneDto } from "@/services/api-schema";
import type { SchemaShape } from "@/types";

export type DestinazioneFormValues = Required<
  Pick<
    DestinazioneDto,
    "anagraficaCliente" | "indirizzo" | "comune" | "cap" | "provincia"
  >
>;

const props = defineProps<{
  /** Destinazione da modificare; se assente il form è in creazione */
  destinazione?: DestinazioneDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: DestinazioneFormValues): void;
  (e: "dismiss"): void;
}>();

const schema = z.object({
  anagraficaCliente: z
    .string()
    .trim()
    .min(1, "La destinazione è obbligatoria"),
  indirizzo: z.string().trim().min(1, "L'indirizzo è obbligatorio"),
  comune: z.string().trim().min(1, "Il comune è obbligatorio"),
  cap: z.string().trim().min(1, "Il CAP è obbligatorio"),
  provincia: z.string().trim().min(1, "La provincia è obbligatoria"),
} satisfies SchemaShape<DestinazioneFormValues>);

const resolver = zodResolver(schema);

const initialValues: DestinazioneFormValues = {
  anagraficaCliente: props.destinazione?.anagraficaCliente ?? "",
  indirizzo: props.destinazione?.indirizzo ?? "",
  comune: props.destinazione?.comune ?? "",
  cap: props.destinazione?.cap ?? "",
  provincia: props.destinazione?.provincia ?? "",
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
      id="anagraficaCliente"
      name="anagraficaCliente"
      label="Destinazione"
      autofocus
      :error="$form.anagraficaCliente?.error?.message"
    />
    <c-text-field
      id="indirizzo"
      name="indirizzo"
      label="Indirizzo"
      :error="$form.indirizzo?.error?.message"
    />
    <div class="grid sm:grid-cols-3 gap-x-4">
      <c-text-field
        id="comune"
        name="comune"
        label="Comune"
        :error="$form.comune?.error?.message"
      />
      <c-text-field
        id="cap"
        name="cap"
        label="CAP"
        :error="$form.cap?.error?.message"
      />
      <c-text-field
        id="provincia"
        name="provincia"
        label="Provincia"
        :error="$form.provincia?.error?.message"
      />
    </div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button
        type="submit"
        :label="destinazione ? 'Salva' : 'Crea destinazione'"
        :loading="loading"
      />
    </div>
  </Form>
</template>
<style scoped></style>
