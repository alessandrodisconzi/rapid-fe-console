<script setup lang="ts">
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import {
  type PasswordFormErrors,
  type PasswordFormValues,
} from "@/components/utenti/PasswordForm.vue";
import { ApiError } from "@/services/_shared/unwrap";

const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");

const { data: me } = useCurrentUser();
const { mutate: changePassword, isPending: isSaving } = useChangeMyPassword();

const errors = ref<PasswordFormErrors>({});

const onSubmit = (values: PasswordFormValues) => {
  if (!me.value?.username) return;
  errors.value = {};
  changePassword(
    { username: me.value.username, ...values },
    {
      onSuccess: () => {
        sendMessageSuccess("La tua password è stata aggiornata");
        dialogRef?.value.close();
      },
      onError: (error) => {
        if (error instanceof PasswordAttualeErrataError)
          errors.value = {
            currentPassword:
              "Password non corretta. Dopo troppi tentativi errati l'account viene bloccato.",
          };
        else if (error instanceof ApiError && error.status === 400)
          errors.value = {
            password: "La password non rispetta le regole indicate sotto",
          };
      },
    },
  );
};
</script>
<template>
  <PasswordForm
    richiediAttuale
    :loading="isSaving"
    :errors="errors"
    @submit="onSubmit"
    @dismiss="dialogRef?.close()"
  />
</template>
<style scoped></style>
