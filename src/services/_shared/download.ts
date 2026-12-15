/** Salva un Blob come file scaricato dal browser. */
export function saveBlob(blob: Blob, filename: string): void {
  const url = URL.createObjectURL(blob);
  const link = Object.assign(document.createElement("a"), { href: url, download: filename });
  link.click();
  URL.revokeObjectURL(url);
}

/**
 * Apre un Blob in una nuova scheda del browser.
 * Se il Blob arriva da una chiamata asincrona, passare una scheda aperta subito al click
 * (`window.open("", "_blank")`) per evitare il blocco dei popup.
 */
export function openBlob(blob: Blob, tab: Window | null = window.open("", "_blank")): void {
  if (!tab) return;
  const url = URL.createObjectURL(blob);
  tab.location.href = url;
  tab.focus();
  // la scheda ha bisogno dell'URL finché non ha caricato il contenuto
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}
