import { openBrowserAsync, WebBrowserPresentationStyle } from "expo-web-browser";

/** Opens a web page in an in-app browser (Custom Tabs on Android), so the user stays in the app. */
export const openLink = (url: string) =>
	openBrowserAsync(url, { presentationStyle: WebBrowserPresentationStyle.PAGE_SHEET });
