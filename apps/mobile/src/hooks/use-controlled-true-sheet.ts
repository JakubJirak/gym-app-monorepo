import { TrueSheet } from "@lodev09/react-native-true-sheet";
import { useCallback, useEffect, useRef } from "react";

export function useControlledTrueSheet(name: string, visible: boolean) {
	const isPresented = useRef(false);

	useEffect(() => {
		if (visible && !isPresented.current) {
			isPresented.current = true;
			TrueSheet.present(name).catch(() => {
				isPresented.current = false;
			});
		} else if (!visible && isPresented.current) {
			isPresented.current = false;
			TrueSheet.dismiss(name).catch(() => null);
		}
	}, [name, visible]);

	return useCallback(() => {
		isPresented.current = false;
	}, []);
}
