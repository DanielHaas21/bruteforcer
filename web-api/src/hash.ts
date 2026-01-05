import { PepperPos } from "./types/pepperPos";

const encoder = new TextEncoder();
/**
 * Base password hashing function using SHA-256.
 * @param password
 * @param pepper
 * @param pepperPosition
 * @returns
 */
export async function hashPassword(
  password: string,
  pepper: string,
  pepperPosition: PepperPos
): Promise<string> {
  const input = // prefix configuration
    pepperPosition === "prefix" ? pepper + password : password + pepper;

  const data = encoder.encode(input);
  const hash = await crypto.subtle.digest("SHA-256", data);

  return Buffer.from(hash).toString("hex");
}
