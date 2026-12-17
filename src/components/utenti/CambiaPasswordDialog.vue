<script setup lang="ts">
import { Eye, EyeSlash, Refresh } from "@primeicons/vue";
import type { FormInstance, FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import type { DynamicDialogInstance } from "primevue/dynamicdialogoptions";
import type { Ref } from "vue";
import { z } from "zod";
import type { ResetPasswordDto, UserDto } from "@/services/api-schema";

// Fornito da <DynamicDialog />; l'utente arriva da dialog.open(..., { data: { user } })
const dialogRef = inject<Ref<DynamicDialogInstance>>("dialogRef");
const user: UserDto = dialogRef?.value.data.user;

// Niente trim: gli spazi non sono ammessi e deve segnalarlo il backend.
// Le altre regole le verifica il backend al salvataggio.
const schema = z
  .object({
    password: z.string().min(1, "La password è obbligatoria"),
    controlPassword: z.string().min(1, "Conferma la password"),
  } satisfies SchemaShape<ResetPasswordDto>)
  .refine((v) => v.password === v.controlPassword, {
    path: ["controlPassword"],
    message: "Le password non coincidono",
  });
const resolver = zodResolver(schema);

const initialValues: ResetPasswordDto = { password: "", controlPassword: "" };

const formRef = ref<FormInstance>();

const viewPassword = ref(false);
const passwordType = computed(() => (viewPassword.value ? "text" : "password"));
const passwordIcon = computed(() => (viewPassword.value ? EyeSlash : Eye));
const toggleViewPassword = () => (viewPassword.value = !viewPassword.value);

const { data: rules } = usePasswordRules();

const { mutate: generatePassword, isPending: isGenerating } =
  useGeneratePassword();

const onGenerate = () =>
  generatePassword(undefined, {
    onSuccess: (password) => {
      formRef.value?.setValues({ password, controlPassword: password });
      // In chiaro, così può essere copiata e comunicata all'utente
      viewPassword.value = true;
    },
  });

const { mutate: resetPassword, isPending: isSaving } = useResetUserPassword();

const onFormSubmit = ({ valid, values }: FormSubmitEvent) => {
  if (!valid) return;

  resetPassword(
    { id: user.id!, body: schema.parse(values) },
    {
      onSuccess: () => {
        sendMessageSuccess("La password è stata aggiornata con successo");
        dialogRef?.value.close();
      },
    },
  );
};
</script>
<template>
  <Form
    ref="formRef"
    v-slot="$form"
    :resolver="resolver"
    :initialValues="initialValues"
    @submit="onFormSubmit"
    class="flex flex-col w-full"
  >
    <Button
      severity="secondary"
      class="mb-4"
      :loading="isGenerating"
      @click="onGenerate"
    >
      <Refresh />
      Genera password
    </Button>
    <c-text-field
      id="password"
      name="password"
      label="Nuova password"
      :type="passwordType"
      autocomplete="new-password"
      autofocus
      :appendIcon="passwordIcon"
      @click:append="toggleViewPassword"
      :error="$form.password?.error?.message"
    />
    <c-text-field
      id="controlPassword"
      name="controlPassword"
      label="Conferma nuova password"
      :type="passwordType"
      autocomplete="new-password"
      :appendIcon="passwordIcon"
      @click:append="toggleViewPassword"
      :error="$form.controlPassword?.error?.message"
    />
    <ul v-if="rules?.length" class="mb-4 text-sm text-surface-500">
      <!-- Il backend indenta con spazi le sotto-regole -->
      <li
        v-for="rule in rules"
        :key="rule"
        :class="{ 'pl-4': rule.startsWith(' ') }"
      >
        {{ rule.trim() }}
      </li>
    </ul>
    <div class="flex justify-end gap-2">
      <Button severity="secondary" @click="dialogRef?.close()">Cancel</Button>
      <Button type="submit" label="Salva" :loading="isSaving" />
    </div>
  </Form>
</template>
<style scoped></style>
