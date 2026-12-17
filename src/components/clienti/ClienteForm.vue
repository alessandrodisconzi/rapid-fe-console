<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { ClienteDto } from "@/services/api-schema";
import type { SchemaShape } from "@/types";

/** Valori validati del form; i campi facoltativi vuoti sono `undefined` */
export type ClienteFormValues = Pick<
  ClienteDto,
  "codice" | "denominazione" | "codiceFiscale" | "partitaIva" | "email"
>;

const props = defineProps<{
  /** Cliente da modificare; se assente il form è in creazione */
  cliente?: ClienteDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: ClienteFormValues): void;
  (e: "dismiss"): void;
}>();

const { data: clienti } = useClienti();

// In modifica il cliente stesso non conta come duplicato
const isDuplicate = (codice: string) =>
  clienti.value?.some((c) => c.codice === codice && c.id !== props.cliente?.id);

// `optional`: il resolver passa al submit i valori già trasformati, quindi
// un campo vuoto arriva al secondo parse come `undefined`
const optionalText = z
  .string()
  .trim()
  .optional()
  .transform((v) => v || undefined);

const schema = z.object({
  codice: z
    .string()
    .trim()
    .min(1, "Il codice è obbligatorio")
    // Il backend risponde con un errore generico se il codice esiste già
    .refine(
      (codice) => !isDuplicate(codice),
      "Esiste già un cliente con questo codice",
    ),
  denominazione: z.string().trim().min(1, "La denominazione è obbligatoria"),
  codiceFiscale: optionalText,
  partitaIva: optionalText,
  email: optionalText.pipe(z.email("Email non valida").optional()),
} satisfies SchemaShape<ClienteFormValues>);

const resolver = zodResolver(schema);

const initialValues = {
  codice: props.cliente?.codice ?? "",
  denominazione: props.cliente?.denominazione ?? "",
  codiceFiscale: props.cliente?.codiceFiscale ?? "",
  partitaIva: props.cliente?.partitaIva ?? "",
  email: props.cliente?.email ?? "",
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
      autofocus
      :error="$form.codice?.error?.message"
    />
    <c-text-field
      id="denominazione"
      name="denominazione"
      label="Denominazione"
      :error="$form.denominazione?.error?.message"
    />
    <c-text-field
      id="partitaIva"
      name="partitaIva"
      label="Partita IVA"
      :error="$form.partitaIva?.error?.message"
    />
    <c-text-field
      id="codiceFiscale"
      name="codiceFiscale"
      label="Codice fiscale"
      :error="$form.codiceFiscale?.error?.message"
    />
    <c-text-field
      id="email"
      name="email"
      label="Email"
      :error="$form.email?.error?.message"
    />
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button
        type="submit"
        :label="cliente ? 'Salva' : 'Crea cliente'"
        :loading="loading"
      />
    </div>
  </Form>
</template>
<style scoped></style>
