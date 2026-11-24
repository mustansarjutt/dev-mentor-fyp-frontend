import type { AccountDetailsValues, AccountDetailsErrors } from "@/types/auth";

export function validateAccountDetails(
  values: AccountDetailsValues,
): AccountDetailsErrors {
  const errors: AccountDetailsErrors = {};
  const firstName = values.firstName.trim();
  const lastName = values.lastName.trim();
  const email = values.email.trim();

  if (!firstName) errors.firstName = "Enter your first name";
  else if (firstName.length > 50)
    errors.firstName = "First name can be up to 50 characters";

  if (!lastName) errors.lastName = "Enter your last name";
  else if (lastName.length > 50)
    errors.lastName = "Last name can be up to 50 characters";

  if (!email) errors.email = "Enter your email address";
  else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) || email.length > 254)
    errors.email = "Enter a valid email address";

  if (!values.password) errors.password = "Create a password";
  else if (values.password.length > 72)
    errors.password = "Password can be up to 72 characters";
  else if (
    values.password.length < 8 ||
    !/[A-Z]/.test(values.password) ||
    !/[a-z]/.test(values.password) ||
    !/\d/.test(values.password) ||
    !/[^A-Za-z0-9]/.test(values.password)
  )
    errors.password =
      "Use 8+ characters with uppercase, lowercase, a number, and a special character";

  if (!values.confirmPassword) errors.confirmPassword = "Confirm your password";
  else if (values.confirmPassword !== values.password)
    errors.confirmPassword = "Passwords don't match";

  if (!values.acceptedTerms)
    errors.acceptedTerms = "Please accept the Terms & Privacy Policy to continue";

  return errors;
}
