import type {
  AuthenticationRequest,
  RegistrationRequest,
  ResetPasswordDto,
} from "@/services/api-schema";
import { authService } from "@/services/_generated/auth.service";
import { keys } from "./keys";
import { useApiMutation } from "./_shared";

export const useLogin = () =>
  useApiMutation(
    (body: AuthenticationRequest) => authService.login(body),
    "Credenziali non valide",
  );

export const useRegister = () =>
  useApiMutation(
    (body: RegistrationRequest) => authService.register(body),
    "Errore nella registrazione dell'utente",
    [keys.users.all],
  );

export const useResetPasswordRequest = () =>
  useApiMutation(
    (v: { email: string; callback: string }) =>
      authService.resetRequest(v.email, v.callback),
    "Errore nella richiesta di reset password",
  );

export const useResetPasswordValidation = () =>
  useApiMutation(
    (body: ResetPasswordDto) => authService.resetValidation(body),
    "Errore nella validazione del reset password",
  );

export const useImpersonate = () =>
  useApiMutation(
    (id: number) => authService.findByImpersonate(id),
    "Errore nell'impersonificazione",
  );
