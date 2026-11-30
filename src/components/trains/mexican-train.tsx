import { cn } from "cn";
import { type ComponentProps, useId } from "react";
import { accentOf, TrainShape } from "@/components/trains/train";

export function MexicanTrain({
	className,
	"aria-label": label,
	...props
}: ComponentProps<"svg">) {
	const stripes = useId();
	return (
		<svg
			viewBox="0 0 64 48"
			className={cn("h-auto w-16", className)}
			role="img"
			aria-label={label}
			aria-hidden={label ? undefined : true}
			{...props}
		>
			<defs>
				<pattern
					id={stripes}
					width="64"
					height="24"
					y="12"
					patternUnits="userSpaceOnUse"
				>
					<rect width="64" height="8" fill="var(--color-primary)" />
					<rect y="8" width="64" height="8" fill="white" />
					<rect y="16" width="64" height="8" fill="var(--color-error)" />
				</pattern>
			</defs>
			<TrainShape
				body={`url(#${stripes})`}
				accent={accentOf("var(--color-primary)")}
			/>
			<path
				d="M16 20 17 22.6 19.8 22.8 17.6 24.5 18.4 27.2 16 25.7 13.6 27.2 14.4 24.5 12.2 22.8 15 22.6Z"
				fill="var(--color-error)"
			/>
		</svg>
	);
}
