<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { PermissionDto } from "@/services/api-schema";
import type { SchemaShape } from "@/types";

/** Valori validati del form; `name` è il codice in maiuscolo (es. FN_NOTA_READ) */
export type PermessoFormValues = Required<
  Pick<PermissionDto, "name" | "category" | "description">
>;

const props = defineProps<{
  /** Permesso da modificare; se assente il form è vuoto */
  permesso?: PermissionDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: PermessoFormValues): void;
  (e: "dismiss"): void;
}>();

const PERMISSION_PREFIX = "FN_";
const toRoleName = (code: string) => PERMISSION_PREFIX + code.toUpperCase();
const toCode = (name = "") =>
  name.startsWith(PERMISSION_PREFIX)
    ? name.slice(PERMISSION_PREFIX.length)
    : name;

const isEdit = computed(() => !!props.permesso);

const { data: permessi } = usePermessi();

// I codici usati dal frontend (utility/permessi.ts) abilitano le funzionalità:
// rinominarli toglierebbe l'accesso a tutti gli utenti che li hanno
const collectCodes = (node: unknown): string[] =>
  typeof node === "string"
    ? [node]
    : Object.values(node as object).flatMap(collectCodes);
const APP_CODES = new Set(collectCodes(Permessi));
const isCodeLocked = computed(
  () => isEdit.value && APP_CODES.has(props.permesso?.name ?? ""),
);

// In modifica il permesso stesso non conta come duplicato
const isDuplicate = (code: string) =>
  permessi.value?.some(
    (p) =>
      p.name === toRoleName(code) &&
      !(isEdit.value && p.id === props.permesso?.id),
  );

// Le categorie esistenti sono proposte nel menu, ma se ne può scrivere una nuova
const categorie = computed(() =>
  [
    ...new Set((permessi.value ?? []).map((p) => p.category).filter(Boolean)),
  ].sort((a, b) => a!.localeCompare(b!)),
);

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Il codice è obbligatorio")
    .regex(/^\w+$/, "Usa solo lettere non accentate, numeri e underscore")
    .refine(
      (code) => !isDuplicate(code),
      "Esiste già un permesso con questo codice",
    ),
  category: z.string().trim().min(1, "La categoria è obbligatoria"),
  description: z.string().trim().min(1, "La descrizione è obbligatoria"),
} satisfies SchemaShape<PermessoFormValues>);

const resolver = zodResolver(schema);

const initialValues = {
  name: toCode(props.permesso?.name),
  category: props.permesso?.category ?? "",
  description: props.permesso?.description ?? "",
};

const onFormSubmit = ({ valid, values }: FormSubmitEvent) => {
  if (!valid) return;

  // parse: valori tipizzati e normalizzati (trim)
  const parsed = schema.parse(values);
  emit("submit", { ...parsed, name: parsed.name.toUpperCase() });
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
      id="name"
      name="name"
      label="Codice"
      required
      class="uppercase"
      autocomplete="off"
      autofocus
      :disabled="isCodeLocked"
      :prefix="PERMISSION_PREFIX"
      :hint="
        isCodeLocked
          ? 'Codice usato dall\'applicazione: non può essere modificato'
          : undefined
      "
      :error="$form.name?.error?.message"
    />
    <c-select
      id="category"
      name="category"
      label="Categoria"
      required
      editable
      :options="categorie"
      placeholder="Scegli o scrivi una categoria"
      :error="$form.category?.error?.message"
    />
    <c-text-field
      id="description"
      name="description"
      label="Descrizione"
      required
      autocomplete="off"
      :error="$form.description?.error?.message"
    />
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button
        type="submit"
        :label="isEdit ? 'Salva' : 'Crea permesso'"
        :loading="loading"
      />
    </div>
  </Form>
</template>
<style scoped></style>
