import { MoonIcon, SunIcon } from "@radix-ui/react-icons";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import {
	Tooltip,
	TooltipContent,
	TooltipTrigger,
} from "@/components/ui/tooltip";

export function ThemeToggle() {
	const [dark, setDark] = useState(() =>
		document.documentElement.classList.contains("dark"),
	);
	const label = dark ? "Switch to light mode" : "Switch to dark mode";

	function toggle() {
		const next = !dark;
		document.documentElement.classList.toggle("dark", next);
		localStorage.setItem("theme", next ? "dark" : "light");
		setDark(next);
	}

	return (
		<Tooltip>
			<TooltipTrigger
				render={
					<Button
						tone="neutral"
						variant="ghost"
						size="icon"
						aria-label={label}
						onClick={toggle}
					/>
				}
			>
				{dark ? <SunIcon /> : <MoonIcon />}
			</TooltipTrigger>
			<TooltipContent>{label}</TooltipContent>
		</Tooltip>
	);
}
