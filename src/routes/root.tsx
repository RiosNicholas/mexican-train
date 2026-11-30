import { Link, Outlet } from "@tanstack/react-router";
import { ThemeToggle } from "@/components/theme-toggle";

export function Root() {
	return (
		<div className="flex min-h-svh flex-col">
			<header className="mx-auto flex w-full max-w-5xl items-center justify-between gap-4 px-4 py-3">
				<Link
					to="/"
					className="font-display text-lg text-primary-ink uppercase sm:text-xl"
				>
					MEXICAN TRAIN
				</Link>
				<ThemeToggle />
			</header>
			<main className="mx-auto w-full max-w-5xl flex-1 px-4 py-10">
				<Outlet />
			</main>
		</div>
	);
}
