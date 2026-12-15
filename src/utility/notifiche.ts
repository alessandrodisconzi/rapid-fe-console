import {
  NotificationStatus,
  NotificationType,
  PaginaName,
  type NotificationDto,
  type UserBaseDto,
} from "@/services/api-schema";

type Severity = "primary" | "success" | "info" | "warn" | "danger";

/** Etichetta e colore del Tag per ogni tipo di notifica. */
export const TipoNotificaUI: Readonly<
  Record<NotificationType, { label: string; severity: Severity }>
> = Object.freeze({
  [NotificationType.NC]: { label: "Non conformità", severity: "primary" },
  [NotificationType.NOTE]: { label: "Nota", severity: "success" },
  [NotificationType.INFO]: { label: "Info", severity: "info" },
  [NotificationType.WARNING]: { label: "Attenzione", severity: "warn" },
  [NotificationType.ERROR]: { label: "Anomalia", severity: "danger" },
});

/** Pagina di destinazione al click su una notifica collegata. */
export const PaginaNotificaPath: Readonly<Record<PaginaName, string>> =
  Object.freeze({
    [PaginaName.NON_CONFORMITA]: "/non-conformita",
  });

export const isNotificaUnread = (n: NotificationDto) =>
  n.status === NotificationStatus.NEW;

export const userInitials = (user?: UserBaseDto) =>
  `${user?.name?.[0] ?? ""}${user?.lastName?.[0] ?? ""}`.toUpperCase() || "?";
