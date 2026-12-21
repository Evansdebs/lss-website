import Link from "next/link";
import { cn } from "@/lib/utils";

const base =
  "inline-flex items-center justify-center gap-2 rounded-full font-semibold font-[family-name:var(--font-heading)] transition-all duration-300 ease-[var(--ease-premium)] disabled:pointer-events-none disabled:opacity-50 active:scale-[0.98] min-h-11";

const variants = {
  primary: "bg-primary text-white hover:bg-primary-700 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] hover:-translate-y-0.5",
  gold: "bg-accent text-primary hover:bg-accent-600 shadow-[var(--shadow-soft)] hover:shadow-[var(--shadow-card)] hover:-translate-y-0.5",
  outline: "border border-primary/20 text-primary hover:border-primary hover:bg-primary hover:text-white",
  ghostLight: "border border-white/40 text-white hover:bg-white hover:text-primary backdrop-blur-sm",
  ghost: "text-primary hover:bg-primary/5",
} as const;

const sizes = { sm: "px-4 py-2 text-sm", md: "px-6 py-3 text-[0.95rem]", lg: "px-8 py-4 text-base" } as const;

export type ButtonVariant = keyof typeof variants;
type Common = { variant?: ButtonVariant; size?: keyof typeof sizes; className?: string };

export function buttonClasses({ variant = "primary", size = "md", className }: Common = {}) {
  return cn(base, variants[variant], sizes[size], className);
}

export function Button({ variant, size, className, ...props }: Common & React.ButtonHTMLAttributes<HTMLButtonElement>) {
  return <button className={buttonClasses({ variant, size, className })} {...props} />;
}

export function ButtonLink({ variant, size, className, href, ...props }: Common & React.ComponentProps<typeof Link>) {
  return <Link href={href} className={buttonClasses({ variant, size, className })} {...props} />;
}
