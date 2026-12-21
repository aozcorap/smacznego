import { useState } from 'react';
import { Stack } from 'expo-router';
import { UpdateBanner } from '../components/UpdateBanner';
import { Welcome } from '../components/Welcome';
import { getUser } from '../lib/cloud';
import { colors } from '../theme';

// Jeder Bildschirm zeichnet seine eigene Kopfzeile. Ohne Namen zuerst die Willkommensseite.
export default function RootLayout() {
  const [user, setUser] = useState<string | null>(getUser());
  if (!user) return <Welcome onDone={() => setUser(getUser())} />;
  return (
    <>
      <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
        <Stack.Screen name="index" />
        <Stack.Screen name="recipe/[id]" />
        <Stack.Screen name="recipe/form" />
      </Stack>
      <UpdateBanner />
    </>
  );
}
