// Login screen: log in, create account, stay logged in, log out.
import { useState } from 'react';
import { View, Text, TextInput, Pressable, ScrollView, Alert } from 'react-native';
import { Link, router } from 'expo-router';
import { login, register } from '../api/auth';
import { saveSession, clearSession } from '../api/session';

export default function Login() {
  const [mode, setMode] = useState('login'); // "login" | "register"
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [fullname, setFullname] = useState('');
  const [error, setError] = useState(null);
  const [busy, setBusy] = useState(false);

  const doLogin = async () => {
    setError(null);
    setBusy(true);
    try {
      const { token } = await login(email.trim(), password);
      await saveSession(token);
      router.replace('/notes');
    } catch (e) {
      setError(e.message || 'Cannot reach the server. Is it running?');
    } finally {
      setBusy(false);
    }
  };

  const doRegister = async () => {
    setError(null);
    setBusy(true);
    try {
      const { token } = await register(fullname.trim(), email.trim(), password);
      await saveSession(token);
      router.replace('/notes');
    } catch (e) {
      setError(e.message || 'Could not create the account.');
    } finally {
      setBusy(false);
    }
  };

  const handleSubmit = () => {
    if (mode === 'login') doLogin();
    else doRegister();
  };

  const handleLogout = async () => {
    await clearSession();
    router.replace('/');
  };

  const buttonLabel =
    mode === 'login'
      ? busy
        ? 'Logging in...'
        : 'Log in'
      : busy
        ? 'Creating...'
        : 'Create account';

  return (
    <ScrollView className="flex-1 bg-white px-5">
      <View className="mt-16 min-h-screen flex-1 justify-center">
        <Text className="text-center text-3xl font-bold text-gray-900">My Notes</Text>
        <Text className="mt-1 text-center text-gray-500">Login to see your notes</Text>

        {error ? <Text className="mt-4 text-center text-sm text-red-600">{error}</Text> : null}

        {mode === 'register' ? (
          <TextInput
            className="mt-6 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
            placeholder="Full name"
            value={fullname}
            onChangeText={setFullname}
          />
        ) : null}

        <TextInput
          className="mt-4 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
          placeholder="Email"
          autoCapitalize="none"
          keyboardType="email-address"
          value={email}
          onChangeText={setEmail}
        />
        <TextInput
          className="mt-2 rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-gray-900"
          placeholder="Password"
          secureTextEntry
          value={password}
          onChangeText={setPassword}
        />

        <Pressable
          className="mt-6 items-center rounded-xl bg-green-600 py-3 active:bg-green-700"
          onPress={handleSubmit}
          disabled={busy}>
          <Text className="font-semibold text-white">{buttonLabel}</Text>
        </Pressable>

        <Pressable
          className="mt-4 items-center"
          onPress={() => {
            setMode(mode === 'login' ? 'register' : 'login');
            setError(null);
          }}>
          <Text className="text-green-600">
            {mode === 'login' ? 'Create an account' : 'Already have an account? Log in'}
          </Text>
        </Pressable>
      </View>
    </ScrollView>
  );
}
