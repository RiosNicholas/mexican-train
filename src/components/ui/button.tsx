import { Button as ButtonPrimitive } from "@base-ui/react/button";
import { cva, type VariantProps } from "class-variance-authority";
import { cn } from "cn";
import { tone, variant } from "@/lib/tone";

const buttonVariants = cva(
	"group/button inline-flex shrink-0 items-center justify-center rounded-full border-2 bg-clip-padding font-heading text-sm tracking-wide whitespace-nowrap uppercase transition-all outline-none select-none focus-visible:ring-3 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
	{
		variants: {
			tone,
			variant: {
				solid: `${variant.solid} shadow-pop-sm hover:brightness-105 active:translate-x-0.5 active:translate-y-0.5 active:shadow-none`,
				soft: `${variant.soft} hover:bg-[color-mix(in_oklab,var(--tone-soft),var(--tone)_20%)]`,
				bordered: `${variant.bordered} hover:bg-(--tone-soft)`,
				ghost: `${variant.ghost} hover:bg-(--tone-soft)`,
			},
			size: {
				default:
					"h-9 gap-1.5 px-5 has-data-[icon=inline-end]:pr-4 has-data-[icon=inline-start]:pl-4",
				sm: "h-8 gap-1 px-4 text-xs has-data-[icon=inline-end]:pr-3 has-data-[icon=inline-start]:pl-3 [&_svg:not([class*='size-'])]:size-3.5",
				lg: "h-11 gap-2 px-7 text-base has-data-[icon=inline-end]:pr-5 has-data-[icon=inline-start]:pl-5",
				icon: "size-9",
				"icon-sm": "size-8",
				"icon-lg": "size-11",
			},
		},
		defaultVariants: {
			tone: "primary",
			variant: "solid",
			size: "default",
		},
	},
);

function Button({
	className,
	tone = "primary",
	variant = "solid",
	size = "default",
	...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
	return (
		<ButtonPrimitive
			data-slot="button"
			className={cn(buttonVariants({ tone, variant, size, className }))}
			{...props}
		/>
	);
}

export { Button, buttonVariants };
