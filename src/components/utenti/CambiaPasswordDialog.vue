<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import type { UserDto } from "@/services/api-schema";
import { type PasswordFormValues } from "./PasswordForm.vue";

// Fornito da <DynamicDialog />; l'utente arriva da dialog.open(..., { data: { user } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const user: UserDto = dialogRef?.value.data.user;

const { mutate: resetPassword, isPending: isSaving } = useResetUserPassword();

const onSubmit = ({ password, controlPassword }: PasswordFormValues) =>
  resetPassword(
    { id: user.id!, body: { password, controlPassword } },
    {
      onSuccess: () => {
        sendMessageSuccess("La password è stata aggiornata con successo");
        dialogRef?.value.close();
      },
    },
  );
</script>
<template>
  <PasswordForm
    :loading="isSaving"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
