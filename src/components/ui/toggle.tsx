"use client";

import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { tone, variant } from "@/lib/tone";

const toggleVariants = cva(
	`group/toggle inline-flex items-center justify-center gap-1 rounded-full border-2 font-heading text-sm tracking-wide whitespace-nowrap uppercase transition-all outline-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 not-data-pressed:hover:bg-(--tone-soft) data-pressed:border-outline data-pressed:bg-(--tone) data-pressed:text-(--tone-foreground) dark:data-pressed:border-transparent [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 ${variant.bordered}`,
	{
		variants: {
			tone,
			size: {
				default:
					"h-9 min-w-9 px-4 has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3",
				sm: "h-8 min-w-8 px-3 text-xs has-data-[icon=inline-end]:pr-2 has-data-[icon=inline-start]:pl-2 [&_svg:not([class*='size-'])]:size-3.5",
				lg: "h-11 min-w-11 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
			},
		},
		defaultVariants: {
			tone: "primary",
			size: "default",
		},
	},
);

function Toggle({
	className,
	tone = "primary",
	size = "default",
	...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
	return (
		<TogglePrimitive
			data-slot="toggle"
			className={cn(toggleVariants({ tone, size, className }))}
			{...props}
		/>
	);
}

export { Toggle, toggleVariants };
