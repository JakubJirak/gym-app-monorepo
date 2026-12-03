import { createFileRoute, Link } from "@tanstack/react-router";
import {
	CONTACT_EMAIL,
	EFFECTIVE_DATE,
	LegalLayout,
	LegalList,
	LegalSection,
	OPERATOR_NAME,
} from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/podminky-uziti")({
	component: TermsOfService,
	head: () => ({
		meta: [
			{ title: "Podmínky užití | GYM TRACKER" },
			{ name: "description", content: "Podmínky užití aplikace Gym Tracker" },
		],
	}),
});

const mail = (
	<a className="underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
		{CONTACT_EMAIL}
	</a>
);

function TermsOfService() {
	return (
		<LegalLayout effectiveDate={EFFECTIVE_DATE} title="Podmínky užití">
			<LegalSection heading="1. Úvodní ustanovení">
				<p>
					Tyto podmínky upravují užívání webové a mobilní aplikace Gym Tracker (dále jen
					„aplikace“). Provozovatelem aplikace je {OPERATOR_NAME}, fyzická osoba, kontaktní e-mail:{" "}
					{mail} (dále jen „provozovatel“).
				</p>
				<p>
					Registrací nebo používáním aplikace potvrzujete, že jste se s těmito podmínkami seznámili
					a souhlasíte s nimi. Pokud s nimi nesouhlasíte, aplikaci prosím nepoužívejte.
				</p>
			</LegalSection>

			<LegalSection heading="2. Popis služby">
				<p>
					Aplikace slouží k zaznamenávání a sledování tréninků: tréninků, cviků, sérií, rutin,
					tělesné hmotnosti a silových cílů, včetně statistik a synchronizace mezi webem a mobilní
					aplikací. Aplikace je poskytována <strong>zdarma</strong>. Zdrojový kód aplikace je
					veřejně dostupný na GitHubu.
				</p>
				<p>
					Mobilní aplikace pro Android je distribuována jako instalační soubor (APK) prostřednictvím
					GitHubu, nikoli přes Google Play. Instalaci provádíte na vlastní odpovědnost a soubor
					stahujte pouze z oficiálních odkazů na tomto webu.
				</p>
			</LegalSection>

			<LegalSection heading="3. Uživatelský účet">
				<LegalList>
					<li>
						Pro používání aplikace je nutné vytvořit účet. Při registraci uvádějte pravdivé
						údaje.
					</li>
					<li>
						Jste odpovědní za zabezpečení svého hesla a za veškerou činnost provedenou pod vaším
						účtem. Pokud zjistíte zneužití účtu, kontaktujte nás.
					</li>
					<li>
						Aplikace je určena osobám starším 15 let. Mladší osoby ji mohou používat pouze se
						souhlasem zákonného zástupce.
					</li>
					<li>
						Každý uživatel smí mít pouze účet pro vlastní potřebu, účet nesmí převádět na jiné
						osoby.
					</li>
				</LegalList>
			</LegalSection>

			<LegalSection heading="4. Pravidla užívání">
				<p>Při používání aplikace je zakázáno zejména:</p>
				<LegalList>
					<li>
						zasahovat do technického fungování aplikace, obcházet její zabezpečení nebo omezení,
					</li>
					<li>přetěžovat aplikaci automatizovanými požadavky,</li>
					<li>pokoušet se získat přístup k cizím účtům nebo datům,</li>
					<li>
						vkládat do aplikace (zejména do sdílených tréninků, názvů a popisů) obsah, který je
						protiprávní, urážlivý nebo porušuje práva třetích osob.
					</li>
				</LegalList>
			</LegalSection>

			<LegalSection heading="5. Vaše data a sdílený obsah">
				<p>
					Data, která do aplikace vložíte, zůstávají vaše. Provozovateli udělujete pouze oprávnění,
					které je nezbytné k jejich uložení, zpracování a zobrazení v rámci aplikace.
				</p>
				<p>
					Pokud trénink nasdílíte, bude dostupný komukoli s odkazem, včetně vašeho jména jako
					autora. Za obsah, který sdílíte, odpovídáte vy. Provozovatel může sdílení obsahu, který
					porušuje tyto podmínky, zrušit.
				</p>
				<p>
					Podrobnosti o zpracování osobních údajů najdete v{" "}
					<Link className="underline underline-offset-4" to="/ochrana-osobnich-udaju">
						zásadách ochrany osobních údajů
					</Link>
					.
				</p>
			</LegalSection>

			<LegalSection heading="6. Zdravotní upozornění">
				<p>
					Aplikace slouží pouze k evidenci tréninků. Obsah aplikace, včetně tipů, statistik a cílů,
					<strong> není zdravotní, lékařskou ani trenérskou radou</strong>. Před zahájením nového
					tréninkového programu, zejména máte-li zdravotní potíže, se poraďte s lékařem nebo
					kvalifikovaným odborníkem. Cvičíte na vlastní odpovědnost.
				</p>
			</LegalSection>

			<LegalSection heading="7. Dostupnost a odpovědnost">
				<LegalList>
					<li>
						Aplikace je poskytována zdarma, „tak jak je“, bez záruky nepřetržité dostupnosti
						nebo bezchybnosti. Provozovatel může aplikaci kdykoli upravit, dočasně omezit nebo
						ukončit její provoz. O ukončení provozu bude uživatele s přiměřeným předstihem
						informovat, aby si mohli svá data vyžádat.
					</li>
					<li>
						Provozovatel se snaží data chránit a zálohovat, nemůže však zaručit, že nedojde k
						jejich ztrátě.
					</li>
					<li>
						V rozsahu, který připouští právní předpisy, provozovatel neodpovídá za škodu
						vzniklou používáním nebo nemožností používání aplikace. Tím nejsou dotčena práva,
						která vám jako spotřebiteli náleží podle zákona a která nelze smluvně vyloučit.
					</li>
				</LegalList>
			</LegalSection>

			<LegalSection heading="8. Zrušení účtu">
				<p>
					Účet můžete kdykoli smazat v profilu webové aplikace nebo v mobilní aplikaci (Profil →
					Účet a soukromí) po zadání hesla, případně žádostí zaslanou na {mail}. Smazáním účtu se
					trvale odstraní i všechna vaše data, ze záloh zmizí nejpozději do 30 dnů. Provozovatel
					může účet zrušit nebo zablokovat, pokud uživatel závažně nebo opakovaně porušuje tyto
					podmínky.
				</p>
			</LegalSection>

			<LegalSection heading="9. Změny podmínek">
				<p>
					Provozovatel může tyto podmínky změnit. O podstatných změnách vás bude informovat v
					aplikaci nebo e-mailem s předstihem. Pokud se změnou nesouhlasíte, můžete účet zrušit.
					Pokračováním v používání aplikace po nabytí účinnosti změn vyjadřujete se změnou souhlas.
				</p>
			</LegalSection>

			<LegalSection heading="10. Závěrečná ustanovení">
				<p>
					Tyto podmínky se řídí právním řádem České republiky, zejména zákonem č. 89/2012 Sb.,
					občanský zákoník. Případné spory se strany budou snažit řešit nejprve smírně,
					prostřednictvím e-mailu {mail}. Jako spotřebitel se můžete obrátit také na Českou obchodní
					inspekci (
					<a
						className="underline underline-offset-4"
						href="https://adr.coi.cz"
						rel="noopener noreferrer"
						target="_blank"
					>
						adr.coi.cz
					</a>
					), která zajišťuje mimosoudní řešení spotřebitelských sporů.
				</p>
			</LegalSection>
		</LegalLayout>
	);
}
