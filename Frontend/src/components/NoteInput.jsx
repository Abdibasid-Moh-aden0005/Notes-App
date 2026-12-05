// The white box and the green Add button, plus the extra note fields.
import { View, TextInput, Pressable, Text } from 'react-native';

export const TAGS = ['design', 'technology', 'sports'];

export default function NoteInput({
  value,
  onChangeText,
  summary,
  onChangeSummary,
  content,
  onChangeContent,
  tags,
  onToggleTag,
  onAdd,
  saving,
}) {
  return (
    <View className="my-0.5 px-6 py-3">
      <View className="flex-row">
        <TextInput
          className="flex-1 rounded-xl border-1 border-gray-400/100 bg-white px-4 py-3 text-base focus:border-green-600 focus:ring-1 focus:ring-green-600"
          placeholder="Write a new note..."
          placeholderTextColor="#9ca3af"
          value={value}
          onChangeText={onChangeText}
          editable={!saving}
        />
        <Pressable
          className="ml-2 justify-center rounded-xl bg-green-600 px-5 active:bg-green-700"
          onPress={onAdd}
          disabled={saving}>
          <Text className="text-base font-semibold text-white">{saving ? 'Adding...' : 'Add'}</Text>
        </Pressable>
      </View>

      <TextInput
        className="mt-2 rounded-xl border-1 border-gray-400/100 bg-white px-4 py-3 text-base focus:border-green-600 focus:ring-1 focus:ring-green-600"
        placeholder="Summary (optional)"
        placeholderTextColor="#9ca3af"
        value={summary}
        onChangeText={onChangeSummary}
        editable={!saving}
      />
      <TextInput
        className="mt-2 rounded-xl border-1 border-gray-400/100 bg-white px-4 py-3 text-base focus:border-green-600 focus:ring-1 focus:ring-green-600"
        placeholder="Content (optional)"
        placeholderTextColor="#9ca3af"
        value={content}
        onChangeText={onChangeContent}
        editable={!saving}
        multiline
      />

      <View className="mt-3 flex-row flex-wrap gap-2">
        {TAGS.map((tag) => {
          const active = tags.includes(tag);
          return (
            <Pressable
              key={tag}
              className={
                active
                  ? 'rounded-full bg-green-600 px-3 py-1.5'
                  : 'rounded-full border border-gray-300 bg-white px-3 py-1.5'
              }
              onPress={() => onToggleTag(tag)}
              disabled={saving}>
              <Text
                className={active ? 'text-xs font-semibold text-white' : 'text-xs text-gray-600'}>
                #{tag}
              </Text>
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}
