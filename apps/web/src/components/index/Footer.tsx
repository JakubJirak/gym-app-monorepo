import { Link } from "@tanstack/react-router";

const Footer = () => (
	<footer className="flex w-full flex-wrap items-center justify-center gap-x-4 gap-y-2 bg-bg px-6 py-6 text-lg">
		<Link className="hover:underline" to="/podminky-uziti">
			Podmínky užití
		</Link>
		<span className="text-muted-foreground">|</span>
		<Link className="hover:underline" to="/ochrana-osobnich-udaju">
			Ochrana osobních údajů
		</Link>
		<span className="text-muted-foreground">|</span>
		<a className="hover:underline" href="https://jakub.jirak.dev/" rel="noopener noreferrer" target="_blank">
			Jakub Jirák 2026
		</a>
	</footer>
);

export default Footer;
