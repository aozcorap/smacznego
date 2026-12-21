import { useState } from 'react';
import { StyleSheet, TextInput, View } from 'react-native';
import { createUser, loginUser, LoginResult } from '../lib/cloud';
import { Button, Card, Page } from './ui';
import { Icon } from './Icon';
import { T } from './T';
import { colors, inputBase } from '../theme';

const MESSAGES: Record<Exclude<LoginResult, 'ok'>, string> = {
  taken: 'Dieser Name ist schon vergeben. Such dir einen anderen aus.',
  unknown: 'Diesen Namen gibt es nicht. Prüfe die Schreibweise oder lege ihn neu an.',
  offline: 'Keine Verbindung. Versuche es gleich noch einmal.',
  invalid: 'Der Name muss 2 bis 30 Zeichen haben.',
};

// Erster Start auf einem Gerät: Name wählen. Auf dem zweiten Gerät denselben Namen mit „Ich habe schon einen Namen“ nutzen.
export function Welcome({ onDone }: { onDone: () => void }) {
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [focus, setFocus] = useState(false);

  const run = async (fn: (n: string) => Promise<LoginResult>) => {
    setBusy(true);
    setError('');
    const r = await fn(name);
    setBusy(false);
    if (r === 'ok') onDone();
    else setError(MESSAGES[r]);
  };

  return (
    <Page maxWidth={480}>
      <View style={styles.wrap}>
        <View style={styles.logo}><Icon name="heart" size={34} color="#fff" /></View>
        <T display style={styles.title}>Willkommen bei Smacznego</T>
        <T style={styles.text}>
          Wie heißt du? Unter diesem Namen liegt dein Rezeptkatalog. Auf einem anderen Gerät gibst du denselben Namen ein und siehst dieselben Rezepte.
        </T>
        <Card style={{ gap: 12 }}>
          <T style={styles.label}>Dein Name</T>
          <TextInput
            style={[styles.input, focus && styles.inputFocus]} onFocus={() => setFocus(true)} onBlur={() => setFocus(false)} value={name} onChangeText={setName} placeholder="z. B. Ahmet" placeholderTextColor={colors.muted}
            autoCapitalize="none" autoCorrect={false} maxLength={30} accessibilityLabel="Name"
            onSubmitEditing={() => name.trim() && run(createUser)}
          />
          {error ? <T style={styles.error}>{error}</T> : null}
          <Button title={busy ? 'Einen Moment …' : 'Neu anlegen'} onPress={() => run(createUser)} disabled={busy || !name.trim()} />
          <Button title="Ich habe schon einen Namen" variant="secondary" onPress={() => run(loginUser)} disabled={busy || !name.trim()} />
        </Card>
      </View>
    </Page>
  );
}

const styles = StyleSheet.create({
  wrap: { flex: 1, justifyContent: 'center', padding: 20, gap: 16 },
  logo: { width: 64, height: 64, borderRadius: 20, backgroundColor: colors.primary, alignItems: 'center', justifyContent: 'center' },
  title: { fontSize: 30, lineHeight: 34, fontWeight: '800', letterSpacing: -0.5 },
  text: { fontSize: 16, lineHeight: 23, color: colors.muted },
  label: { fontSize: 14, fontWeight: '800', color: colors.ink },
  input: {
    ...inputBase, fontSize: 20, minHeight: 58, paddingHorizontal: 16, borderRadius: 14,
    borderWidth: 2, borderColor: '#B9A3AA', backgroundColor: '#fff',
  },
  inputFocus: { borderColor: colors.primary, outlineStyle: 'none' } as object,
  error: { color: colors.primaryDark, fontWeight: '700' },
});
