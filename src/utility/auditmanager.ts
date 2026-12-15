// Fire-and-forget: l'audit non deve mai generare errori (né toast) verso l'utente.

export function auditError(error: string) {
  auditService.frontendError(error).catch(() => {});
}

export function auditInfo(info: any) {
  auditService.frontendInfo(info).catch(() => {});
}
