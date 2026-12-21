import { useEffect, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { newVersionAvailable, reloadLatest } from '../lib/reload';
import { T } from './T';
import { colors } from '../theme';

// Leiste oben: „Neue Version verfügbar“. Prüft beim Start und wenn die App wieder in den Vordergrund kommt.
// Lädt nie von selbst neu, sondern nur auf Tipp (wie bei Airbike).
export function UpdateBanner() {
  const [show, setShow] = useState(false);

  useEffect(() => {
    const check = () => { newVersionAvailable().then((v) => v && setShow(true)); };
    const t = setTimeout(check, 1500);
    const onVisible = () => { if (document.visibilityState === 'visible') check(); };
    document.addEventListener('visibilitychange', onVisible);
    return () => { clearTimeout(t); document.removeEventListener('visibilitychange', onVisible); };
  }, []);

  if (!show) return null;
  return (
    <View style={styles.bar} accessibilityRole="alert">
      <T style={styles.text}>Neue Version verfügbar.</T>
      <Pressable onPress={reloadLatest} style={styles.btn} accessibilityLabel="Neue Version laden">
        <T style={styles.btnText}>Neu laden</T>
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  bar: {
    position: 'fixed', top: 0, left: 0, right: 0, zIndex: 50, flexDirection: 'row', alignItems: 'center',
    justifyContent: 'space-between', gap: 12, paddingHorizontal: 16, paddingVertical: 10, paddingTop: 'max(10px, env(safe-area-inset-top))',
    backgroundColor: colors.ink,
  } as object,
  text: { color: '#fff', fontSize: 15, fontWeight: '700', flex: 1 },
  btn: { backgroundColor: colors.primary, borderRadius: 999, paddingHorizontal: 16, paddingVertical: 8 },
  btnText: { color: '#fff', fontSize: 14, fontWeight: '800' },
});
