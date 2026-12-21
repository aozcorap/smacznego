import { Stack } from 'expo-router';
import { colors } from '../theme';

// Jeder Bildschirm zeichnet seine eigene Kopfzeile.
export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerShown: false, contentStyle: { backgroundColor: colors.bg } }}>
      <Stack.Screen name="index" />
      <Stack.Screen name="recipe/[id]" />
      <Stack.Screen name="recipe/form" />
    </Stack>
  );
}
