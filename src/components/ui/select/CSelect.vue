<script setup lang="ts" generic="T">
import type { SelectProps } from "primevue/select";

// Gemello di CTextField per Select: le props di Select restano tipizzate per
// l'autocomplete ma, con @vue-ignore, finiscono in $attrs e vengono inoltrate.
type BaseProps = Omit<
  SelectProps,
  "modelValue" | "labelId" | "inputId" | keyof OwnProps
>;

interface OwnProps {
  /** Id dell'elemento focalizzabile della Select: è quello a cui punta l'etichetta */
  id: string;
  label?: string;
  required?: boolean;
  /** Messaggio di errore: se presente il campo viene mostrato come non valido */
  error?: string | null;
  /** Testo di aiuto sotto il campo */
  hint?: string;
  /** Senza margine inferiore: per campi affiancati in griglie o righe che hanno già un `gap` */
  dense?: boolean;
}

interface Props extends /* @vue-ignore */ BaseProps, OwnProps {}

defineOptions({ inheritAttrs: false });
// Leggere le props tipizzate su SelectProps manda TS in errore (TS2590): si usano solo quelle proprie
const props = defineProps<Props>() as unknown as OwnProps;

const model = defineModel<T>();
const attrs = useAttrs();

const errorId = computed(() => `${props.id}-error`);
const hintId = computed(() => `${props.id}-hint`);

type Pt = Record<string, Record<string, unknown> | undefined>;

const selectProps = computed(() => {
  const pt = (attrs.pt as Pt | undefined) ?? {};
  return {
    ...attrs,
    labelId: props.id,
    invalid: !!props.error,
    fluid: true,
    // Gli attributi ARIA vanno sull'elemento focalizzabile (`label` nel pass-through di Select)
    pt: {
      ...pt,
      label: {
        ...pt.label,
        "aria-required": props.required || undefined,
        "aria-describedby":
          [props.error && errorId.value, props.hint && hintId.value]
            .filter(Boolean)
            .join(" ") || undefined,
      },
    },
  };
});
</script>

<template>
  <div class="c-field" :class="{ 'c-field--dense': dense }">
    <Label v-if="label" :for="id" class="font-semibold"
      >{{ label }}<span v-if="required" class="text-red-500">*</span></Label
    >
    <Select v-bind="selectProps" v-model="model">
      <!-- Inoltra tutti gli slot di Select (option, value, header, ...) -->
      <template v-for="(_, name) in $slots" #[name]="slotProps">
        <slot :name="name" v-bind="slotProps ?? {}" />
      </template>
    </Select>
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
</style>
