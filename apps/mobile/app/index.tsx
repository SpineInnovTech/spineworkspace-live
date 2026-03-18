/**
 * IntegrateWise Mobile — WebView shell
 *
 * Loads the web app in a native container. Provides a native app experience
 * while the full workspace runs in the web layer.
 */
import { WebView } from "react-native-webview";
import { View, StyleSheet, ActivityIndicator } from "react-native";
import { useSafeAreaInsets } from "react-native-safe-area-context";
import Constants from "expo-constants";

const APP_URL =
  Constants.expoConfig?.extra?.appUrl ||
  process.env.EXPO_PUBLIC_APP_URL ||
  "https://main.integratewise.pages.dev/app";

export default function HomeScreen() {
  const insets = useSafeAreaInsets();

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <WebView
        source={{ uri: APP_URL }}
        style={styles.webview}
        startInLoadingState
        renderLoading={() => (
          <View style={styles.loading}>
            <ActivityIndicator size="large" color="#059669" />
          </View>
        )}
        javaScriptEnabled
        domStorageEnabled
        sharedCookiesEnabled
        allowsBackForwardNavigationGestures
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: "#0C1222",
  },
  webview: {
    flex: 1,
    backgroundColor: "#0C1222",
  },
  loading: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: "center",
    alignItems: "center",
    backgroundColor: "#0C1222",
  },
});
