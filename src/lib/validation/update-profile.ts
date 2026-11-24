import type { ProfileErrors } from "@/types/dashboard";
import type { UpdateProfilePayload } from "@/types/api";

export function validate(payload: UpdateProfilePayload): ProfileErrors {
  const { firstName, lastName, githubUrl, yearsExperience, expertise, bio } = payload;
  const errors: ProfileErrors = {};

  if (firstName === "") errors.firstName = "Enter your first name";
  if (firstName && firstName.length > 50) errors.firstName = "First name can be up to 50 characters";
  if (lastName === "") errors.lastName = "Enter your last name";
  if (lastName && lastName.length > 50) errors.lastName = "Last name can be up to 50 characters";
  if (githubUrl !== undefined && !/^https:\/\/(www\.)?github\.com\/[A-Za-z0-9-]+\/?$/.test(githubUrl)) {
    errors.githubUrl = "Enter an HTTPS GitHub profile URL, such as https://github.com/your-name";
  }
  if (typeof yearsExperience === "number" && (!Number.isInteger(yearsExperience) || yearsExperience < 0 || yearsExperience > 60)) {
    errors.yearsExperience = "Enter a whole number from 0 to 60";
  }
  if (expertise && (expertise.length > 20 || expertise.some((skill) => skill.length > 50))) {
    errors.expertise = "Enter up to 20 skills of 50 characters each";
  }
  if (bio && bio.length > 1000) errors.bio = "Bio can be up to 1,000 characters";

  return errors;
}