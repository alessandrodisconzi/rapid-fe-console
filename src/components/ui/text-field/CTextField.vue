<script setup lang="ts">
import type { Component } from "vue";
import type { InputTextProps } from "primevue/inputtext";

// Le props di InputText (tranne quelle gestite qui) restano tipizzate per
// l'autocomplete ma, con @vue-ignore, finiscono in $attrs e vengono inoltrate.
type BaseProps = Omit<InputTextProps, "modelValue" | keyof OwnProps>;

interface OwnProps {
  id: string;
  label?: string;
  required?: boolean;
  /** Messaggio di errore: se presente il campo viene mostrato come non valido */
  error?: string | null;
  /** Testo di aiuto sotto il campo */
  hint?: string;
  /** Testo fisso prima del campo (es. un prefisso del codice) */
  prefix?: string;
  /** Icona (componente di @primeicons/vue) mostrata a destra */
  appendIcon?: Component;
  /** Senza margine inferiore: per campi affiancati in griglie o righe che hanno già un `gap` */
  dense?: boolean;
}

interface Props extends /* @vue-ignore */ BaseProps, OwnProps {}

defineOptions({ inheritAttrs: false });
// Leggere le props tipizzate su InputTextProps manda TS in errore (TS2590): si usano solo quelle proprie
const props = defineProps<Props>() as unknown as OwnProps;
defineEmits<{ "click:append": [] }>();

const model = defineModel<string | null>();
const attrs = useAttrs();

const errorId = computed(() => `${props.id}-error`);
const hintId = computed(() => `${props.id}-hint`);

const inputProps = computed(() => ({
  ...attrs,
  id: props.id,
  invalid: !!props.error,
  fluid: true,
  "aria-required": props.required || undefined,
  // Gli screen reader leggono errore e aiuto insieme al campo
  "aria-describedby":
    [props.error && errorId.value, props.hint && hintId.value]
      .filter(Boolean)
      .join(" ") || undefined,
}));
</script>

<template>
  <div class="c-field" :class="{ 'c-field--dense': dense }">
    <Label v-if="label" :for="id" class="font-semibold"
      >{{ label }}<span v-if="required" class="text-red-500">*</span></Label
    >
    <InputGroup v-if="prefix">
      <InputGroupAddon>{{ prefix }}</InputGroupAddon>
      <InputText v-bind="inputProps" v-model="model" />
    </InputGroup>
    <IconField v-else-if="appendIcon">
      <InputText v-bind="inputProps" v-model="model" />
      <InputIcon class="append-icon" @click="$emit('click:append')">
        <component :is="appendIcon" />
      </InputIcon>
    </IconField>
    <InputText v-else v-bind="inputProps" v-model="model" />
    <small v-if="hint" :id="hintId" class="text-muted-color">{{ hint }}</small>
    <Message
      v-if="error"
      :id="errorId"
      severity="error"
      size="small"
      variant="simple"
      >{{ error }}</Message
    >
  </div>
</template>

<style scoped>
.c-field {
  display: flex;
  flex-direction: column;
  gap: 0.5rem;
  margin-bottom: 1rem;
}
.c-field--dense {
  margin-bottom: 0;
}
.append-icon {
  cursor: pointer;
}
</style>
