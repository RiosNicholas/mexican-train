import {
	createRootRoute,
	createRoute,
	createRouter,
} from "@tanstack/react-router";
import { Home } from "./routes/home.tsx";
import { Root } from "./routes/root.tsx";

const rootRoute = createRootRoute({ component: Root });

const homeRoute = createRoute({
	getParentRoute: () => rootRoute,
	path: "/",
	component: Home,
});

const routeTree = rootRoute.addChildren([homeRoute]);

export const router = createRouter({ routeTree });

declare module "@tanstack/react-router" {
	interface Register {
		router: typeof router;
	}
}
