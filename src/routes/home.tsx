import { MexicanTrain } from "@/components/trains/mexican-train";
import { Train } from "@/components/trains/train";
import { categories } from "@/lib/categories";

export function Home() {
	return (
		<section className="flex flex-col gap-6">
			<h1 className="font-display text-5xl leading-none uppercase sm:text-7xl md:text-8xl">
				ALL ABOARD
			</h1>
			<p className="font-heading text-xl uppercase text-primary-ink">
				Virtual dominoes, coming soon
			</p>
			<p className="max-w-prose text-lg text-muted-foreground">
				The game is still being built. Lay your tiles, build your trains and
				empty your hand before anyone else at the table.
			</p>
			<div className="flex flex-wrap items-end gap-2 border-b-4 border-outline pb-1 dark:border-border">
				<MexicanTrain className="w-20" />
				{categories.map((c) => (
					<Train key={c} category={c} className="w-14" />
				))}
			</div>
		</section>
	);
}
