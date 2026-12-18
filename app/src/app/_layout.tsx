import { Stack } from 'expo-router';

export default function RootLayout() {
  return (
    <Stack screenOptions={{ headerTintColor: '#2e7d32' }}>
      <Stack.Screen name="index" options={{ title: 'Smacznego' }} />
      <Stack.Screen name="recipe/[id]" options={{ title: 'Rezept' }} />
      <Stack.Screen name="recipe/form" options={{ title: 'Rezept', presentation: 'modal' }} />
    </Stack>
  );
}
