import { cn } from "cn";
import type { ComponentProps } from "react";
import type { Category } from "@/lib/categories";

export const accentOf = (color: string) =>
	`color-mix(in oklab, ${color} 65%, black)`;

export function TrainShape({ body, accent }: { body: string; accent: string }) {
	return (
		<>
			<g fill={body} stroke={accent} strokeWidth={2} strokeLinejoin="round">
				<rect x="44" y="11" width="8" height="11" rx="3" />
				<rect x="22" y="20" width="36" height="16" rx="8" />
				<rect x="6" y="11" width="20" height="25" rx="5" />
			</g>
			<rect x="4" y="8" width="24" height="5" rx="2.5" fill={accent} />
			<rect x="11" y="16" width="10" height="8" rx="3" fill="white" />
			<g fill={accent}>
				<circle cx="15" cy="38" r="5.5" />
				<circle cx="31" cy="38" r="5.5" />
				<circle cx="47" cy="38" r="5.5" />
			</g>
			<g fill="white">
				<circle cx="15" cy="38" r="1.75" />
				<circle cx="31" cy="38" r="1.75" />
				<circle cx="47" cy="38" r="1.75" />
			</g>
		</>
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
				accent={accentOf(`var(--color-${category})`)}
			/>
		</svg>
	);
}
