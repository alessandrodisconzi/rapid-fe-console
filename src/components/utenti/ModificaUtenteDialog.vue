<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { UserDto } from "@/services/api-schema";
import { type UtenteFormValues } from "./UtenteForm.vue";

// Fornito da <DynamicDialog />; l'utente arriva da dialog.open(..., { data: { user } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const user: UserDto = dialogRef?.value.data.user;

const { mutate: patchUser, isPending: isSaving } = usePatchUser();

const onSubmit = ({ role, ...values }: UtenteFormValues) =>
  patchUser(
    // L'API vuole il ruolo come oggetto e lo cerca per nome
    { id: user.id!, body: { ...values, role: { name: role } } },
    {
      onSuccess: () => {
        sendMessageSuccess("L'utente è stato aggiornato con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <UtenteForm
    :user="user"
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
