// ─────────────────────────────────────────────
//  ROLES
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
//  RESPONSE STATUS
// ─────────────────────────────────────────────
export enum RESPONSE_STATUS {
  OK = 200,
  CREATED = 201,
  BAD_REQUEST = 400,
  UNAUTHORIZED = 401,
  FORBIDDEN = 403,
  NOT_FOUND = 404,
  INTERNAL_SERVER_ERROR = 500,
}

// ─────────────────────────────────────────────
//  LANGUAGES
// ─────────────────────────────────────────────
export enum LANGUAGES {
  ENGLISH = 'ENGLISH',
}

// ─────────────────────────────────────────────
//  PORTAL
// ─────────────────────────────────────────────
export enum PORTAL {
  SUPER_ADMIN = 'SUPER_ADMIN',
  SUB_ADMIN = 'SUB_ADMIN',
  CUSTOMER_B2C = 'CUSTOMER_B2C',
}

export const VALID_USER_PORTALS = [PORTAL.CUSTOMER_B2C] as const;
export const VALID_PORTALS = [
  ...VALID_USER_PORTALS,
  PORTAL.SUPER_ADMIN,
  PORTAL.SUB_ADMIN,
] as const;

// ─────────────────────────────────────────────
//  ROLE GROUPS
// ─────────────────────────────────────────────
export const ADMIN_ROLES = [Role.SUPER_ADMIN, Role.SUB_ADMIN] as const;
export const USER_ROLES = [Role.CUSTOMER_B2C] as const;
