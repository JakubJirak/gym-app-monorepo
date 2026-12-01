import { useMutation, useQuery } from "convex/react";
import { router } from "expo-router";
import { Pencil } from "lucide-react-native";
import { useEffect, useState } from "react";
import { Keyboard, KeyboardAvoidingView, TextInput, View } from "react-native";
import ComponentHeader from "@/components/component-header";
import PrimaryButton from "@/components/primary-button";
import { api } from "../../../../../../../packages/convex/convex/_generated/api";

export default function Popis() {
	const userDescription = useQuery(api.description.getUserDescription);
	const [description, setDescription] = useState("");
	const setUserDescription = useMutation(api.profile.setUserDescription);

	useEffect(() => {
		if (userDescription) {
			setDescription(userDescription.description);
		}
	}, [userDescription]);

	const handleEdit = async () => {
		// Empty text removes the description.
		const trimmed = description.trim();
		Keyboard.dismiss();
		await setUserDescription({ description: trimmed });
		// Opened from "Účet a soukromí" – go back there.
		if (router.canGoBack()) {
			router.back();
		} else {
			router.replace("/profile/settings");
		}
	};

	return (
		<KeyboardAvoidingView behavior="padding" className="flex-1 bg-primary px-6" keyboardVerticalOffset={60}>
			<View className="gap-5">
				<ComponentHeader text="Změna popisu" />
				<TextInput
					autoFocus
					className="w-full rounded-2xl bg-secondary p-4 text-lg text-text caret-text"
					maxLength={20}
					onChangeText={setDescription}
					onSubmitEditing={handleEdit}
					returnKeyType="done"
					submitBehavior="blurAndSubmit"
					value={description}
				/>
			</View>
			<PrimaryButton className="mt-auto mb-4" icon={Pencil} label="Uložit popis" onPress={handleEdit} />
		</KeyboardAvoidingView>
	);
}
