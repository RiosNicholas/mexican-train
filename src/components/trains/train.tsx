import { cn } from "cn";
import type { ComponentProps } from "react";
import type { Category } from "@/lib/categories";

export function Train({
	category,
	className,
	"aria-label": label,
	...props
}: { category: Category } & ComponentProps<"svg">) {
	const fill = `var(--color-${category})`;
	const border = `color-mix(in oklab, ${fill} 70%, black)`;
	return (
		<svg
			viewBox="0 0 64 48"
			className={cn("h-auto w-16", className)}
			role="img"
			aria-label={label}
			aria-hidden={label ? undefined : true}
			{...props}
		>
			<g fill={fill} stroke={border} strokeWidth={2} strokeLinejoin="round">
				<rect x="44" y="12" width="8" height="10" rx="3" />
				<rect x="22" y="20" width="36" height="16" rx="8" />
				<rect x="6" y="10" width="20" height="26" rx="5" />
			</g>
			<rect x="11" y="15" width="10" height="8" rx="3" fill="white" />
			<g fill={border}>
				<circle cx="15" cy="38" r="5" />
				<circle cx="31" cy="38" r="5" />
				<circle cx="47" cy="38" r="5" />
			</g>
		</svg>
	);
}
