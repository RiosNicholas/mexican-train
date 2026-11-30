import { ArrowRightIcon } from "lucide-react";
import { Train } from "@/components/trains/train";
import { categories } from "@/lib/categories";

export function Home() {
	return (
		<section className="flex flex-col items-start gap-8">
			<h1 className="font-display text-[clamp(3.5rem,17vw,10rem)] leading-[0.85] uppercase">
				<span className="overprint block text-primary">Mexican</span>
				<span className="overprint -mt-[0.22em] block text-riso">Train</span>
			</h1>
			<p className="inline-flex items-center gap-3 rounded-full border-2 border-primary-ink px-5 py-2 font-heading text-primary-ink uppercase sm:text-lg">
				Lay tiles <ArrowRightIcon /> Build trains
			</p>
			<p className="max-w-prose text-lg text-muted-foreground">
				Virtual dominoes, coming soon. Empty your hand before anyone else at the
				table.
			</p>
			<div className="flex flex-wrap gap-2">
				{categories.map((c) => (
					<Train key={c} category={c} className="w-12" />
				))}
			</div>
		</section>
	);
}
