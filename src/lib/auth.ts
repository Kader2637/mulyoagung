import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import { defaultFeatureAccess } from "@/lib/admin-features";

export type UserRoleCode =
  | "SUPERADMIN"
  | "PETUGAS_DESA"
  | "MASYARAKAT"
  | "UMKM";

const USER_ROLE_CODES: UserRoleCode[] = [
  "SUPERADMIN",
  "PETUGAS_DESA",
  "MASYARAKAT",
  "UMKM",
];

export interface SessionPayload {
  userId: string;
  email: string;
  name: string;
  role: UserRoleCode;
  roleName: string;
  mustChangePassword?: boolean;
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
    if (
      !payload.userId ||
      typeof payload.role !== "string" ||
      !USER_ROLE_CODES.includes(payload.role as UserRoleCode)
    ) return null;
    return {
      userId: String(payload.userId),
      email: String(payload.email),
      name: String(payload.name),
      role: payload.role as UserRoleCode,
      roleName: String(payload.roleName || payload.role),
      mustChangePassword: payload.mustChangePassword === true,
    };
  } catch {
    return null;
  }
}

export async function getSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  return session?.mustChangePassword ? null : session;
}

export async function getPasswordChangeSession(): Promise<SessionPayload | null> {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_COOKIE_NAME)?.value;
  if (!token) return null;
  const session = await verifySessionToken(token);
  return session?.mustChangePassword ? session : null;
}

export async function requireStaffSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session) return null;
  if (
    session.role !== "SUPERADMIN" &&
    session.role !== "PETUGAS_DESA"
  ) {
    return null;
  }
  return session;
}

export async function requireAdminSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  if (
    !session ||
    session.role !== "SUPERADMIN"
  ) {
    return null;
  }
  return session;
}

export async function requireSuperAdminSession(): Promise<SessionPayload | null> {
  const session = await getSession();
  return session?.role === "SUPERADMIN" ? session : null;
}

export async function requireFeatureSession(
  featureKey: string
): Promise<SessionPayload | null> {
  const session = await requireStaffSession();
  if (!session || session.role === "SUPERADMIN") return session;

  const access = await prisma.roleFeatureAccess.findFirst({
    where: {
      featureKey,
      role: { code: session.role },
    },
    select: { enabled: true },
  });

  return (access?.enabled ?? defaultFeatureAccess(session.role, featureKey))
    ? session
    : null;
}

export async function requireRoleFeatureSession(
  featureKey: string,
  allowedRoles: UserRoleCode[]
): Promise<SessionPayload | null> {
  const session = await getSession();
  if (!session || !allowedRoles.includes(session.role)) return null;
  if (session.role === "SUPERADMIN") return session;

  const access = await prisma.roleFeatureAccess.findFirst({
    where: { featureKey, role: { code: session.role } },
    select: { enabled: true },
  });
  return (access?.enabled ?? defaultFeatureAccess(session.role, featureKey))
    ? session
    : null;
}

export async function requireAdminFeatureSession(
  featureKey: string
): Promise<SessionPayload | null> {
  const session = await requireAdminSession();
  if (!session || session.role === "SUPERADMIN") return session;

  const access = await prisma.roleFeatureAccess.findFirst({
    where: { featureKey, role: { code: session.role } },
    select: { enabled: true },
  });
  return access?.enabled === false ? null : session;
}
