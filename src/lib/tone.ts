// Pair a tone class (sets --tone* vars) with a variant class (consumes them) inside each component's cva.
export const tone = {
	primary: "tone-primary",
	secondary: "tone-secondary",
	accent: "tone-accent",
	neutral: "tone-neutral",
	positive: "tone-positive",
	warning: "tone-warning",
	error: "tone-error",
	info: "tone-info",
} as const;

export const variant = {
	solid:
		"border-outline bg-(--tone) text-(--tone-foreground) dark:border-transparent",
	soft: "border-transparent bg-(--tone-soft) text-(--tone-ink)",
	bordered: "border-(--tone-ink) bg-transparent text-(--tone-ink)",
	ghost: "border-transparent bg-transparent text-(--tone-ink)",
} as const;

export type Tone = keyof typeof tone;
export type Variant = keyof typeof variant;
