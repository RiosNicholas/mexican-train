import { Link, Outlet } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/theme-toggle";

export function Root() {
	return (
		<div className="flex min-h-svh flex-col">
			<header className="border-b-2 border-outline dark:border-border">
				<div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-x-6 gap-y-2 px-4 py-3">
					<Link to="/" className="font-display text-lg uppercase sm:text-xl">
						MEXICAN TRAIN
					</Link>
					<nav className="flex items-center gap-4 font-heading text-sm uppercase">
						<Link
							to="/"
							activeOptions={{ exact: true }}
							activeProps={{ className: "text-primary-ink" }}
						>
							Home
						</Link>
						<Link to="/design" activeProps={{ className: "text-primary-ink" }}>
							Design
						</Link>
					</nav>
					<ThemeToggle />
				</div>
			</header>
			<main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
				<Outlet />
			</main>
		</div>
	);
}
