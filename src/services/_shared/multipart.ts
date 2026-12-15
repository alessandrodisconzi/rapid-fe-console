/** bodySerializer per gli endpoint multipart/form-data (Content-Type lo imposta il browser). */
export function multipart(body?: Record<string, Blob | Blob[]>): FormData {
  const form = new FormData();
  for (const [field, value] of Object.entries(body ?? {})) {
    for (const file of Array.isArray(value) ? value : [value]) {
      form.append(field, file);
    }
  }
  return form;
}
