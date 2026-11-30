export const categories = [
	"tomato",
	"tangerine",
	"sunflower",
	"lime",
	"jade",
	"lagoon",
	"cobalt",
	"grape",
	"flamingo",
	"bubblegum",
] as const;

export type Category = (typeof categories)[number];
