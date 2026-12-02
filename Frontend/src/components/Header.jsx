// Header gets two props: count (the number of notes) and onLogout.
import { View, Text, Pressable } from 'react-native';

export default function Header({ count, onLogout }) {
  return (
    <View className="bg-white px-5 pt-12 pb-4">
      <View className="flex-row items-center justify-between">
        <Text className="text-2xl font-bold text-gray-900">My Notes</Text>
        {onLogout && (
          <Pressable onPress={onLogout} hitSlop={10}>
            <Text className="text-sm font-semibold text-red-500">Log out</Text>
          </Pressable>
        )}
      </View>
      <Text className="mt-1 text-sm text-gray-500">
        {count} {count === 1 ? 'note' : 'notes'}
      </Text>
    </View>
  );
}
