// The red banner: a message the user understands, and a Try again button.
import { View, Text, Pressable } from "react-native";

export default function ErrorBanner({ message, onRetry }) {
  return (
    <View className="bg-red-50 border-b border-red-200 px-4 py-3">
      <Text className="text-red-700">{message}</Text>
      <Pressable
        className="mt-2 self-start bg-red-600 rounded-lg px-4 py-2 active:bg-red-700"
        onPress={onRetry}
      >
        <Text className="text-white font-semibold">Try again</Text>
      </Pressable>
    </View>
  );
}
