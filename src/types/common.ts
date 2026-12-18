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

export type FloatingCardProps = {
  className: string;
  delay: number;
  floatDuration: number;
  children: ReactNode;
};

export type SectionHeadingProps = {
  eyebrow: string;
  title: string;
  description: string;
};

export type ButtonProps = ComponentProps<"button"> & {
  variant?: keyof typeof variants;
  loading?: boolean;
  loadingContent?: ReactNode;
};

export type CheckboxProps = Omit<ComponentProps<"input">, "type">;

export type FieldLabelSize = "sm" | "md";

export type FieldProps = {
  id: string;
  label: ReactNode;
  labelSize?: FieldLabelSize;
  appearance?: "default" | "auth";
  hint?: string;
  error?: string;
  className?: string;
  children: ReactNode;
};

export type ControlSize = "md" | "lg" | "xl";

export type TextInputProps = Omit<ComponentProps<"input">, "size"> & {
  icon: string;
  iconSize?: number;
  size?: ControlSize;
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