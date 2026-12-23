import { computed, toValue } from "vue";
import { useQuery, keepPreviousData } from "@tanstack/vue-query";
import { dictionaryService } from "@/services/_generated/dictionary.service";
import { healthService } from "@/services/_generated/health.service";
import { infoService } from "@/services/_generated/info.service";
import { loadersService } from "@/services/_generated/loaders.service";
import { passwordService } from "@/services/_generated/password.service";
import { searchService } from "@/services/_generated/search.service";
import { keys } from "./keys";
import {
  DEFAULT_DEBOUNCE_MS,
  useApiMutation,
  useDebouncedValue,
  type Reactive,
} from "./_shared";

// ── Info / health ───────────────────────────────────────────────────────
export const useSystemInfo = () =>
  useQuery({
    queryKey: keys.system.scope("info"),
    queryFn: ({ signal }) => infoService.findAll(signal),
  });

export const useSystemVersion = () =>
  useQuery({
    queryKey: keys.system.scope("version"),
    queryFn: ({ signal }) => infoService.findVersion(signal),
  });

export const useHealthStatus = () =>
  useQuery({
    queryKey: keys.system.scope("health"),
    queryFn: ({ signal }) => healthService.findStatus(signal),
    retry: false,
  });

// ── Password ────────────────────────────────────────────────────────────
export const usePasswordRules = () =>
  useQuery({
    queryKey: keys.system.scope("password-rules"),
    queryFn: ({ signal }) => passwordService.findRules(signal),
    staleTime: Infinity,
  });

/** Forza della password: parte solo con testo non vuoto, con debounce sulla digitazione. */
export const useValidatePassword = (
  password: Reactive<string>,
  debounceMs: Reactive<number> = DEFAULT_DEBOUNCE_MS,
) => {
  const debouncedPassword = useDebouncedValue(password, debounceMs);
  return useQuery({
    queryKey: computed(() =>
      keys.system.scope("password-validate", debouncedPassword.value),
    ),
    queryFn: ({ signal }) =>
      passwordService.findValidate(debouncedPassword.value, signal),
    enabled: () => debouncedPassword.value.length > 0,
    placeholderData: keepPreviousData, // mantiene l'esito precedente mentre si digita
    staleTime: Infinity,
    gcTime: 0, // non tenere password in cache
  });
};

/** Mutation (non query): ogni chiamata produce un valore diverso. */
export const useGeneratePassword = () =>
  useApiMutation(
    (_: void) => passwordService.findGenerate(),
    "Errore nella generazione della password",
  );

// ── Dizionario / ricerca ────────────────────────────────────────────────
export const useArticoloDictionary = () =>
  useQuery({
    queryKey: keys.system.scope("dictionary-articolo"),
    queryFn: ({ signal }) => dictionaryService.findArticolo(signal),
    staleTime: Infinity,
  });

/** Ricerca full-text: parte da 2 caratteri, con debounce sulla digitazione. */
export const useGlobalSearch = (
  term: Reactive<string>,
  debounceMs: Reactive<number> = DEFAULT_DEBOUNCE_MS,
) => {
  const debouncedTerm = useDebouncedValue(
    () => toValue(term).trim(),
    debounceMs,
  );
  return useQuery({
    queryKey: computed(() => keys.system.scope("search", debouncedTerm.value)),
    queryFn: ({ signal }) => searchService.findAll(debouncedTerm.value, signal),
    enabled: () => debouncedTerm.value.length >= 2,
    placeholderData: keepPreviousData, // mantiene i risultati mentre si digita
  });
};

// ── Import ──────────────────────────────────────────────────────────────
type ImportVars<F> = {
  lotto: boolean;
  files: F;
};

// L'import dal gestionale può creare/aggiornare ordini, clienti, articoli e codici articolo.
export const useImportFiles = () =>
  useApiMutation(
    ({ lotto, files }: ImportVars<File[]>) => {
      if (lotto) {
        return loadersService.importLotti(files);
      } else {
        return loadersService.import(files);
      }
    },
    "Errore nell'importazione dei file",
    [
      keys.ordini.all,
      keys.clienti.all,
      keys.articoli.all,
      keys.codiciArticolo.all,
    ],
  );

// export const useImportLotti = () =>
//   useApiMutation(
//     loadersService.importLotti,
//     "Errore nell'importazione dei lotti",
//     [[]],
//   );
