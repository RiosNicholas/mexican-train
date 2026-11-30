import { cn } from "cn";
import type { ComponentProps } from "react";
import type { Category } from "@/lib/categories";

export function TrainShape({ body, detail }: { body: string; detail: string }) {
	return (
		<g
			stroke="var(--color-outline)"
			strokeWidth={3}
			strokeLinejoin="round"
			strokeLinecap="round"
		>
			<rect x="24" y="20" width="26" height="16" rx="6" fill={body} />
			<path d="M46 35 58 42V44H46Z" fill={body} />
			<rect x="40" y="10" width="6" height="11" rx="2" fill={body} />
			<rect
				x="37"
				y="6"
				width="12"
				height="4"
				rx="2"
				fill="var(--color-outline)"
			/>
			<rect x="6" y="12" width="20" height="24" rx="3" fill={body} />
			<rect
				x="4"
				y="9"
				width="24"
				height="5"
				rx="2"
				fill="var(--color-outline)"
			/>
			<rect x="10" y="14" width="10" height="5" rx="2" fill={detail} />
			<circle cx="13" cy="39" r="6" fill="var(--color-outline)" />
			<circle cx="28" cy="39" r="6" fill="var(--color-outline)" />
			<circle cx="43" cy="39" r="6" fill="var(--color-outline)" />
			<circle cx="13" cy="39" r="3.5" fill={body} />
			<circle cx="28" cy="39" r="3.5" fill={body} />
			<circle cx="43" cy="39" r="3.5" fill={body} />
		</g>
	);
}

export function Train({
	category,
	className,
	"aria-label": label,
	...props
}: { category: Category } & ComponentProps<"svg">) {
	return (
		<svg
			viewBox="0 0 64 48"
			className={cn("h-auto w-16", className)}
			role="img"
			aria-label={label}
			aria-hidden={label ? undefined : true}
			{...props}
		>
			<TrainShape
				body={`var(--color-${category})`}
				detail="var(--color-background)"
			/>
		</svg>
	);
}
