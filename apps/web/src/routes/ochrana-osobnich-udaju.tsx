import { createFileRoute, Link } from "@tanstack/react-router";
import {
	CONTACT_EMAIL,
	EFFECTIVE_DATE,
	LegalLayout,
	LegalList,
	LegalSection,
	OPERATOR_NAME,
} from "@/components/legal/LegalLayout";

export const Route = createFileRoute("/ochrana-osobnich-udaju")({
	component: PrivacyPolicy,
	head: () => ({
		meta: [
			{ title: "Zásady ochrany osobních údajů | GYM TRACKER" },
			{ name: "description", content: "Jak aplikace Gym Tracker zpracovává osobní údaje" },
		],
	}),
});

const mail = (
	<a className="underline underline-offset-4" href={`mailto:${CONTACT_EMAIL}`}>
		{CONTACT_EMAIL}
	</a>
);

function PrivacyPolicy() {
	return (
		<LegalLayout effectiveDate={EFFECTIVE_DATE} title="Zásady ochrany osobních údajů">
			<p>
				Tyto zásady popisují, jaké osobní údaje zpracovává webová a mobilní aplikace Gym Tracker (dále
				jen „aplikace“), proč je zpracovává a jaká máte práva. Zpracování probíhá v souladu s nařízením
				(EU) 2016/679 (GDPR) a zákonem č. 110/2019 Sb., o zpracování osobních údajů.
			</p>

			<LegalSection heading="1. Správce osobních údajů">
				<p>
					Správcem osobních údajů je {OPERATOR_NAME}, fyzická osoba, kontaktní e-mail: {mail}. Na
					tento e-mail můžete posílat veškeré dotazy a žádosti týkající se vašich osobních údajů.
				</p>
			</LegalSection>

			<LegalSection heading="2. Jaké údaje zpracováváme">
				<LegalList>
					<li>
						<strong>Údaje o účtu</strong>: jméno, e-mailová adresa a heslo (ukládá se pouze v
						zahashované podobě, nikdy v čitelné formě), datum vytvoření účtu.
					</li>
					<li>
						<strong>Tréninková data</strong>: tréninky, jejich názvy a data, cviky, série,
						opakování, použité váhy, poznámky, rutiny a kategorie, které si sami vytvoříte.
					</li>
					<li>
						<strong>Údaje v profilu</strong>: tělesná hmotnost, silové cíle (dřep, bench press,
						mrtvý tah) a popis profilu. Vyplnění těchto údajů je dobrovolné.
					</li>
					<li>
						<strong>Technické údaje</strong>: IP adresa a identifikace prohlížeče či zařízení
						(user agent) uložené k přihlašovací relaci, přihlašovací tokeny a technické záznamy
						serveru.
					</li>
				</LegalList>
				<p>
					Posíláme vám pouze e-maily nezbytné pro správu účtu (odkaz pro změnu hesla, ověření a
					změnu e-mailu, upozornění na změnu hesla), žádné marketingové e-maily.
				</p>
				<p>
					Nepoužíváme žádné analytické, reklamní ani sledovací nástroje a vaše údaje neprodáváme ani
					nepředáváme třetím stranám pro marketingové účely.
				</p>
			</LegalSection>

			<LegalSection heading="3. Účel a právní základ zpracování">
				<LegalList>
					<li>
						<strong>Poskytování aplikace</strong> (vytvoření a správa účtu, ukládání a
						synchronizace tréninků mezi webem a mobilní aplikací, statistiky): plnění smlouvy,
						tj. podmínek užití (čl. 6 odst. 1 písm. b GDPR).
					</li>
					<li>
						<strong>Zabezpečení a ochrana před zneužitím</strong> (správa přihlašovacích relací,
						omezení počtu požadavků, řešení chyb): oprávněný zájem správce na bezpečném provozu
						aplikace (čl. 6 odst. 1 písm. f GDPR).
					</li>
					<li>
						<strong>Tělesná hmotnost</strong>: tento údaj může být považován za údaj o
						zdravotním stavu. Zpracováváme ho pouze tehdy, když ho sami zadáte, a to na základě
						vašeho výslovného souhlasu (čl. 9 odst. 2 písm. a GDPR). Souhlas můžete kdykoli
						odvolat smazáním údaje z profilu nebo žádostí na {mail}.
					</li>
					<li>
						<strong>Komunikace s vámi</strong> (odpovědi na dotazy a žádosti): oprávněný zájem
						správce (čl. 6 odst. 1 písm. f GDPR).
					</li>
				</LegalList>
			</LegalSection>

			<LegalSection heading="4. Sdílení tréninků">
				<p>
					Pokud se rozhodnete trénink sdílet, vytvoří se veřejný odkaz. Kdokoli s tímto odkazem (i
					bez přihlášení) uvidí obsah tréninku, tedy datum, kategorii, cviky, série (váhu a počet
					opakování) a poznámky k cvikům, a také vaše jméno jako autora. Váš e-mail ani jiné
					tréninky se nezobrazují. Sdílení je zcela dobrovolné a v aplikaci ho můžete kdykoli
					vypnout.
				</p>
			</LegalSection>

			<LegalSection heading="5. Příjemci a zpracovatelé">
				<p>
					Vaše údaje zpřístupňujeme pouze těmto zpracovatelům, kteří nám pomáhají aplikaci
					provozovat:
				</p>
				<LegalList>
					<li>
						<strong>Convex, Inc.</strong> (USA): databáze a backend aplikace. Data jsou uložena
						v datovém centru v regionu EU West (Irsko, EU).
					</li>
					<li>
						<strong>Vlastní server provozovatele</strong>: provoz webové aplikace.
					</li>
					<li>
						<strong>Resend, Inc.</strong> (USA): odesílání e-mailů souvisejících s účtem (změna
						hesla, ověření a změna e-mailu). Zpracovává vaši e-mailovou adresu, jméno a obsah
						e-mailu.
					</li>
				</LegalList>
				<p>
					Databáze je uložena v EU, ale Convex i Resend jsou americké společnosti a e-maily jsou
					odesílány z USA, proto může docházet k předání osobních údajů do třetí země. Předání
					probíhá na základě odpovídajících záruk podle kapitoly V GDPR, zejména standardních
					smluvních doložek schválených Evropskou komisí, případně rámce EU-US Data Privacy
					Framework, pokud se na zpracovatele vztahuje.
				</p>
				<p>
					Jinak údaje třetím osobám nepředáváme, pokud nám to neukládá zákon (např. na žádost orgánů
					veřejné moci).
				</p>
			</LegalSection>

			<LegalSection heading="6. Jak dlouho údaje uchováváme">
				<LegalList>
					<li>
						Údaje o účtu, tréninková data a údaje v profilu uchováváme po dobu existence vašeho
						účtu. Účet můžete kdykoli smazat v profilu webové aplikace nebo v mobilní aplikaci
						(Profil → Účet a soukromí), data se tím okamžitě odstraní. Ze záloh zmizí nejpozději
						do 30 dnů.
					</li>
					<li>
						Přihlašovací relace a s nimi spojená IP adresa a user agent se mažou nejpozději den
						po vypršení relace. Relace vyprší po 7 dnech, kdy aplikaci nepoužíváte.
					</li>
					<li>
						Odeslané e-maily (adresa příjemce a obsah e-mailu) uchováváme 7 dní, poté se
						automaticky mažou. To platí i po smazání účtu, takže e-maily odeslané těsně před
						smazáním mohou být uloženy ještě nejvýše 7 dní. Odkazy v nich (změna hesla, ověření
						e-mailu) přestávají platit po 1 hodině.
					</li>
					<li>
						Kvůli ochraně před zneužitím evidujeme počet nedávných požadavků (např. odeslaných
						e-mailů). Ukládáme k tomu jen identifikátor účtu nebo otisk (hash) e-mailové adresy,
						nikoli adresu samotnou. Tyto záznamy slouží pouze k omezení počtu požadavků.
					</li>
					<li>Korespondenci s vámi uchováváme po dobu nezbytnou k vyřízení dotazu či žádosti.</li>
				</LegalList>
			</LegalSection>

			<LegalSection heading="7. Cookies a úložiště v zařízení">
				<p>
					Aplikace nepoužívá analytické, marketingové ani jiné sledovací cookies. Používáme pouze
					technicky nezbytné cookies, ke kterým podle zákona není potřeba váš souhlas:
				</p>
				<LegalList>
					<li>
						<strong>Přihlašovací cookies</strong>: udržují vás přihlášené, platnost končí
						odhlášením nebo vypršením relace.
					</li>
					<li>
						<strong>ui-theme</strong>: pamatuje si zvolený vzhled (světlý / tmavý režim).
					</li>
				</LegalList>
				<p>Mobilní aplikace ukládá přihlašovací token v zabezpečeném úložišti vašeho zařízení.</p>
			</LegalSection>

			<LegalSection heading="8. Vaše práva">
				<p>V souvislosti se zpracováním osobních údajů máte právo:</p>
				<LegalList>
					<li>na přístup ke svým osobním údajům a na jejich kopii,</li>
					<li>na opravu nepřesných údajů,</li>
					<li>na výmaz údajů (včetně zrušení celého účtu),</li>
					<li>na omezení zpracování,</li>
					<li>
						na přenositelnost údajů: kopii všech svých dat ve formátu JSON si můžete kdykoli
						stáhnout v profilu webové aplikace nebo v mobilní aplikaci (tlačítko „Stáhnout moje
						data“),
					</li>
					<li>vznést námitku proti zpracování založenému na oprávněném zájmu,</li>
					<li>
						kdykoli odvolat udělený souhlas, aniž by tím byla dotčena zákonnost předchozího
						zpracování.
					</li>
				</LegalList>
				<p>
					Svá práva můžete uplatnit e-mailem na {mail}. Na žádost odpovíme bez zbytečného odkladu,
					nejpozději do jednoho měsíce. Svůj účet včetně všech dat můžete také sami smazat a své
					jméno, e-mail a údaje v profilu upravit přímo v aplikaci, na webu v profilu a v mobilní
					aplikaci v sekci Profil → Účet a soukromí.
				</p>
				<p>
					Pokud se domníváte, že zpracování vašich údajů porušuje právní předpisy, máte právo podat
					stížnost u Úřadu pro ochranu osobních údajů, Pplk. Sochora 27, 170 00 Praha 7,{" "}
					<a
						className="underline underline-offset-4"
						href="https://uoou.gov.cz"
						rel="noopener noreferrer"
						target="_blank"
					>
						www.uoou.gov.cz
					</a>
					.
				</p>
			</LegalSection>

			<LegalSection heading="9. Zabezpečení">
				<p>
					Komunikace s aplikací probíhá šifrovaně (HTTPS), hesla jsou ukládána pouze v zahashované
					podobě a k datům má přístup jen přihlášený uživatel, kterému patří. Žádný systém však
					nelze zabezpečit absolutně.
				</p>
			</LegalSection>

			<LegalSection heading="10. Věk uživatelů">
				<p>
					Aplikace je určena osobám starším 15 let. Mladší osoby ji mohou používat pouze se
					souhlasem zákonného zástupce.
				</p>
			</LegalSection>

			<LegalSection heading="11. Automatizované rozhodování">
				<p>Nedochází k automatizovanému rozhodování ani profilování ve smyslu čl. 22 GDPR.</p>
			</LegalSection>

			<LegalSection heading="12. Změny zásad">
				<p>
					Tyto zásady můžeme průběžně aktualizovat. Aktuální znění je vždy dostupné na této stránce
					a o podstatných změnách vás budeme informovat v aplikaci nebo e-mailem. Viz také{" "}
					<Link className="underline underline-offset-4" to="/podminky-uziti">
						podmínky užití
					</Link>
					.
				</p>
			</LegalSection>
		</LegalLayout>
	);
}
