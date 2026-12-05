// The notes screen: load, add, toggle/edit, delete, error, loading, empty.
import { useCallback, useState } from 'react';
import { FlatList, RefreshControl, View, ActivityIndicator, Alert } from 'react-native';
import { useFocusEffect, useRouter } from 'expo-router';
import Header from '../components/Header';
import NoteInput from '../components/NoteInput';
import NoteItem from '../components/NoteItem';
import ErrorBanner from '../components/ErrorBanner';
import EmptyState from '../components/EmptyState';
import { getNotes, createNote, updateNote, deleteNote } from '../api/notes';
import { clearSession } from '../api/session';

export default function NotesScreen() {
  const router = useRouter();
  const [notes, setNotes] = useState([]);
  const [text, setText] = useState('');
  const [summary, setSummary] = useState('');
  const [content, setContent] = useState('');
  const [tags, setTags] = useState([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const loadNotes = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await getNotes();
      setNotes(data || []);
    } catch (e) {
      setError(e.message || 'Cannot reach the server: is it running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useFocusEffect(
    useCallback(() => {
      loadNotes();
    }, [loadNotes])
  );

  const handleAdd = async () => {
    const title = text.trim();
    if (!title) return;

    setSaving(true);
    try {
      const saved = await createNote({
        title,
        summary: summary.trim(),
        content: content.trim(),
        tags,
      });
      setNotes((prev) => [saved, ...prev]);
      setText('');
      setSummary('');
      setContent('');
      setTags([]);
    } catch (e) {
      setError(e.message || 'Could not save the note.');
    } finally {
      setSaving(false);
    }
  };

  const handleToggle = async (note) => {
    try {
      const updated = await updateNote(note._id, { done: !note.done });
      setNotes((prev) => prev.map((n) => (n._id === note._id ? updated : n)));
    } catch (e) {
      setError(e.message || 'Cannot update the note. Try again.');
    }
  };

  const toggleTag = (tag) => {
    setTags((prev) => (prev.includes(tag) ? prev.filter((t) => t !== tag) : [...prev, tag]));
  };

  const handleDelete = async (note) => {
    try {
      await deleteNote(note._id);
      setNotes((prev) => prev.filter((n) => n._id !== note._id));
    } catch (e) {
      setError(e.message || 'Could not delete the note.');
    }
  };

  const confirmDelete = (note) => {
    Alert.alert('Delete note ?', note.title, [
      { text: 'CANCEL', style: 'cancel' },
      { text: 'DELETE', style: 'destructive', onPress: () => handleDelete(note) },
    ]);
  };

  const handleLogout = async () => {
    await clearSession();
    router.replace('/');
  };

  const renderItem = ({ item }) => (
    <View className="px-4">
      <NoteItem
        note={item}
        onPress={() => handleToggle(item)}
        onLongPress={() => confirmDelete(item)}
      />
    </View>
  );

  if (loading) {
    return (
      <View className="flex-1 items-center justify-center bg-white">
        <ActivityIndicator size="large" color="#16a34a" />
      </View>
    );
  }

  return (
    <View className="flex-1 space-y-1 bg-gray-50">
      <Header count={notes.length} onLogout={handleLogout} />
      {error ? <ErrorBanner message={error} onRetry={loadNotes} /> : null}
      <NoteInput
        value={text}
        onChangeText={setText}
        summary={summary}
        onChangeSummary={setSummary}
        content={content}
        onChangeContent={setContent}
        tags={tags}
        onToggleTag={toggleTag}
        onAdd={handleAdd}
        saving={saving}
      />

      {notes.length === 0 ? (
        <EmptyState />
      ) : (
        <FlatList
          data={notes}
          keyExtractor={(item) => item._id}
          renderItem={renderItem}
          contentContainerClassName="pt-4"
          refreshControl={
            <RefreshControl refreshing={false} onRefresh={loadNotes} tintColor="#16a34a" />
          }
        />
      )}
    </View>
  );
}
