<script setup lang="ts">
import type { FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { RegistrationRequest, UserDto } from "@/services/api-schema";

/** Valori validati del form; `role` è il nome del ruolo (es. ROLE_USER) */
export type UtenteFormValues = Required<
  Pick<RegistrationRequest, "name" | "lastName" | "username" | "email" | "role">
>;

const props = defineProps<{
  /** Utente da modificare; se assente il form è in creazione */
  user?: UserDto;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
}>();

const emit = defineEmits<{
  (e: "submit", values: UtenteFormValues): void;
  (e: "dismiss"): void;
}>();

const schema = z.object({
  name: z.string().trim().min(1, "Il nome è obbligatorio"),
  lastName: z.string().trim().min(1, "Il cognome è obbligatorio"),
  username: z.string().trim().min(1, "Lo username è obbligatorio"),
  email: z
    .string()
    .trim()
    .min(1, "L'email è obbligatoria")
    .pipe(z.email("Email non valida")),
  role: z.string({ error: "Seleziona un ruolo" }),
} satisfies SchemaShape<UtenteFormValues>);

const resolver = zodResolver(schema);

const initialValues = {
  name: props.user?.name ?? "",
  lastName: props.user?.lastName ?? "",
  username: props.user?.username ?? "",
  email: props.user?.email ?? "",
  role: props.user?.role?.name,
};

const { data: roles, isPending: isLoadingRoles } = useRoles();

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
      id="name"
      name="name"
      label="Nome"
      autofocus
      :error="$form.name?.error?.message"
    />
    <c-text-field
      id="lastName"
      name="lastName"
      label="Cognome"
      :error="$form.lastName?.error?.message"
    />
    <c-text-field
      id="username"
      name="username"
      label="Username"
      :error="$form.username?.error?.message"
    />
    <c-text-field
      id="email"
      name="email"
      label="Email"
      :error="$form.email?.error?.message"
    />
    <div class="flex flex-col gap-2 mb-4">
      <Label for="role" class="font-semibold">Ruolo</Label>
      <Select
        labelId="role"
        name="role"
        :options="roles"
        optionLabel="description"
        optionValue="name"
        :loading="isLoadingRoles"
        fluid
      />
      <Message
        v-if="$form.role?.invalid"
        severity="error"
        size="small"
        variant="simple"
        >{{ $form.role.error?.message }}</Message
      >
    </div>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button
        type="submit"
        :label="user ? 'Salva' : 'Crea utente'"
        :loading="loading"
      />
    </div>
  </Form>
</template>
<style scoped></style>
