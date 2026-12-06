import { getSDK } from "../../sdk";

export async function getPermissions(): Promise<string[]> {
  const token = await getSDK().hostApp.getToken();
  if (!token) return [];
  const payload = JSON.parse(atob(token.split(".")[1]));
  return (payload.permissions ?? []) as string[];
}
