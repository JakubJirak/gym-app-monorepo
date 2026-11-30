import { Ionicons } from "@expo/vector-icons";
import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useQuery } from "convex/react";
import { useRouter } from "expo-router";
import { Plus } from "lucide-react-native";
import { useMemo, useState } from "react";
import { ActivityIndicator, Pressable, ScrollView, Text, TouchableOpacity, View } from "react-native";
import BodyWeightChart from "@/components/body-weight/body-weight-chart";
import BodyWeightSheet, { type BodyWeightEntry } from "@/components/body-weight/body-weight-sheet";
import EntryRow from "@/components/body-weight/entry-row";
import {
	diffColorClass,
	formatDiff,
	formatKg,
	PERIODS,
	type PeriodKey,
	periodWindow,
} from "@/components/body-weight/format";
import ComponentHeader from "@/components/component-header";
import { SettingsRow, SettingsSection } from "@/components/settings/settings-row";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

export default function TelesnaVaha() {
	const router = useRouter();
	const [periodKey, setPeriodKey] = useState<PeriodKey>("1m");
	// 0 = current month (or last three months), 1 = one step back, ...
	const [offset, setOffset] = useState(0);
	const [editing, setEditing] = useState<BodyWeightEntry | null>(null);

	const range = useMemo(() => periodWindow(periodKey, offset), [periodKey, offset]);

	const latest = useQuery(api.bodyWeights.latest);
	const earliestDate = useQuery(api.bodyWeights.earliestDate);
	// Only the selected window is loaded (index range on the server), not the whole history.
	const entries = useQuery(api.bodyWeights.list, { from: range.from, to: range.to });

	if (latest === undefined) {
		return (
			<View className="flex-1 items-center justify-center bg-primary">
				<ActivityIndicator color={COLORS.accent} size="large" />
			</View>
		);
	}

	const first = entries?.[0];
	const last = entries?.at(-1);
	const change = first && last && entries.length >= 2 ? last.weight - first.weight : null;
	const canGoBack = Boolean(earliestDate && range.from && earliestDate < range.from);
	const newestFirst = entries ? [...entries].reverse() : [];

	const selectPeriod = (key: PeriodKey) => {
		setPeriodKey(key);
		setOffset(0);
	};
	const openSheet = (entry: BodyWeightEntry | null) => {
		setEditing(entry);
		TrueSheet.present(NAMES.sheets.bodyWeight);
	};

	return (
		<View className="flex-1 bg-primary px-4">
			<ComponentHeader fallbackRoute="/profile" text="Tělesná váha" />
			<ScrollView contentContainerClassName="gap-6 pt-4 pb-28" showsVerticalScrollIndicator={false}>
				<View className="gap-1 rounded-xl bg-secondary p-4">
					<Text className="text-muted text-sm">Aktuální váha</Text>
					<Text className="font-bold text-4xl text-text">
						{latest ? formatKg(latest.weight) : "–"}
					</Text>
					{/* Always rendered (blank when there's no change), so the card keeps its height while switching. */}
					<Text className="mt-1.5 text-base text-muted">
						{change === null ? (
							" "
						) : (
							<>
								<Text className={diffColorClass(change)}>{formatDiff(change)}</Text>{" "}
								{range.description}
							</>
						)}
					</Text>
				</View>

				<View className="gap-3">
					<View className="flex-row gap-2 rounded-xl bg-secondary p-1">
						{PERIODS.map((p) => (
							<Pressable
								className={`flex-1 items-center rounded-lg py-2 ${p.key === periodKey ? "bg-accent" : ""}`}
								key={p.key}
								onPress={() => selectPeriod(p.key)}
							>
								<Text
									className={`font-semibold ${p.key === periodKey ? "text-text" : "text-muted"}`}
								>
									{p.label}
								</Text>
							</Pressable>
						))}
					</View>

					{range.navigable && (
						<View className="flex-row items-center justify-between">
							<TouchableOpacity
								accessibilityLabel="Předchozí období"
								className="size-10 items-center justify-center"
								disabled={!canGoBack}
								onPress={() => setOffset((value) => value + 1)}
							>
								<Ionicons
									color={canGoBack ? "white" : COLORS.inactive}
									name="chevron-back"
									size={22}
								/>
							</TouchableOpacity>
							<Text className="font-semibold text-lg text-text">{range.title}</Text>
							<TouchableOpacity
								accessibilityLabel="Další období"
								className="size-10 items-center justify-center"
								disabled={offset === 0}
								onPress={() => setOffset((value) => Math.max(0, value - 1))}
							>
								<Ionicons
									color={offset === 0 ? COLORS.inactive : "white"}
									name="chevron-forward"
									size={22}
								/>
							</TouchableOpacity>
						</View>
					)}

					{entries === undefined ? (
						<View className="h-56 items-center justify-center rounded-xl bg-secondary">
							<ActivityIndicator color={COLORS.accent} />
						</View>
					) : (
						<BodyWeightChart points={entries} />
					)}
				</View>

				{range.navigable ? (
					newestFirst.length > 0 && (
						<View className="gap-2">
							<Text className="px-1 font-semibold text-muted text-sm uppercase tracking-wider">
								Záznamy
							</Text>
							<View>
								{newestFirst.map((entry, index) => (
									<EntryRow
										entry={entry}
										isFirst={index === 0}
										isLast={index === newestFirst.length - 1}
										key={entry._id}
										onPress={openSheet}
										previous={newestFirst[index + 1]}
									/>
								))}
							</View>
						</View>
					)
				) : (
					<SettingsSection title="Záznamy">
						<SettingsRow
							icon="list-outline"
							label="Historie"
							last
							onPress={() => router.push("/profile/telesna-vaha-historie")}
							trailing={{ type: "nav" }}
						/>
					</SettingsSection>
				)}
			</ScrollView>

			<TouchableOpacity
				accessibilityLabel="Zapsat váhu"
				className="absolute right-8 bottom-8 z-50 rounded-full bg-accent p-3.5"
				onPress={() => openSheet(null)}
			>
				<Plus color="white" size={32} />
			</TouchableOpacity>

			<BodyWeightSheet
				entry={editing}
				lastWeight={latest?.weight ?? null}
				onDismiss={() => setEditing(null)}
			/>
		</View>
	);
}
