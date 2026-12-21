import { Pressable, StyleSheet, View, ViewProps } from 'react-native';
import { T } from './T';
import { Icon, IconName } from './Icon';
import { colors, radius, shadow, shadowSm } from '../theme';

export function Page({ children, style, maxWidth = 720, ...rest }: ViewProps & { maxWidth?: number }) {
  return (
    <View style={styles.pageOuter}>
      <View style={[styles.page, { maxWidth }, style]} {...rest}>{children}</View>
    </View>
  );
}

export function Card({ children, style }: ViewProps) {
  return <View style={[styles.card, style]}>{children}</View>;
}

export function SectionTitle({ children }: { children: string }) {
  return <T display style={styles.sectionTitle}>{children}</T>;
}

export function Chip({
  label, active, onPress, icon, dot,
}: { label: string; active?: boolean; onPress?: () => void; icon?: IconName; dot?: string }) {
  return (
    <Pressable onPress={onPress} style={({ pressed }) => [styles.chip, active && styles.chipActive, pressed && { opacity: 0.8 }]}>
      {icon ? <Icon name={icon} size={15} color={active ? '#fff' : colors.primary} /> : null}
      {dot && !active ? <View style={[styles.dot, { backgroundColor: dot }]} /> : null}
      <T style={[styles.chipText, active && styles.chipTextActive]}>{label}</T>
    </Pressable>
  );
}

export function Pill({ label, bg, fg, icon }: { label: string; bg: string; fg: string; icon?: IconName }) {
  return (
    <View style={[styles.pill, { backgroundColor: bg }]}>
      {icon ? <Icon name={icon} size={14} color={fg} /> : null}
      <T style={[styles.pillText, { color: fg }]}>{label}</T>
    </View>
  );
}

export function Button({
  title, onPress, variant = 'primary', disabled, icon,
}: { title: string; onPress: () => void; variant?: 'primary' | 'secondary' | 'danger'; disabled?: boolean; icon?: IconName }) {
  const fg = variant === 'primary' ? '#fff' : variant === 'danger' ? colors.danger : colors.primary;
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      style={({ pressed }) => [styles.button, styles[`button_${variant}`], disabled && { opacity: 0.45 }, pressed && { opacity: 0.85 }]}
    >
      {icon ? <Icon name={icon} size={18} color={fg} /> : null}
      <T style={[styles.buttonText, { color: fg }]}>{title}</T>
    </Pressable>
  );
}

export function IconButton({
  icon, onPress, label, color = colors.ink, active, size = 44,
}: { icon: IconName; onPress: () => void; label: string; color?: string; active?: boolean; size?: number }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityLabel={label}
      accessibilityRole="button"
      style={({ pressed }) => [styles.iconButton, { width: size, height: size, borderRadius: size / 2 }, pressed && { transform: [{ scale: 0.94 }] }]}
    >
      <Icon name={icon} size={size * 0.5} color={active ? colors.primary : color} outline={icon === 'heart' && !active} />
    </Pressable>
  );
}

const styles = StyleSheet.create({
  pageOuter: { flex: 1, backgroundColor: colors.bg, alignItems: 'center' },
  page: { flex: 1, width: '100%' },
  card: { backgroundColor: colors.card, borderRadius: radius.lg, padding: 18, ...shadow },
  sectionTitle: { fontSize: 20, fontWeight: '700', color: colors.ink, marginBottom: 10 },
  chip: {
    flexDirection: 'row', alignItems: 'center', gap: 6,
    paddingHorizontal: 14, paddingVertical: 9, borderRadius: radius.pill,
    backgroundColor: colors.card, borderWidth: 1, borderColor: colors.line,
  },
  chipActive: { backgroundColor: colors.primary, borderColor: colors.primary },
  chipText: { fontSize: 14, fontWeight: '600', color: colors.ink },
  chipTextActive: { color: '#fff' },
  dot: { width: 8, height: 8, borderRadius: 4 },
  pill: { flexDirection: 'row', alignItems: 'center', gap: 6, paddingHorizontal: 12, paddingVertical: 7, borderRadius: radius.pill },
  pillText: { fontSize: 13, fontWeight: '700' },
  button: {
    flexDirection: 'row', alignItems: 'center', justifyContent: 'center', gap: 8,
    paddingVertical: 14, paddingHorizontal: 18, borderRadius: radius.md,
  },
  button_primary: { backgroundColor: colors.primary },
  button_secondary: { backgroundColor: colors.primarySoft },
  button_danger: { backgroundColor: 'transparent', borderWidth: 1.5, borderColor: colors.danger },
  buttonText: { fontSize: 16, fontWeight: '700' },
  iconButton: { backgroundColor: '#fff', alignItems: 'center', justifyContent: 'center', ...shadowSm },
});
