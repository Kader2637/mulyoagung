import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";

export type UserRoleCode = "ADMIN_DESA" | "PETUGAS_DESA" | "MASYARAKAT";

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRoleCode;
  roleName: string;
}

export const SESSION_COOKIE_NAME = "desaconnect_session";

function getJwtSecret(): Uint8Array {
  const secret = process.env.JWT_SECRET || "desaconnect-fallback-dev-secret-key-32ch";
  return new TextEncoder().encode(secret);
}

export async function signSessionToken(payload: SessionPayload): Promise<string> {
  return new SignJWT({ ...payload })
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime("7d")
    .sign(getJwtSecret());
}

export async function verifySessionToken(token: string): Promise<SessionPayload | null> {
  try {
    const { payload } = await jwtVerify(token, getJwtSecret());
    if (!payload.userId || !payload.role) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as UserRoleCode,
      roleName: String(payload.roleName || payload.role),
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  return verifySessionToken(token);
}

export async function requireStaffSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;
  if (session.role !== "ADMIN_DESA" && session.role !== "PETUGAS_DESA") {
    return null;
  }
  return session;
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session || session.role !== "ADMIN_DESA") {
    return null;
  }
  return session;
}
