import { Stack } from 'expo-router';
// import { View, ActivityIndicator } from "react-native";
import '../global.css';

export default function RootLayout() {
  return (
    <Stack>
      <Stack.Screen name="index" options={{ headerShown: false }} />
      <Stack.Screen name="login" options={{ headerShown: false }} />
      <Stack.Screen name="notes" options={{ headerShown: false }} />
      <Stack.Screen name="note/[id]" options={{ title: 'Edit note' }} />
    </Stack>
  );
}
