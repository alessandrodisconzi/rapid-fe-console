<script setup lang="ts">
import type { Component } from "vue";
import type { InputTextProps } from "primevue/inputtext";

// Le props di InputText (tranne quelle gestite qui) restano tipizzate per
// l'autocomplete ma, con @vue-ignore, finiscono in $attrs e vengono inoltrate.
type BaseProps = Omit<InputTextProps, "modelValue" | "id">;

interface Props extends /* @vue-ignore */ BaseProps {
  id: string;
  label?: string;
  /** Messaggio di errore: se presente il campo viene mostrato come non valido */
  error?: string | null;
  /** Icona (componente di @primeicons/vue) mostrata a destra */
  appendIcon?: Component;
}

defineOptions({ inheritAttrs: false });
defineProps<Props>();
defineEmits<{ "click:append": [] }>();

const model = defineModel<string | null>();
</script>

<template>
  <div class="c-text-field">
    <Label v-if="label" :for="id" class="font-semibold">{{ label }}</Label>
    <IconField v-if="appendIcon">
      <InputText
        v-bind="$attrs"
        :id="id"
        v-model="model"
        :invalid="!!error"
        fluid
      />
      <InputIcon class="append-icon" @click="$emit('click:append')">
        <component :is="appendIcon" />
      </InputIcon>
    </IconField>
    <InputText
      v-else
      v-bind="$attrs"
      :id="id"
      v-model="model"
      :invalid="!!error"
      fluid
    />
    <Message v-if="error" severity="error" size="small" variant="simple">{{
      error
    }}</Message>
  </div>
</template>

<style scoped>
.c-text-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.append-icon {
  cursor: pointer;
}
</style>
