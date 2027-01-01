<script setup lang="ts">
import { Eye, EyeSlash, Refresh } from "@primeicons/vue";
import type { FormInstance, FormSubmitEvent } from "@primevue/forms/form";
import { zodResolver } from "@primevue/forms/resolvers/zod";
import { z } from "zod";
import type { ResetPasswordDto } from "@/services/api-schema";

export type PasswordFormValues = ResetPasswordDto & {
  /** Vuota se il form non la richiede */
  currentPassword: string;
};

/** Errori restituiti dal salvataggio, mostrati sotto il rispettivo campo */
export type PasswordFormErrors = Partial<
  Record<"currentPassword" | "password", string>
>;

const props = defineProps<{
  /** Chiede anche la password attuale (cambio della propria password) */
  richiediAttuale?: boolean;
  /** Salvataggio in corso, gestito da chi usa il form */
  loading?: boolean;
  errors?: PasswordFormErrors;
}>();

const emit = defineEmits<{
  (e: "submit", values: PasswordFormValues): void;
  (e: "dismiss"): void;
}>();

// Niente trim: gli spazi non sono ammessi e deve segnalarlo il backend.
// Le altre regole le verifica il backend al salvataggio.
const schema = z
  .object({
    currentPassword: props.richiediAttuale
      ? z.string().min(1, "La password attuale è obbligatoria")
      : z.string(),
    password: z.string().min(1, "La password è obbligatoria"),
    controlPassword: z.string().min(1, "Conferma la password"),
  } satisfies SchemaShape<PasswordFormValues>)
  .refine((v) => v.password === v.controlPassword, {
    path: ["controlPassword"],
    message: "Le password non coincidono",
  });
const resolver = zodResolver(schema);

const initialValues: PasswordFormValues = {
  currentPassword: "",
  password: "",
  controlPassword: "",
};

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
      // In chiaro, così può essere copiata
      viewPassword.value = true;
    },
  });

const onFormSubmit = ({ valid, values }: FormSubmitEvent) => {
  if (!valid) return;
  emit("submit", schema.parse({ ...initialValues, ...values }));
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
    <!-- Sempre nascosta: l'icona mostra solo la nuova password -->
    <c-text-field
      v-if="richiediAttuale"
      id="currentPassword"
      name="currentPassword"
      label="Password attuale"
      type="password"
      autocomplete="current-password"
      autofocus
      :error="$form.currentPassword?.error?.message ?? errors?.currentPassword"
    />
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
      :autofocus="!richiediAttuale"
      :appendIcon="passwordIcon"
      @click:append="toggleViewPassword"
      :error="$form.password?.error?.message ?? errors?.password"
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
      <Button severity="secondary" @click="emit('dismiss')">Annulla</Button>
      <Button type="submit" label="Salva" :loading="loading" />
    </div>
  </Form>
</template>
<style scoped></style>
