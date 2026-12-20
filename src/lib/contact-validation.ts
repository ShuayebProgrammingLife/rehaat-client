export const CONTACT_SUBJECTS = [
  "General question",
  "Buying help",
  "Selling help",
  "Payments",
  "Report a problem",
  "Partnership",
] as const;

export type ContactValues = { name: string; email: string; subject: string; message: string };
export type ContactErrors = Partial<Record<keyof ContactValues, string>>;

export const MESSAGE_MAX = 1000;

export function validateContact(values: ContactValues): ContactErrors {
  const errors: ContactErrors = {};

  if (values.name.trim().length < 2) {
    errors.name = "Please enter your name";
  }
  if (!/^\S+@\S+\.\S+$/.test(values.email.trim())) {
    errors.email = "Enter a valid email address";
  }
  if (!(CONTACT_SUBJECTS as readonly string[]).includes(values.subject)) {
    errors.subject = "Choose a subject";
  }

  const length = values.message.trim().length;
  if (length < 10) {
    errors.message = "Message must be at least 10 characters";
  } else if (length > MESSAGE_MAX) {
    errors.message = `Message must be ${MESSAGE_MAX} characters or fewer`;
  }

  return errors;
}