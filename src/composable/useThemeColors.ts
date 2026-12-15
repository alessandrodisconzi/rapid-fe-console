// src/composable/useThemeColors.ts
import { nextTick, shallowRef, watch } from "vue";

/**
 * Restituisce i valori effettivi (es. "#01677c") delle variabili CSS
 * del tema PrimeVue, aggiornati a ogni cambio di preset/dark mode.
 * Utile per librerie esterne (es. ApexCharts) che non leggono `var(--...)`.
 *
 * @example
 * const colors = useThemeColors({ primary: "--p-primary-color" });
 * colors.value.primary // "#01677c"
 */
export function useThemeColors<K extends string>(vars: Record<K, string>) {
  const { current } = useThemePreset();

  const read = () => {
    const style = getComputedStyle(document.documentElement);
    return Object.fromEntries(
      Object.entries<string>(vars).map(([key, name]) => [
        key,
        style.getPropertyValue(name).trim(),
      ]),
    ) as Record<K, string>;
  };

  const colors = shallowRef<Record<K, string>>(read());

  // Il preset viene iniettato da PrimeVue al cambio tema: rileggo dopo il render
  watch(current, async () => {
    await nextTick();
    requestAnimationFrame(() => (colors.value = read()));
  });

  return colors;
}
