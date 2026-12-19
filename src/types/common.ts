import type { ReactNode, ComponentProps } from "react";
import { variants } from "@/constants/common";

export type LogoProps = {
  className?: string;
  eager?: boolean;
};

export type IconProps = {
  src: string;
  size?: number;
  className?: string;
};

export type Theme = "light" | "dark";

export type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  highlight: string;
  description: string;
  align?: "center" | "left";
};

export type Appearance = "default" | "auth";

export type ButtonVariant = keyof typeof variants;

export type ButtonSize = "sm" | "md";

export type ButtonProps = ComponentProps<"button"> & {
  variant?: ButtonVariant;
  size?: ButtonSize;
  appearance?: Appearance;
  loading?: boolean;
  loadingContent?: ReactNode;
};

export type CheckboxProps = Omit<ComponentProps<"input">, "type">;

export type FieldLabelSize = "sm" | "md";

export type FieldProps = {
  id: string;
  label: ReactNode;
  labelSize?: FieldLabelSize;
  appearance?: Appearance;
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export type TextInputProps = Omit<ComponentProps<"input">, "size"> & {
  icon: string;
  appearance?: Appearance;
  trailing?: ReactNode;
};

export type PasswordInputProps = Omit<
  TextInputProps,
  "type" | "icon" | "trailing"
> & {
  icon?: string;
};

export type SelectInputProps = Omit<ComponentProps<"select">, "children"> & {
  icon: string;
  placeholder: string;
  options: ReadonlyArray<{ value: string; label: string }>;
};