// Start screen: no token -> login, a token -> the notes.
import { Redirect } from "expo-router";
import { useEffect, useState } from "react";
import { View, ActivityIndicator } from "react-native";
import { getToken, loadSession } from "../api/session";

export default function Start() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    (async () => {
      await loadSession();
      setReady(true);
    })();
  }, []);

  if (!ready) {
    return (
      <View className="flex-1 items-center justify-center">
        <ActivityIndicator size="large" />
      </View>
    );
  }

  const token = getToken();
  if (token) return <Redirect href="/notes" />;
  return <Redirect href="/login" />;
}
