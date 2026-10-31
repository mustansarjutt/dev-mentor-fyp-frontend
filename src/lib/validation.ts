export const toText = (value: unknown) =>
  typeof value === "string" ? value : "";

export const NAME_MAX_LENGTH = 50;
export const EMAIL_MAX_LENGTH = 254;
export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
export const PASSWORD_MAX_LENGTH = 72;

const PASSWORD_SYMBOL = /[^A-Za-z0-9]/;

export const PASSWORD_RULES = [
  { label: "8+ characters", test: (password: string) => password.length >= 8 },
  {
    label: "An uppercase letter",
    test: (password: string) => /[A-Z]/.test(password),
  },
  {
    label: "A lowercase letter",
    test: (password: string) => /[a-z]/.test(password),
  },
  { label: "A number", test: (password: string) => /\d/.test(password) },
  {
    label: "A special character",
    test: (password: string) => PASSWORD_SYMBOL.test(password),
  },
];

export function splitFullName(fullName: string) {
  const [firstName = "", ...rest] = fullName.trim().split(/\s+/);
  return { firstName, lastName: rest.join(" ") };
}

export const PHOTO_TYPES = ["image/jpeg", "image/png", "image/webp"];
export const PHOTO_MAX_MB = 5;

export function validatePhoto(photo: Pick<File, "size" | "type">) {
  if (photo.size === 0) return "Choose an image to upload.";
  if (!PHOTO_TYPES.includes(photo.type)) return "Choose a JPG, PNG or WebP image.";
  if (photo.size > PHOTO_MAX_MB * 1024 * 1024)
    return `Choose an image up to ${PHOTO_MAX_MB} MB.`;
}

export const EXPERTISE_MAX_ITEMS = 20;
export const BIO_MAX_LENGTH = 300;
export const PROFILE_BIO_MAX_LENGTH = 1000;
export const EXPERIENCE_MAX_YEARS = 60;
export const EXPERTISE_MAX_LENGTH = 50;

const GITHUB_PROFILE_URL = /^https:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+\/?$/;

export function toGithubProfileUrl(value: string): string | null {
  const trimmed = value.trim();
  try {
    const url = new URL(
      /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`,
    );
    const profileUrl = `https://${url.hostname}${url.pathname}`;
    return GITHUB_PROFILE_URL.test(profileUrl) ? profileUrl : null;
  } catch {
    return null;
  }
}
