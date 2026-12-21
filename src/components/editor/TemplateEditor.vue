<script setup lang="ts">
import type { Component } from "vue";
import { EditorContent, useEditor } from "@tiptap/vue-3";
import {
  AlignCenter,
  AlignJustify,
  AlignLeft,
  AlignRight,
  ArrowUTurnUpLeft,
  ArrowUTurnUpRight,
  BlockQuote,
  Bold,
  Code,
  Compress,
  Eraser,
  Expand,
  Highlighter,
  HorizontalRule,
  Image,
  Indent,
  Italic,
  Link,
  List,
  ListOl,
  Outdent,
  Strikethrough,
  Subscript,
  Superscript,
  Table,
  TextColor,
  Underline,
} from "@primeicons/vue";
import type { MenuItem } from "primevue/menuitem";
import type { DictionaryDto } from "@/services/api-schema";
import {
  createTemplateExtensions,
  FONT_FAMILIES,
  FONT_SIZES,
} from "./extensions";

const props = withDefaults(
  defineProps<{
    /** Campi dinamici inseribili nel testo (`valore` è il segnaposto `{{chiave}}`) */
    fields?: DictionaryDto[];
    placeholder?: string;
  }>(),
  { fields: () => [], placeholder: "Scrivi il contenuto del template..." },
);

/** HTML del template */
const modelValue = defineModel<string>({ default: "" });

const editor = useEditor({
  content: modelValue.value,
  extensions: createTemplateExtensions(props.placeholder),
  onUpdate: ({ editor }) => {
    modelValue.value = editor.isEmpty ? "" : editor.getHTML();
  },
});

// Aggiorna l'editor solo se il valore cambia dall'esterno (es. caricamento del template)
watch(modelValue, (html) => {
  const e = editor.value;
  if (!e || html === e.getHTML() || (html === "" && e.isEmpty)) return;
  e.commands.setContent(html, { emitUpdate: false });
});

const chain = () => editor.value!.chain().focus();
const isActive = (name: string, attrs?: Record<string, unknown>) =>
  editor.value?.isActive(name, attrs) ?? false;
const isAligned = (textAlign: string) =>
  editor.value?.isActive({ textAlign }) ?? false;

// ── Pulsanti ────────────────────────────────────────────────────────────
type ToolbarButton = {
  icon: Component;
  tooltip: string;
  action: () => unknown;
  active?: () => boolean;
  disabled?: () => boolean;
};

const groups: ToolbarButton[][] = [
  [
    {
      icon: ArrowUTurnUpLeft,
      tooltip: "Annulla",
      action: () => chain().undo().run(),
      disabled: () => !editor.value?.can().undo(),
    },
    {
      icon: ArrowUTurnUpRight,
      tooltip: "Ripristina",
      action: () => chain().redo().run(),
      disabled: () => !editor.value?.can().redo(),
    },
  ],
  [
    {
      icon: Bold,
      tooltip: "Grassetto",
      action: () => chain().toggleBold().run(),
      active: () => isActive("bold"),
    },
    {
      icon: Italic,
      tooltip: "Corsivo",
      action: () => chain().toggleItalic().run(),
      active: () => isActive("italic"),
    },
    {
      icon: Underline,
      tooltip: "Sottolineato",
      action: () => chain().toggleUnderline().run(),
      active: () => isActive("underline"),
    },
    {
      icon: Strikethrough,
      tooltip: "Barrato",
      action: () => chain().toggleStrike().run(),
      active: () => isActive("strike"),
    },
    {
      icon: Subscript,
      tooltip: "Pedice",
      action: () => chain().toggleSubscript().run(),
      active: () => isActive("subscript"),
    },
    {
      icon: Superscript,
      tooltip: "Apice",
      action: () => chain().toggleSuperscript().run(),
      active: () => isActive("superscript"),
    },
  ],
  [
    {
      icon: AlignLeft,
      tooltip: "Allinea a sinistra",
      action: () => chain().setTextAlign("left").run(),
      active: () => isAligned("left"),
    },
    {
      icon: AlignCenter,
      tooltip: "Centra",
      action: () => chain().setTextAlign("center").run(),
      active: () => isAligned("center"),
    },
    {
      icon: AlignRight,
      tooltip: "Allinea a destra",
      action: () => chain().setTextAlign("right").run(),
      active: () => isAligned("right"),
    },
    {
      icon: AlignJustify,
      tooltip: "Giustifica",
      action: () => chain().setTextAlign("justify").run(),
      active: () => isAligned("justify"),
    },
  ],
  [
    {
      icon: List,
      tooltip: "Elenco puntato",
      action: () => chain().toggleBulletList().run(),
      active: () => isActive("bulletList"),
    },
    {
      icon: ListOl,
      tooltip: "Elenco numerato",
      action: () => chain().toggleOrderedList().run(),
      active: () => isActive("orderedList"),
    },
    {
      icon: Indent,
      tooltip: "Aumenta rientro",
      action: () => chain().sinkListItem("listItem").run(),
      disabled: () => !editor.value?.can().sinkListItem("listItem"),
    },
    {
      icon: Outdent,
      tooltip: "Riduci rientro",
      action: () => chain().liftListItem("listItem").run(),
      disabled: () => !editor.value?.can().liftListItem("listItem"),
    },
    {
      icon: BlockQuote,
      tooltip: "Citazione",
      action: () => chain().toggleBlockquote().run(),
      active: () => isActive("blockquote"),
    },
    {
      icon: HorizontalRule,
      tooltip: "Linea orizzontale",
      action: () => chain().setHorizontalRule().run(),
    },
  ],
];

// ── Selettori di blocco e carattere ─────────────────────────────────────
const HEADINGS = [
  { label: "Paragrafo", value: 0 },
  ...([1, 2, 3, 4] as const).map((level) => ({
    label: `Intestazione ${level}`,
    value: level,
  })),
];

const heading = computed({
  get: () =>
    HEADINGS.find((h) => h.value && isActive("heading", { level: h.value }))
      ?.value ?? 0,
  set: (level) =>
    level
      ? chain()
          .setHeading({ level: level as 1 | 2 | 3 | 4 })
          .run()
      : chain().setParagraph().run(),
});

const textStyle = () => editor.value?.getAttributes("textStyle") ?? {};

const fontFamily = computed({
  get: () => (textStyle().fontFamily as string | undefined) ?? "",
  set: (value) =>
    value
      ? chain().setFontFamily(value).run()
      : chain().unsetFontFamily().run(),
});

const fontSize = computed({
  get: () => (textStyle().fontSize as string | undefined) ?? null,
  set: (value) =>
    value ? chain().setFontSize(value).run() : chain().unsetFontSize().run(),
});

// ── Colori ──────────────────────────────────────────────────────────────
const COLORS = [
  "#000000",
  "#434343",
  "#666666",
  "#999999",
  "#cccccc",
  "#ffffff",
  "#c0392b",
  "#e67e22",
  "#f1c40f",
  "#27ae60",
  "#2980b9",
  "#8e44ad",
  "#f8d7da",
  "#fde2c8",
  "#fff3bf",
  "#d4edda",
  "#d6eaf8",
  "#e8daef",
];

const colorPopover = ref();
const colorMode = ref<"text" | "highlight">("text");

const openColors = (event: Event, mode: "text" | "highlight") => {
  colorMode.value = mode;
  colorPopover.value.toggle(event);
};

const applyColor = (color?: string) => {
  if (colorMode.value === "text") {
    if (color) chain().setColor(color).run();
    else chain().unsetColor().run();
  } else {
    if (color) chain().setHighlight({ color }).run();
    else chain().unsetHighlight().run();
  }
  colorPopover.value.hide();
};

// ── Link ────────────────────────────────────────────────────────────────
const linkPopover = ref();
const linkUrl = ref("");

const openLink = (event: Event) => {
  linkUrl.value = (editor.value?.getAttributes("link").href as string) ?? "";
  linkPopover.value.toggle(event);
};

const applyLink = () => {
  const href = linkUrl.value.trim();
  if (href) chain().extendMarkRange("link").setLink({ href }).run();
  else chain().extendMarkRange("link").unsetLink().run();
  linkPopover.value.hide();
};

const removeLink = () => {
  chain().extendMarkRange("link").unsetLink().run();
  linkPopover.value.hide();
};

// ── Immagini ────────────────────────────────────────────────────────────
const imageInput = ref<HTMLInputElement>();

const readAsDataUrl = (file: File) =>
  new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(reader.result as string);
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(file);
  });

const onImageSelected = async (event: Event) => {
  const input = event.target as HTMLInputElement;
  const file = input.files?.[0];
  input.value = "";
  if (!file) return;
  chain()
    .setImage({ src: await readAsDataUrl(file), alt: file.name })
    .run();
};

// ── Tabelle ─────────────────────────────────────────────────────────────
const tableMenu = ref();
const can = () => editor.value?.can();

const tableItems = computed<MenuItem[]>(() => [
  {
    label: "Inserisci tabella",
    command: () =>
      chain().insertTable({ rows: 3, cols: 3, withHeaderRow: true }).run(),
  },
  { separator: true },
  {
    label: "Aggiungi colonna prima",
    disabled: !can()?.addColumnBefore(),
    command: () => chain().addColumnBefore().run(),
  },
  {
    label: "Aggiungi colonna dopo",
    disabled: !can()?.addColumnAfter(),
    command: () => chain().addColumnAfter().run(),
  },
  {
    label: "Elimina colonna",
    disabled: !can()?.deleteColumn(),
    command: () => chain().deleteColumn().run(),
  },
  { separator: true },
  {
    label: "Aggiungi riga prima",
    disabled: !can()?.addRowBefore(),
    command: () => chain().addRowBefore().run(),
  },
  {
    label: "Aggiungi riga dopo",
    disabled: !can()?.addRowAfter(),
    command: () => chain().addRowAfter().run(),
  },
  {
    label: "Elimina riga",
    disabled: !can()?.deleteRow(),
    command: () => chain().deleteRow().run(),
  },
  { separator: true },
  {
    label: "Unisci o dividi celle",
    disabled: !can()?.mergeOrSplit(),
    command: () => chain().mergeOrSplit().run(),
  },
  {
    label: "Riga di intestazione",
    disabled: !can()?.toggleHeaderRow(),
    command: () => chain().toggleHeaderRow().run(),
  },
  {
    label: "Elimina tabella",
    disabled: !can()?.deleteTable(),
    command: () => chain().deleteTable().run(),
  },
]);

// ── Campi dinamici ──────────────────────────────────────────────────────
const fieldsPopover = ref();

const insertField = (field?: DictionaryDto) => {
  if (!field?.valore) return;
  chain().insertContent(field.valore).run();
  fieldsPopover.value.hide();
};

// ── Schermo intero ──────────────────────────────────────────────────────
const root = ref<HTMLElement>();
const { isFullscreen, toggle: toggleFullscreen } = useFullscreen(root);

const characters = computed(
  () => editor.value?.storage.characterCount.characters() ?? 0,
);
const words = computed(() => editor.value?.storage.characterCount.words() ?? 0);

defineExpose({ editor });
</script>

<template>
  <div
    ref="root"
    class="template-editor flex flex-col overflow-hidden rounded-border border border-surface bg-surface-0 dark:bg-surface-900"
    :class="{ 'is-fullscreen': isFullscreen }"
  >
    <div
      v-if="editor"
      class="flex flex-wrap items-center gap-1 border-b border-surface p-1"
    >
      <Select
        v-model="heading"
        :options="HEADINGS"
        optionLabel="label"
        optionValue="value"
        size="small"
        class="w-40"
        v-tooltip.top="'Stile paragrafo'"
      />
      <Select
        v-model="fontFamily"
        :options="FONT_FAMILIES"
        optionLabel="label"
        optionValue="value"
        size="small"
        class="w-40"
        v-tooltip.top="'Tipo carattere'"
      />
      <Select
        v-model="fontSize"
        :options="FONT_SIZES"
        placeholder="Dim."
        showClear
        size="small"
        class="w-28"
        v-tooltip.top="'Dimensione carattere'"
      />
      <Divider layout="vertical" class="mx-1!" />

      <template v-for="(group, i) in groups" :key="i">
        <Button
          v-for="b in group"
          :key="b.tooltip"
          iconOnly
          size="small"
          severity="secondary"
          :variant="b.active?.() ? undefined : 'text'"
          :disabled="b.disabled?.()"
          :aria-label="b.tooltip"
          v-tooltip.top="b.tooltip"
          @click="b.action"
        >
          <component :is="b.icon" />
        </Button>
        <Button
          v-if="i === 1"
          iconOnly
          size="small"
          severity="secondary"
          variant="text"
          aria-label="Colore testo"
          v-tooltip.top="'Colore testo'"
          @click="openColors($event, 'text')"
        >
          <TextColor />
        </Button>
        <Button
          v-if="i === 1"
          iconOnly
          size="small"
          severity="secondary"
          :variant="isActive('highlight') ? undefined : 'text'"
          aria-label="Evidenzia"
          v-tooltip.top="'Evidenzia'"
          @click="openColors($event, 'highlight')"
        >
          <Highlighter />
        </Button>
        <Divider layout="vertical" class="mx-1!" />
      </template>

      <Button
        iconOnly
        size="small"
        severity="secondary"
        :variant="isActive('link') ? undefined : 'text'"
        aria-label="Collegamento"
        v-tooltip.top="'Collegamento'"
        @click="openLink"
      >
        <Link />
      </Button>
      <Button
        iconOnly
        size="small"
        severity="secondary"
        variant="text"
        aria-label="Immagine"
        v-tooltip.top="'Immagine'"
        @click="imageInput?.click()"
      >
        <Image />
      </Button>
      <Button
        iconOnly
        size="small"
        severity="secondary"
        :variant="isActive('table') ? undefined : 'text'"
        aria-label="Tabella"
        aria-haspopup="true"
        v-tooltip.top="'Tabella'"
        @click="tableMenu.toggle($event)"
      >
        <Table />
      </Button>
      <Button
        iconOnly
        size="small"
        severity="secondary"
        variant="text"
        aria-label="Rimuovi formattazione"
        v-tooltip.top="'Rimuovi formattazione'"
        @click="chain().unsetAllMarks().clearNodes().run()"
      >
        <Eraser />
      </Button>
      <Divider layout="vertical" class="mx-1!" />

      <Button
        size="small"
        severity="secondary"
        variant="text"
        :disabled="!fields.length"
        v-tooltip.top="'Inserisci un campo dinamico'"
        @click="fieldsPopover.toggle($event)"
      >
        <Code />
        Campi dinamici
      </Button>

      <Button
        class="ml-auto"
        iconOnly
        size="small"
        severity="secondary"
        variant="text"
        :aria-label="isFullscreen ? 'Esci da schermo intero' : 'Schermo intero'"
        v-tooltip.top="isFullscreen ? 'Esci da schermo intero' : 'Schermo intero'"
        @click="toggleFullscreen()"
      >
        <Compress v-if="isFullscreen" />
        <Expand v-else />
      </Button>
    </div>

    <EditorContent :editor="editor" class="template-editor-content flex-1 overflow-auto" />

    <div
      class="flex justify-end gap-4 border-t border-surface px-3 py-1 text-xs text-muted-color"
    >
      <span>Parole: {{ words }}</span>
      <span>Caratteri: {{ characters }}</span>
    </div>

    <input
      ref="imageInput"
      type="file"
      accept="image/*"
      class="hidden"
      @change="onImageSelected"
    />

    <Popover ref="colorPopover">
      <div class="grid grid-cols-6 gap-1">
        <button
          v-for="color in COLORS"
          :key="color"
          type="button"
          class="size-6 cursor-pointer rounded border border-surface"
          :style="{ backgroundColor: color }"
          :aria-label="color"
          @click="applyColor(color)"
        />
      </div>
      <div class="mt-2 flex items-center justify-between gap-2">
        <input
          type="color"
          class="h-8 w-12 cursor-pointer"
          aria-label="Colore personalizzato"
          @change="applyColor(($event.target as HTMLInputElement).value)"
        />
        <Button
          size="small"
          severity="secondary"
          variant="text"
          label="Rimuovi"
          @click="applyColor()"
        />
      </div>
    </Popover>

    <Popover ref="linkPopover">
      <form class="flex items-center gap-2" @submit.prevent="applyLink">
        <InputText
          v-model="linkUrl"
          size="small"
          placeholder="https://..."
          class="w-72"
          autofocus
        />
        <Button type="submit" size="small" label="Applica" />
        <Button
          v-if="isActive('link')"
          size="small"
          severity="secondary"
          variant="text"
          label="Rimuovi"
          @click="removeLink"
        />
      </form>
    </Popover>

    <Menu ref="tableMenu" :model="tableItems" popup />

    <Popover ref="fieldsPopover">
      <Listbox
        :options="fields"
        optionLabel="descrizione"
        filter
        filterPlaceholder="Cerca campo"
        class="w-80"
        listStyle="max-height: 18rem"
        @update:modelValue="insertField"
      >
        <template #option="{ option }">
          <div class="flex w-full flex-col">
            <span>{{ option.descrizione }}</span>
            <span class="font-mono text-xs text-muted-color">
              {{ option.valore }}
            </span>
          </div>
        </template>
      </Listbox>
    </Popover>
  </div>
</template>

<style>
.template-editor.is-fullscreen {
  border-radius: 0;
}

.template-editor-content .tiptap {
  min-height: 100%;
  padding: 1rem 1.25rem;
  outline: none;
}

.template-editor-content .tiptap p {
  margin: 0 0 0.75rem;
  line-height: 1.5;
}

.template-editor-content .tiptap h1 {
  font-size: 2em;
  font-weight: 700;
  margin: 0 0 0.75rem;
}
.template-editor-content .tiptap h2 {
  font-size: 1.5em;
  font-weight: 700;
  margin: 0 0 0.75rem;
}
.template-editor-content .tiptap h3 {
  font-size: 1.25em;
  font-weight: 600;
  margin: 0 0 0.5rem;
}
.template-editor-content .tiptap h4 {
  font-size: 1.1em;
  font-weight: 600;
  margin: 0 0 0.5rem;
}

.template-editor-content .tiptap ul {
  list-style: disc;
  padding-left: 1.5rem;
}
.template-editor-content .tiptap ol {
  list-style: decimal;
  padding-left: 1.5rem;
}

.template-editor-content .tiptap blockquote {
  border-left: 3px solid var(--p-content-border-color);
  padding-left: 1rem;
  margin: 0 0 0.75rem;
}

.template-editor-content .tiptap hr {
  border: none;
  border-top: 1px solid var(--p-content-border-color);
  margin: 1rem 0;
}

.template-editor-content .tiptap a {
  color: var(--p-primary-color);
  text-decoration: underline;
}

.template-editor-content .tiptap img {
  max-width: 100%;
  height: auto;
}
.template-editor-content .tiptap img.ProseMirror-selectednode,
.template-editor-content
  .tiptap
  [data-resize-container].ProseMirror-selectednode
  img {
  outline: 2px solid var(--p-primary-color);
}

/* Maniglie di ridimensionamento delle immagini: visibili al passaggio del mouse o con l'immagine selezionata */
.template-editor-content .tiptap [data-resize-wrapper] {
  max-width: 100%;
}
.template-editor-content .tiptap [data-resize-handle] {
  z-index: 1;
  width: 10px;
  height: 10px;
  border: 2px solid var(--p-primary-color);
  border-radius: 2px;
  background: var(--p-content-background);
  opacity: 0;
  transition: opacity 0.15s;
}
.template-editor-content .tiptap [data-resize-container]:hover [data-resize-handle],
.template-editor-content
  .tiptap
  [data-resize-container].ProseMirror-selectednode
  [data-resize-handle],
.template-editor-content .tiptap [data-resize-state="true"] [data-resize-handle] {
  opacity: 1;
}
.template-editor-content .tiptap [data-resize-handle="top-left"] {
  margin: -5px 0 0 -5px;
  cursor: nwse-resize;
}
.template-editor-content .tiptap [data-resize-handle="top-right"] {
  margin: -5px -5px 0 0;
  cursor: nesw-resize;
}
.template-editor-content .tiptap [data-resize-handle="bottom-left"] {
  margin: 0 0 -5px -5px;
  cursor: nesw-resize;
}
.template-editor-content .tiptap [data-resize-handle="bottom-right"] {
  margin: 0 -5px -5px 0;
  cursor: nwse-resize;
}

.template-editor-content .tiptap table {
  border-collapse: collapse;
  table-layout: fixed;
  width: 100%;
  margin: 0 0 0.75rem;
  overflow: hidden;
}
.template-editor-content .tiptap td,
.template-editor-content .tiptap th {
  position: relative;
  min-width: 1em;
  border: 1px solid var(--p-content-border-color);
  padding: 0.25rem 0.5rem;
  vertical-align: top;
}
.template-editor-content .tiptap th {
  font-weight: 600;
  text-align: left;
  background: var(--p-content-hover-background);
}
.template-editor-content .tiptap td > p,
.template-editor-content .tiptap th > p {
  margin: 0;
}
.template-editor-content .tiptap .selectedCell::after {
  content: "";
  position: absolute;
  inset: 0;
  pointer-events: none;
  background: color-mix(in srgb, var(--p-primary-color) 15%, transparent);
}
.template-editor-content .tiptap .column-resize-handle {
  position: absolute;
  top: 0;
  right: -2px;
  bottom: -2px;
  width: 4px;
  pointer-events: none;
  background: var(--p-primary-color);
}
.template-editor-content .tiptap.resize-cursor {
  cursor: col-resize;
}

.template-editor-content .tiptap p.is-editor-empty:first-child::before {
  content: attr(data-placeholder);
  float: left;
  height: 0;
  pointer-events: none;
  color: var(--p-text-muted-color);
}

.template-editor-content .template-placeholder {
  border-radius: 4px;
  padding: 0 2px;
  font-family: ui-monospace, monospace;
  font-size: 0.9em;
  color: var(--p-primary-color);
  background: color-mix(in srgb, var(--p-primary-color) 12%, transparent);
}
</style>
