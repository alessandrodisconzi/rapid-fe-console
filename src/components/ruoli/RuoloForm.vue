<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { PermissionDto, RoleDto } from "@/services/api-schema";
import type { SchemaShape } from "@/types";

/** Valori validati del form; `name` è il codice completo (es. ROLE_USER) */
export type RuoloFormValues = Required<
  Pick<RoleDto, "name" | "description" | "permissions">
>;

const props = defineProps<{
  /** Ruolo di partenza, da modificare o clonare; se assente il form è vuoto */
  role?: RoleDto;
  /** Usa `role` come base per un nuovo ruolo, invece di modificarlo */
  clone?: boolean;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: RuoloFormValues): void;
  (e: "dismiss"): void;
}>();

const ROLE_PREFIX = "ROLE_";
const toRoleName = (code: string) => ROLE_PREFIX + code.toUpperCase();
const toCode = (name = "") =>
  name.startsWith(ROLE_PREFIX) ? name.slice(ROLE_PREFIX.length) : name;

const isEdit = computed(() => !!props.role && !props.clone);

// Il backend cerca questi ruoli per nome: rinominarli toglierebbe i privilegi
// agli amministratori o bloccherebbe la registrazione degli utenti
const SYSTEM_ROLES = ["ROLE_ADMIN", "ROLE_USER"];
const isCodeLocked = computed(
  () => isEdit.value && SYSTEM_ROLES.includes(props.role?.name ?? ""),
);

// In modifica il ruolo stesso non conta come duplicato
const isDuplicate = (code: string) =>
  roles.value?.some(
    (role) =>
      role.name === toRoleName(code) &&
      !(isEdit.value && role.id === props.role?.id),
  );

const { data: roles } = useRoles();

const schema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "Il codice è obbligatorio")
    .regex(/^\w+$/, "Usa solo lettere non accentate, numeri e underscore")
    // Il backend risponde con un errore generico se il codice esiste già
    .refine(
      (code) => !isDuplicate(code),
      "Esiste già un ruolo con questo codice",
    ),
  description: z.string().trim().min(1, "La descrizione è obbligatoria"),
} satisfies SchemaShape<Omit<RuoloFormValues, "permissions">>);

const resolver = zodResolver(schema);

const initialValues = {
  name: toCode(props.role?.name),
  description: props.role?.description ?? "",
};
if (props.clone && props.role) {
  initialValues.name += "_COPIA";
  initialValues.description += " (copia)";
}

// ── Permessi ────────────────────────────────────────────────────────────
const { data: permissions, isPending, isError } = usePermessi();

const selectedIds = ref<number[]>(
  props.role?.permissions?.map((p) => p.id!) ?? [],
);

const groups = computed(() => {
  const byCategory = new Map<string, PermissionDto[]>();
  for (const permission of permissions.value ?? []) {
    const category = permission.category || "Senza categoria";
    byCategory.set(category, [...(byCategory.get(category) ?? []), permission]);
  }

  return [...byCategory]
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([category, items]) => {
      const ids = items.map((p) => p.id!);
      const selected = ids.filter((id) => selectedIds.value.includes(id));
      return {
        category,
        items,
        ids,
        all: selected.length === ids.length,
        some: selected.length > 0 && selected.length < ids.length,
      };
    });
});

const toggleGroup = (ids: number[], checked: boolean) => {
  const others = selectedIds.value.filter((id) => !ids.includes(id));
  selectedIds.value = checked ? [...others, ...ids] : others;
};

const onFormSubmit = ({ valid, values }: FormSubmitEvent) => {
  if (!valid) return;

  // parse: valori tipizzati e normalizzati (trim)
  const { name: code, description } = schema.parse(values);

  emit("submit", {
    name: toRoleName(code),
    description,
    // Servono sia `id` sia `name`: il backend rifiuta i permessi senza nome
    permissions: (permissions.value ?? [])
      .filter((p) => selectedIds.value.includes(p.id!))
      .map(({ id, name }) => ({ id, name })),
  });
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
    <div class="flex flex-col gap-2 mb-4">
      <Label for="name" class="font-semibold">Codice</Label>
      <InputGroup>
        <InputGroupAddon>{{ ROLE_PREFIX }}</InputGroupAddon>
        <InputText
          id="name"
          name="name"
          class="uppercase"
          autocomplete="off"
          autofocus
          :disabled="isCodeLocked"
          fluid
        />
      </InputGroup>
      <Message
        v-if="$form.name?.invalid"
        severity="error"
        size="small"
        variant="simple"
        >{{ $form.name.error?.message }}</Message
      >
    </div>
    <c-text-field
      id="description"
      name="description"
      label="Descrizione"
      :error="$form.description?.error?.message"
    />
    <div class="flex items-center justify-between mb-2">
      <span class="font-semibold">Permessi</span>
      <span class="text-sm text-surface-500">
        {{ selectedIds.length }} selezionati
      </span>
    </div>
    <Message v-if="isError" severity="error" class="mb-4">
      Impossibile caricare i permessi
    </Message>
    <div v-else-if="isPending" class="flex justify-center py-12">
      <ProgressSpinner />
    </div>
    <div v-else class="flex flex-col gap-6 mb-4 min-h-40 max-h-[calc(90vh-25rem)] overflow-y-auto">
      <div
        v-for="(group, i) in groups"
        :key="group.category"
        role="group"
        :aria-labelledby="`permessi-label-${i}`"
      >
        <div class="flex items-center gap-2 mb-3">
          <Checkbox
            :inputId="`permessi-${i}`"
            :modelValue="group.all"
            :indeterminate="group.some"
            binary
            @update:modelValue="toggleGroup(group.ids, $event)"
          />
          <Label
            :id="`permessi-label-${i}`"
            :for="`permessi-${i}`"
            class="font-semibold capitalize"
          >
            {{ group.category }}
          </Label>
        </div>
        <div class="grid sm:grid-cols-2 gap-x-4 gap-y-2 pl-7">
          <div
            v-for="permission in group.items"
            :key="permission.id"
            class="flex items-start gap-2"
          >
            <Checkbox
              v-model="selectedIds"
              :inputId="`permesso-${permission.id}`"
              :value="permission.id"
            />
            <Label :for="`permesso-${permission.id}`">
              {{ permission.description || permission.name }}
            </Label>
          </div>
        </div>
      </div>
    </div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <!-- Senza l'elenco dei permessi il salvataggio li toglierebbe tutti -->
      <Button
        type="submit"
        :label="isEdit ? 'Salva' : 'Crea ruolo'"
        :disabled="!permissions"
        :loading="loading"
      />
    </div>
  </Form>
</template>
<style scoped></style>
