// One white card. Tap toggles done, long press asks before deleting.
import { View, Text, Pressable } from 'react-native';

export default function NoteItem({ note, onPress, onLongPress }) {
  const tags = note.tags || [];

  return (
    <Pressable
      className="mb-3 flex-row items-center rounded-xl bg-white px-4 py-4"
      onPress={onPress}
      onLongPress={onLongPress}>
      <View
        className={
          note.done
            ? 'mr-3 h-5 w-5 rounded-full bg-green-600'
            : 'mr-3 h-5 w-5 rounded-full border-2 border-gray-300'
        }
      />
      <View className="flex-1">
        <Text
          className={
            note.done ? 'text-base text-gray-400 line-through' : 'text-base text-gray-900'
          }>
          {note.title}
        </Text>
        {note.summary ? <Text className="mt-1 text-sm text-gray-500">{note.summary}</Text> : null}
        {tags.length > 0 ? (
          <View className="mt-2 flex-row flex-wrap gap-1.5">
            {tags.map((tag) => (
              <Text
                key={tag}
                className="rounded-full bg-green-50 px-2 py-0.5 text-xs text-green-700">
                #{tag}
              </Text>
            ))}
          </View>
        ) : null}
      </View>
    </Pressable>
  );
}
