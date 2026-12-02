// What the user sees when the list is empty.
import { View, Text } from "react-native";

export default function EmptyState() {
  return (
    <View className="items-center py-16">
      <Text className="text-5xl">🗒️</Text>
      <Text className="mt-3 text-gray-500">No notes yet</Text>
      <Text className="text-gray-400 text-sm mt-1">Add your first note above</Text>
    </View>
  );
}
