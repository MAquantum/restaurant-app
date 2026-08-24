import { cookies } from "next/headers";
import { verifyAuthToken } from "@/lib/auth";

export async function requireAuth() {
  const cookieStore = await cookies();
  const token = cookieStore.get("auth-token")?.value;

  if (!token) {
    return null;
  }

  const payload = await verifyAuthToken(token);

  if (!payload) {
    return null;
  }

  if (!payload.userId) {
    return null;
  }

  return {
    id: payload.userId as string,
    email: payload.email as string,
    role: payload.role as string,
  };
}