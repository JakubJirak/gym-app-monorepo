import { convexQuery } from "@convex-dev/react-query";
import { useSuspenseQuery } from "@tanstack/react-query";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { api } from "../../../../../packages/convex/convex/_generated/api";

const VISIBLE_BY_DEFAULT = 2;
const ITEM_TERM_REGEX = /^([^-–]{2,40}?)\s+[-–]\s+(.+)$/;

// "2026-07-23" -> "23. 7. 2026" (no locale/timezone, so SSR and client render the same)
const formatReleaseDate = (isoDate: string) => {
	const [year, month, day] = isoDate.split("-").map(Number);
	return `${day}. ${month}. ${year}`;
};

// "Rutiny - popis..." -> term "Rutiny" + popis; items without a term are returned as plain text
const splitItem = (item: string) => {
	const match = item.match(ITEM_TERM_REGEX);
	return match ? { term: match[1], text: match[2] } : { term: null, text: item };
};

const News = () => {
	const { data: releases } = useSuspenseQuery(convexQuery(api.releases.list, {}));
	const [showAll, setShowAll] = useState(false);

	const visibleReleases = showAll ? releases : releases.slice(0, VISIBLE_BY_DEFAULT);
	const hiddenCount = releases.length - VISIBLE_BY_DEFAULT;

	return (
		<section className="w-full scroll-mt-20 bg-bg px-6 py-16 md:px-20 md:py-28 lg:px-32 lg:py-40" id="novinky">
			<div className="mx-auto flex max-w-[75%] flex-col xl:max-w-225">
				<h3 className="mb-12 font-bold text-2xl md:mb-16 md:text-4xl lg:text-5xl/14">NOVINKY</h3>

				<ol className="flex flex-col gap-14 md:gap-20">
					{visibleReleases.map((release) => (
						<li className="grid gap-x-10 md:grid-cols-[9rem_1fr]" key={release._id}>
							<div className="mb-4 md:mb-0">
								<p className="font-bold text-3xl md:text-4xl">{release.version}</p>
								<p className="mt-1 text-muted-foreground text-sm">
									{formatReleaseDate(release.releasedAt)}
								</p>
							</div>

							<div className="flex flex-col gap-6 md:pt-2">
								{release.description && (
									<p className="text-base text-foreground/90 md:text-lg">
										{release.description}
									</p>
								)}

								{release.sections.map((section) => (
									<div key={section.title}>
										<p className="mb-2 font-semibold text-muted-foreground text-sm">
											{section.title}
										</p>
										<ul className="flex flex-col gap-2">
											{section.items.map((item) => {
												const { term, text } = splitItem(item);
												return (
													<li
														className="relative pl-5 text-foreground/90 text-sm leading-relaxed before:absolute before:top-[0.6em] before:left-0 before:size-1.5 before:rounded-full before:bg-orange md:text-base"
														key={item}
													>
														{term && (
															<span className="font-semibold text-foreground">
																{term}:{" "}
															</span>
														)}
														{text}
													</li>
												);
											})}
										</ul>
									</div>
								))}
							</div>
						</li>
					))}
				</ol>

				{hiddenCount > 0 && (
					<Button
						className="mt-10 self-start md:ml-46"
						onClick={() => setShowAll((value) => !value)}
						variant="outline"
					>
						{showAll ? "Skrýt starší verze" : `Zobrazit starší verze (${hiddenCount})`}
					</Button>
				)}
			</div>
		</section>
	);
};

export default News;
