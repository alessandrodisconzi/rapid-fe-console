import { Extension, type Extensions } from "@tiptap/core";
import StarterKit from "@tiptap/starter-kit";
import { TextStyleKit } from "@tiptap/extension-text-style";
import Highlight from "@tiptap/extension-highlight";
import TextAlign from "@tiptap/extension-text-align";
import { TableKit } from "@tiptap/extension-table";
import Image from "@tiptap/extension-image";
import Subscript from "@tiptap/extension-subscript";
import Superscript from "@tiptap/extension-superscript";
import { CharacterCount, Placeholder } from "@tiptap/extensions";
import { Plugin, PluginKey } from "@tiptap/pm/state";
import { Decoration, DecorationSet } from "@tiptap/pm/view";
import type { Node as PmNode } from "@tiptap/pm/model";

/** Segnaposto sostituiti dal backend in fase di generazione: `{{chiave}}` */
const PLACEHOLDER_REGEX = /\{\{[^{}]+\}\}/g;

const decoratePlaceholders = (doc: PmNode) => {
  const decorations: Decoration[] = [];
  doc.descendants((node, pos) => {
    if (!node.isText || !node.text) return;
    for (const match of node.text.matchAll(PLACEHOLDER_REGEX)) {
      const from = pos + match.index;
      decorations.push(
        Decoration.inline(from, from + match[0].length, {
          class: "template-placeholder",
        }),
      );
    }
  });
  return DecorationSet.create(doc, decorations);
};

/** Evidenzia i campi dinamici nell'editor; non modifica l'HTML salvato */
const PlaceholderHighlight = Extension.create({
  name: "placeholderHighlight",
  addProseMirrorPlugins() {
    const key = new PluginKey("placeholderHighlight");
    return [
      new Plugin({
        key,
        state: {
          init: (_, { doc }) => decoratePlaceholders(doc),
          apply: (tr, old) =>
            tr.docChanged ? decoratePlaceholders(tr.doc) : old,
        },
        props: {
          decorations: (state) => key.getState(state),
        },
      }),
    ];
  },
});

export const FONT_FAMILIES = [
  { label: "Predefinito", value: "" },
  { label: "Arial", value: "Arial, sans-serif" },
  { label: "Times New Roman", value: '"Times New Roman", serif' },
  { label: "Courier New", value: '"Courier New", monospace' },
];

export const FONT_SIZES = [
  "10px",
  "12px",
  "14px",
  "16px",
  "18px",
  "20px",
  "24px",
  "28px",
  "32px",
  "36px",
];

export const createTemplateExtensions = (placeholder: string): Extensions => [
  StarterKit.configure({
    // Nei template il link non va seguito al click: si sta modificando il testo
    link: { openOnClick: false },
    // Il backend non applica stili ai blocchi di codice
    codeBlock: false,
    code: false,
  }),
  TextStyleKit,
  Highlight.configure({ multicolor: true }),
  TextAlign.configure({ types: ["heading", "paragraph"] }),
  TableKit.configure({ table: { resizable: true } }),
  // Le immagini sono incorporate in base64: il PDF viene generato senza accesso a URL esterni
  // Il ridimensionamento salva `width` e `height` come attributi dell'<img>, letti anche dal PDF
  Image.configure({
    allowBase64: true,
    resize: {
      enabled: true,
      directions: ["top-left", "top-right", "bottom-left", "bottom-right"],
      minWidth: 32,
      minHeight: 32,
      alwaysPreserveAspectRatio: true,
    },
  }),
  Subscript,
  Superscript,
  Placeholder.configure({ placeholder }),
  CharacterCount,
  PlaceholderHighlight,
];
