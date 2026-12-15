import * as jose from "jose";

export function jwtDecrypt(jwt: string) {
  return jose.decodeJwt(jwt);
}
