/** Shared auth field rules — keep in sync with backend EgyptianPhone / FluentValidation. */

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

/** Canonical Egyptian mobile: +201[0125]######## (13 chars) */
export const EGYPTIAN_PHONE_PATTERN = /^\+201[0125]\d{8}$/;

const MIN_PASSWORD_LENGTH = 5;
const MIN_USERNAME_LENGTH = 2;

/** Strip spaces / dashes / parentheses, then map common EG formats to +20… */
export function normalizeEgyptianPhone(raw: string): string {
  let value = (raw ?? "").trim().replace(/[\s\-()]/g, "");

  if (value.startsWith("0020")) {
    value = `+${value.slice(2)}`;
  } else if (value.startsWith("20") && value.length === 12) {
    value = `+${value}`;
  } else if (/^01[0125]\d{8}$/.test(value)) {
    value = `+2${value}`;
  }

  return value;
}

export function isValidEmail(value: string): boolean {
  return EMAIL_PATTERN.test((value ?? "").trim());
}

export function isValidEgyptianPhone(value: string): boolean {
  return EGYPTIAN_PHONE_PATTERN.test(normalizeEgyptianPhone(value));
}

export function isValidEmailOrEgyptianPhone(value: string): boolean {
  const trimmed = (value ?? "").trim();
  if (!trimmed) return false;
  if (trimmed.includes("@")) return isValidEmail(trimmed);
  return isValidEgyptianPhone(trimmed);
}

export function isValidPassword(value: string): boolean {
  return (value ?? "").length >= MIN_PASSWORD_LENGTH;
}

export function isValidUserName(value: string): boolean {
  return (value ?? "").trim().length >= MIN_USERNAME_LENGTH;
}

export type AuthFieldErrors = {
  userName?: string;
  email?: string;
  login?: string;
  phoneNumber?: string;
  password?: string;
  confirmPassword?: string;
};

export function validateLoginFields(login: string, password: string): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const trimmed = login.trim();
  if (!trimmed) {
    errors.login = "Email or phone number is required";
  } else if (!isValidEmailOrEgyptianPhone(trimmed)) {
    errors.login = trimmed.includes("@")
      ? "Use a valid email format"
      : "Use a valid Egyptian mobile (e.g. 01012345678 or +201012345678)";
  }
  if (!password.trim()) {
    errors.password = "Password is required";
  } else if (!isValidPassword(password)) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  return errors;
}

export function validateRegisterFields(input: {
  userName?: string;
  email?: string;
  phoneNumber?: string;
  password?: string;
  confirmPassword?: string;
}): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const userName = (input.userName ?? "").trim();
  const email = (input.email ?? "").trim();
  const phone = (input.phoneNumber ?? "").trim();
  const password = input.password ?? "";
  const confirmPassword = input.confirmPassword ?? "";

  if (!isValidUserName(userName)) {
    errors.userName = "Name must be at least 2 characters";
  }
  if (!email) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Use a valid email format";
  }
  if (!phone) {
    errors.phoneNumber = "Phone number is required";
  } else if (!isValidEgyptianPhone(phone)) {
    errors.phoneNumber =
      "Use a valid Egyptian mobile (010/011/012/015 + 8 digits)";
  }
  if (!password) {
    errors.password = "Password is required";
  } else if (!isValidPassword(password)) {
    errors.password = `Password must be at least ${MIN_PASSWORD_LENGTH} characters`;
  }
  if (!confirmPassword) {
    errors.confirmPassword = "Confirm password is required";
  } else if (password !== confirmPassword) {
    errors.confirmPassword = "Passwords do not match";
  }
  return errors;
}

export function validateProfileFields(input: {
  userName?: string;
  email?: string;
  phoneNumber?: string;
}): AuthFieldErrors {
  const errors: AuthFieldErrors = {};
  const userName = (input.userName ?? "").trim();
  const email = (input.email ?? "").trim();
  const phone = (input.phoneNumber ?? "").trim();

  if (!isValidUserName(userName)) {
    errors.userName = "Name must be at least 2 characters";
  }
  if (!email) {
    errors.email = "Email is required";
  } else if (!isValidEmail(email)) {
    errors.email = "Use a valid email format";
  }
  if (!phone) {
    errors.phoneNumber = "Phone number is required";
  } else if (!isValidEgyptianPhone(phone)) {
    errors.phoneNumber =
      "Use a valid Egyptian mobile (010/011/012/015 + 8 digits)";
  }
  return errors;
}
