import { Link } from "@tanstack/react-router";
import { ChevronRight, Scale } from "lucide-react";
import { formatKg } from "@/components/vaha/period";

/** Current body weight; editing and history live on the /vaha page. */
const UserWeightLink = ({ weight }: { weight: string | null }) => (
	<Link className="flex items-center gap-3 rounded-md p-2 transition-colors hover:bg-accent/50" to="/vaha">
		<Scale className="text-orange" size={20} />
		<div className="min-w-0 flex-1">
			<p className="text-muted-foreground text-sm">Tělesná váha</p>
			<p>{weight ? formatKg(Number(weight)) : "Nenastaveno"}</p>
		</div>
		<span className="text-muted-foreground text-sm">Historie a graf</span>
		<ChevronRight className="text-muted-foreground" size={18} />
	</Link>
);

export default UserWeightLink;
