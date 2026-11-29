import { Link } from "@tanstack/react-router";
import type React from "react";
import Footer from "@/components/index/Footer";

type LegalLayoutProps = {
	title: string;
	effectiveDate: string;
	children: React.ReactNode;
};

export const LegalLayout = ({ title, effectiveDate, children }: LegalLayoutProps) => (
	<div className="flex min-h-screen flex-col">
		<header className="w-full bg-secondary px-6 py-3 shadow-md">
			<div className="mx-auto flex max-w-[900px] items-center justify-between">
				<Link className="font-semibold text-lg" to="/">
					GYM TRACKER
				</Link>
				<Link className="text-sm hover:underline" to="/">
					Zpět na hlavní stránku
				</Link>
			</div>
		</header>
		<main className="mx-auto w-full max-w-[900px] flex-1 px-6 py-12 md:py-20">
			<h1 className="mb-2 font-bold text-3xl md:text-4xl">{title}</h1>
			<p className="mb-10 text-muted-foreground text-sm">Účinné od {effectiveDate}</p>
			<div className="space-y-8 text-base text-foreground/90 leading-relaxed">{children}</div>
		</main>
		<Footer />
	</div>
);

export const LegalSection = ({ heading, children }: { heading: string; children: React.ReactNode }) => (
	<section className="space-y-3">
		<h2 className="font-semibold text-foreground text-xl md:text-2xl">{heading}</h2>
		{children}
	</section>
);

export const LegalList = ({ children }: { children: React.ReactNode }) => (
	<ul className="list-disc space-y-2 pl-6">{children}</ul>
);

export const CONTACT_EMAIL = "jakub@jirak.dev";
export const OPERATOR_NAME = "Jakub Jirák";
export const EFFECTIVE_DATE = "29. 11. 2026";
