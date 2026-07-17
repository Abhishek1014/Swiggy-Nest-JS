/**
 * ============================================================================
 * constants.ts — SHARED ENUMS & LOOKUP TABLES
 * ============================================================================
 * Single place for roles, portals, OTP types, HTTP-ish status codes.
 *
 * IMPORTANT: Role values MUST stay in sync with prisma/schema.prisma Role enum.
 *
 * Portal vs Role:
 *  - Portal  = which client is calling (x-portal header)
 *  - Role    = who the logged-in user is (inside JWT)
 *  - PORTAL_ALLOWED_ROLES maps which roles may use which portal
 * ============================================================================
 */

// ─────────────────────────────────────────────
//  ROLES — keep in sync with prisma/schema.prisma
// ─────────────────────────────────────────────
export enum Role {
  SUPER_ADMIN = 'SUPER_ADMIN',
  SUB_ADMIN = 'SUB_ADMIN',
  CUSTOMER_B2C = 'CUSTOMER_B2C',
}

export const ROLES = [
  Role.SUPER_ADMIN,
  Role.SUB_ADMIN,
  Role.CUSTOMER_B2C,
] as const;

// ─────────────────────────────────────────────
//  OTP TYPE
// ─────────────────────────────────────────────
export enum OtpType {
  LOGIN = 'LOGIN',
  SIGNUP = 'SIGNUP',
  FORGOT_PASSWORD = 'FORGOT_PASSWORD',
}

// ─────────────────────────────────────────────
//  HTTP STATUS (used by AppException helpers)
// ─────────────────────────────────────────────
export enum RESPONSE_STATUS {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  CONFLICT = 409,
  INTERNAL_SERVER_ERROR = 500,
}

// ─────────────────────────────────────────────
//  LANGUAGES
// ─────────────────────────────────────────────
export enum LANGUAGES {
  ENGLISH = 'ENGLISH',
}

// ─────────────────────────────────────────────
//  PORTAL (x-portal header) — mirrors Role for dual-server apps
// ─────────────────────────────────────────────
export enum PORTAL {
  SUPER_ADMIN = 'SUPER_ADMIN',
  SUB_ADMIN = 'SUB_ADMIN',
  CUSTOMER_B2C = 'CUSTOMER_B2C',
}

export const VALID_USER_PORTALS = [PORTAL.CUSTOMER_B2C] as const;
export const VALID_ADMIN_PORTALS = [
  PORTAL.SUPER_ADMIN,
  PORTAL.SUB_ADMIN,
] as const;
export const VALID_PORTALS = [
  ...VALID_USER_PORTALS,
  ...VALID_ADMIN_PORTALS,
] as const;

// ─────────────────────────────────────────────
//  ROLE GROUPS
// ─────────────────────────────────────────────
export const ADMIN_ROLES = [Role.SUPER_ADMIN, Role.SUB_ADMIN] as const;
export const USER_ROLES = [Role.CUSTOMER_B2C] as const;

/** Which roles are allowed for each portal */
export const PORTAL_ALLOWED_ROLES: Record<PORTAL, readonly Role[]> = {
  [PORTAL.SUPER_ADMIN]: ADMIN_ROLES,
  [PORTAL.SUB_ADMIN]: ADMIN_ROLES,
  [PORTAL.CUSTOMER_B2C]: USER_ROLES,
};

export const SERVER_TYPE = {
  APP: 'app',
  ADMIN: 'admin',
} as const;

export type ServerType = (typeof SERVER_TYPE)[keyof typeof SERVER_TYPE];
