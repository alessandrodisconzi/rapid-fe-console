// src/composables/useThemePreset.ts
import { ref, watch } from "vue";
import { usePreset } from "@primeuix/themes";
import { presets, type PresetName } from "@/themes/preset";
import { DARK_MODE_CLASS } from "@/plugins/primevue";

const appStore = useAppStore();

const stored = appStore.themePreset;
const current = ref<PresetName>(
  stored && stored in presets ? (stored as PresetName) : "default",
);

const apply = (name: PresetName) => {
  usePreset(presets[name]);
  document.documentElement.classList.toggle(
    DARK_MODE_CLASS,
    current.value === "dark",
  );
  appStore.setThemePreset(name);
};

watch(current, apply);

export function useThemePreset() {
  const toggle = () =>
    (current.value = current.value === "default" ? "dark" : "default");
  return { current, toggle, set: (n: PresetName) => (current.value = n) };
}
