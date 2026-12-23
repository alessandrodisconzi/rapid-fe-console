/**
 * `customization` arriva come stringa: si accettano sia un array JSON
 * (`["id","nome"]`) sia un elenco separato da virgole (`id,nome`).
 */
export const parseCustomization = (customization?: string): string[] => {
  const text = customization?.trim();
  if (!text) return [];

  if (text.startsWith("[")) {
    try {
      const parsed: unknown = JSON.parse(text);
      if (Array.isArray(parsed)) return parsed.map(String).filter(Boolean);
    } catch {
      // non è JSON valido: si prosegue con lo split
    }
  }

  return text
    .split(",")
    .map((field) => field.trim())
    .filter(Boolean);
};

/** Una configurazione vale per un ruolo oppure per un singolo utente */
export type Destinatario = "role" | "username";
