import {
	CheckCircledIcon,
	CrossCircledIcon,
	ExclamationTriangleIcon,
	InfoCircledIcon,
	PlusIcon,
} from "@radix-ui/react-icons";
import type { CSSProperties, ReactNode } from "react";
import { MexicanTrain } from "@/components/trains/mexican-train";
import { Train } from "@/components/trains/train";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
	Card,
	CardContent,
	CardDescription,
	CardFooter,
	CardHeader,
	CardTitle,
} from "@/components/ui/card";
import {
	Field,
	FieldError,
	FieldGroup,
	FieldLabel,
} from "@/components/ui/field";
import { Input } from "@/components/ui/input";
import { ToggleGroup, ToggleGroupItem } from "@/components/ui/toggle-group";
import { categories } from "@/lib/categories";
import { type Tone, tone, type Variant, variant } from "@/lib/tone";

const tones = Object.keys(tone) as Tone[];
const variants = Object.keys(variant) as Variant[];

const statusAlerts = [
	{
		status: "positive",
		icon: CheckCircledIcon,
		title: "Move accepted",
		body: "Your tile matches the open end of the train.",
	},
	{
		status: "warning",
		icon: ExclamationTriangleIcon,
		title: "Timer low",
		body: "Ten seconds left to play.",
	},
	{
		status: "error",
		icon: CrossCircledIcon,
		title: "Invalid move",
		body: "That tile does not fit this train.",
	},
	{
		status: "info",
		icon: InfoCircledIcon,
		title: "Tip",
		body: "Doubles can be played sideways.",
	},
] as const;

function Section({ title, children }: { title: string; children: ReactNode }) {
	return (
		<section className="flex flex-col gap-4">
			<h2 className="font-heading text-2xl uppercase">{title}</h2>
			{children}
		</section>
	);
}

function Tile({
	label,
	pill,
	children,
}: {
	label: string;
	pill?: CSSProperties;
	children: ReactNode;
}) {
	return (
		<figure className="flex flex-col items-center gap-3">
			{children}
			<figcaption
				className="rounded-full border-2 border-outline bg-card px-3 py-1 font-heading text-sm uppercase dark:border-transparent"
				style={pill}
			>
				{label}
			</figcaption>
		</figure>
	);
}

export function Design() {
	return (
		<div className="flex flex-col gap-12">
			<header className="flex flex-col gap-3">
				<h1 className="font-display text-5xl leading-none uppercase sm:text-7xl">
					Design system
				</h1>
				<p className="max-w-prose text-lg text-muted-foreground">
					Every component and token in one place. Toggle the theme to check dark
					mode.
				</p>
			</header>

			<Section title="Type">
				<div className="flex flex-col gap-1">
					<span className="text-sm text-muted-foreground">
						Display · font-display
					</span>
					<p className="font-display text-5xl leading-none uppercase sm:text-7xl">
						Mexican
					</p>
				</div>
				<div className="flex flex-col gap-1">
					<span className="text-sm text-muted-foreground">
						Heading · font-heading
					</span>
					<p className="font-heading text-2xl uppercase">Score board</p>
				</div>
				<div className="flex flex-col gap-1">
					<span className="text-sm text-muted-foreground">
						Body · font-sans
					</span>
					<p className="font-sans text-base">
						Draw a tile, then play one that matches an open end of the train.
					</p>
				</div>
			</Section>

			<Section title="Buttons">
				<div className="overflow-x-auto">
					<table className="border-separate border-spacing-2">
						<thead>
							<tr>
								{variants.map((v) => (
									<th
										key={v}
										scope="col"
										className="px-1 text-left font-sans text-sm font-normal text-muted-foreground"
									>
										{v}
									</th>
								))}
							</tr>
						</thead>
						<tbody>
							{tones.map((t) => (
								<tr key={t}>
									{variants.map((v) => (
										<td key={v}>
											<Button tone={t} variant={v}>
												{t}
											</Button>
										</td>
									))}
								</tr>
							))}
						</tbody>
					</table>
				</div>
				<div className="flex flex-wrap items-center gap-3">
					<Button size="sm">Small</Button>
					<Button>Default</Button>
					<Button size="lg">Large</Button>
					<Button size="icon" aria-label="Add player">
						<PlusIcon />
					</Button>
					<Button disabled>Disabled</Button>
				</div>
			</Section>

			<Section title="Badges">
				{variants.map((v) => (
					<div key={v} className="flex flex-wrap items-center gap-2">
						<span className="w-full font-sans text-sm text-muted-foreground">
							{v}
						</span>
						{tones.map((t) => (
							<Badge key={t} tone={t} variant={v}>
								{t}
							</Badge>
						))}
					</div>
				))}
			</Section>

			<Section title="Alerts">
				{statusAlerts.map(({ status, icon: Icon, title, body }) => (
					<Alert key={status} tone={status} variant="soft">
						<Icon />
						<AlertTitle>{title}</AlertTitle>
						<AlertDescription>{body}</AlertDescription>
					</Alert>
				))}
				<Alert tone="primary" variant="solid">
					<InfoCircledIcon />
					<AlertTitle>Game saved</AlertTitle>
					<AlertDescription>
						Solid alerts carry the strongest signal.
					</AlertDescription>
				</Alert>
			</Section>

			<Section title="Toggles">
				<ToggleGroup defaultValue={["4"]} aria-label="Players">
					<ToggleGroupItem value="2">2 players</ToggleGroupItem>
					<ToggleGroupItem value="4">4 players</ToggleGroupItem>
					<ToggleGroupItem value="8">8 players</ToggleGroupItem>
				</ToggleGroup>
			</Section>

			<Section title="Form">
				<Card className="max-w-md">
					<CardHeader>
						<CardTitle>Join a game</CardTitle>
						<CardDescription>
							Enter the code shown on the host's screen.
						</CardDescription>
					</CardHeader>
					<CardContent>
						<FieldGroup>
							<Field>
								<FieldLabel htmlFor="game-code">Game code</FieldLabel>
								<Input id="game-code" placeholder="ABCD" />
							</Field>
							<Field data-invalid>
								<FieldLabel htmlFor="player-name">Player name</FieldLabel>
								<Input id="player-name" aria-invalid />
								<FieldError>
									Pick a name between 2 and 12 characters.
								</FieldError>
							</Field>
						</FieldGroup>
					</CardContent>
					<CardFooter>
						<Button>Join</Button>
					</CardFooter>
				</Card>
			</Section>

			<Section title="Categories">
				<div className="grid grid-cols-2 gap-6 md:grid-cols-5">
					{categories.map((c) => (
						<Tile
							key={c}
							label={c}
							pill={{
								backgroundColor: `var(--color-${c})`,
								color: `var(--color-on-${c})`,
							}}
						>
							<Train category={c} className="w-20" />
						</Tile>
					))}
					<Tile label="Mexican train">
						<MexicanTrain className="w-20" />
					</Tile>
				</div>
			</Section>

			<Section title="Surfaces">
				<div className="grid gap-6 sm:grid-cols-3">
					<div className="flex flex-col gap-1 rounded-2xl border-2 border-border bg-card p-4">
						<span className="font-heading text-sm uppercase">Card</span>
						<span className="text-sm text-muted-foreground">
							bg-card, raised on the page
						</span>
					</div>
					<div className="flex flex-col gap-1 rounded-2xl bg-muted p-4">
						<span className="font-heading text-sm uppercase">Panel</span>
						<span className="text-sm text-muted-foreground">
							bg-muted, quiet fill
						</span>
					</div>
					<div className="flex flex-col gap-1 rounded-2xl border-2 border-outline bg-card p-4 shadow-pop dark:border-border">
						<span className="font-heading text-sm uppercase">Pop</span>
						<span className="text-sm text-muted-foreground">
							shadow-pop, hard offset
						</span>
					</div>
				</div>
			</Section>
		</div>
	);
}
