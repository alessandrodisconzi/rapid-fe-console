<script setup lang="ts">
import type { AuthenticationRequest } from "@/services/api-schema";
import Eye from "@primeicons/vue/eye";
import EyeSlash from "@primeicons/vue/eye-slash";

const isPending = ref(false);
const submitted = ref(false);

const credentials = reactive<AuthenticationRequest>({
  username: "",
  password: "",
});

const required = (v: string | null | undefined) =>
  v ? null : "Campo obbligatorio";

const errors = computed(() => ({
  username: submitted.value ? required(credentials.username) : null,
  password: submitted.value ? required(credentials.password) : null,
}));

const valid = computed(
  () => !required(credentials.username) && !required(credentials.password),
);

const { login } = useAuthentication();

const onSubmit = async () => {
  submitted.value = true;
  if (!valid.value) return;
  isPending.value = true;
  try {
    await login(credentials);
  } finally {
    isPending.value = false;
  }
};

const viewPassword = ref(false);
const passwordIcon = computed(() => (viewPassword.value ? EyeSlash : Eye));
const passwordType = computed(() => (viewPassword.value ? "text" : "password"));
const toggleEyePassword = () => (viewPassword.value = !viewPassword.value);
</script>
<template>
  <!-- <img src="@/assets/trama.svg" alt="sfondo" class="illustration" /> -->
  <!-- <div class="background"></div> -->
  <Card class="login-card">
    <template #header>
      <div class="flex items-center justify-center mt-5 gap-3">
        <div
          class="flex size-8 items-center justify-center rounded-md bg-linear-to-br from-primary-500 to-primary-600 text-white text-sm font-bold leading-none"
        >
          R
        </div>
        <div class="font-semibold">Rapid Console</div>
      </div>
    </template>
    <template #content>
      <form novalidate @submit.prevent="onSubmit">
        <c-text-field
          id="username"
          label="Username"
          v-model="credentials.username"
          autofocus
          :error="errors.username"
        />
        <c-text-field
          id="password"
          label="Password"
          v-model="credentials.password"
          :type="passwordType"
          autocomplete="on"
          :error="errors.password"
          :append-icon="passwordIcon"
          @click:append="toggleEyePassword"
        />
        <Button type="submit" label="Login" fluid :loading="isPending" />
        <RouterLink to="/login/recover-password" custom v-slot="{ navigate }">
          <Button
            label="Recupera password"
            text
            fluid
            class="mt-2"
            @click="navigate"
          />
        </RouterLink>
      </form>
    </template>
  </Card>
</template>
<style scoped>
.login-card {
  width: 400px;
  max-width: 100%;
  margin: 3rem auto 0;
}
.mt-2 {
  margin-top: 0.5rem;
}

/* .background {
  position: fixed;
  top: 0;
  left: 0;
  z-index: -1;
  width: 100%;
  height: 100%;
  background-image: url("@/assets/trama.svg");

} */
</style>
<route lang="yaml">
meta:
  layout: public
</route>
