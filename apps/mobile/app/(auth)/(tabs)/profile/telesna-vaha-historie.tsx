import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { usePaginatedQuery } from "convex/react";
import { useState } from "react";
import { ActivityIndicator, FlatList, Text, View } from "react-native";
import BodyWeightSheet, { type BodyWeightEntry } from "@/components/body-weight/body-weight-sheet";
import EntryRow from "@/components/body-weight/entry-row";
import ComponentHeader from "@/components/component-header";
import { COLORS } from "@/constants/COLORS";
import { NAMES } from "@/constants/NAMES";
import { api } from "../../../../../../packages/convex/convex/_generated/api";

const PAGE_SIZE = 30;
const SHEET_NAME = `${NAMES.sheets.bodyWeight}-history`;

/** Full body weight history, newest first, loaded page by page while scrolling. */
export default function TelesnaVahaHistorie() {
	const { results, status, loadMore } = usePaginatedQuery(
		api.bodyWeights.listPage,
		{},
		{ initialNumItems: PAGE_SIZE }
	);
	const [editing, setEditing] = useState<BodyWeightEntry | null>(null);

	const openEdit = (entry: BodyWeightEntry) => {
		setEditing(entry);
		TrueSheet.present(SHEET_NAME);
	};

	return (
		<View className="flex-1 bg-primary px-4">
			<ComponentHeader fallbackRoute="/profile/telesna-vaha" text="Historie váhy" />
			{status === "LoadingFirstPage" ? (
				<View className="flex-1 items-center justify-center">
					<ActivityIndicator color={COLORS.accent} size="large" />
				</View>
			) : (
				<FlatList
					contentContainerClassName="pt-4 pb-10"
					data={results}
					keyExtractor={(entry) => entry._id}
					ListEmptyComponent={<Text className="px-1 text-muted">Zatím tu nic není.</Text>}
					ListFooterComponent={
						status === "LoadingMore" ? (
							<ActivityIndicator className="py-4" color={COLORS.accent} />
						) : null
					}
					onEndReached={() => {
						if (status === "CanLoadMore") {
							loadMore(PAGE_SIZE);
						}
					}}
					onEndReachedThreshold={0.5}
					renderItem={({ item, index }) => (
						<EntryRow
							entry={item}
							isFirst={index === 0}
							isLast={index === results.length - 1}
							onPress={openEdit}
							previous={results[index + 1]}
						/>
					)}
					showsVerticalScrollIndicator={false}
				/>
			)}

			<BodyWeightSheet
				entry={editing}
				lastWeight={null}
				onDismiss={() => setEditing(null)}
				sheetName={SHEET_NAME}
			/>
		</View>
	);
}
