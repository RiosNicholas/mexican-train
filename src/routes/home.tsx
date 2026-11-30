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
		</section>
	);
}
