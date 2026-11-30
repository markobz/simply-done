import React from 'react';
import { Pressable, StyleSheet, Text, TextInput as RNTextInput, View, ViewStyle } from 'react-native';
import * as Haptics from 'expo-haptics';
import { colors, radius, shadow, spacing, type } from '../theme';

export function BigButton({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  style,
}: {
  label: string;
  onPress: () => void;
  variant?: 'primary' | 'soft' | 'danger' | 'ghost';
  disabled?: boolean;
  style?: ViewStyle;
}) {
  const bg =
    variant === 'primary'
      ? colors.ink
      : variant === 'danger'
        ? colors.danger
        : variant === 'soft'
          ? colors.blueSoft
          : 'transparent';
  const fg =
    variant === 'primary' || variant === 'danger'
      ? colors.white
      : variant === 'soft'
        ? colors.ink
        : colors.inkSoft;

  return (
    <Pressable
      accessibilityRole="button"
      disabled={disabled}
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        styles.button,
        { backgroundColor: bg, opacity: disabled ? 0.4 : pressed ? 0.85 : 1 },
        variant === 'soft' && styles.buttonSoft,
        style,
      ]}
    >
      <Text style={[styles.buttonLabel, { color: fg }]}>{label}</Text>
    </Pressable>
  );
}

export function ActionCard({
  title,
  subtitle,
  icon,
  tint,
  tintSoft,
  onPress,
  wide = false,
}: {
  title: string;
  subtitle: string;
  icon: React.ReactNode;
  tint: string;
  tintSoft: string;
  onPress: () => void;
  wide?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={({ pressed }) => [
        styles.card,
        { backgroundColor: colors.surface },
        wide && styles.cardWide,
        pressed && styles.cardPressed,
      ]}
    >
      <View style={[styles.iconBadge, { backgroundColor: tintSoft }]}>
        <View style={[styles.iconRing, { borderColor: tint }]}>{icon}</View>
      </View>
      <Text style={styles.cardTitle}>{title}</Text>
      <Text style={styles.cardSubtitle} numberOfLines={3}>
        {subtitle}
      </Text>
    </Pressable>
  );
}

export function ScreenHeader({
  title,
  onBack,
  right,
}: {
  title: string;
  onBack: () => void;
  right?: React.ReactNode;
}) {
  return (
    <View style={styles.header}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel="Back"
        hitSlop={12}
        onPress={onBack}
        style={styles.backButton}
      >
        <Text style={styles.backArrow}>←</Text>
      </Pressable>
      <Text style={styles.headerTitle} numberOfLines={1}>
        {title}
      </Text>
      <View style={styles.headerRight}>{right}</View>
    </View>
  );
}

export function Banner({
  tone = 'success',
  text,
}: {
  tone?: 'success' | 'info' | 'warn';
  text: string;
}) {
  const bg = tone === 'success' ? colors.mintSoft : tone === 'warn' ? colors.peachSoft : colors.blueSoft;
  const fg = colors.ink;
  return (
    <View style={[styles.banner, { backgroundColor: bg }]}>
      <Text style={styles.bannerIcon}>{tone === 'success' ? '✓' : 'ℹ'}</Text>
      <Text style={[styles.bannerText, { color: fg }]}>{text}</Text>
    </View>
  );
}

export function Field({
  label,
  value,
  onChangeText,
  placeholder,
  multiline = false,
}: {
  label: string;
  value: string;
  onChangeText: (t: string) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  return (
    <View style={styles.field}>
      <Text style={styles.fieldLabel}>{label}</Text>
      <View style={[styles.fieldBox, multiline && styles.fieldBoxMultiline]}>
        <TextInputStyled
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          multiline={multiline}
        />
      </View>
    </View>
  );
}

function TextInputStyled(props: React.ComponentProps<typeof RNTextInput>) {
  return <RNTextInput {...props} />;
}

export function Chip({
  label,
  active,
  onPress,
}: {
  label: string;
  active?: boolean;
  onPress: () => void;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      onPress={() => {
        Haptics.selectionAsync().catch(() => {});
        onPress();
      }}
      style={[styles.chip, active && styles.chipActive]}
    >
      <Text style={[styles.chipLabel, active && styles.chipLabelActive]}>{label}</Text>
    </Pressable>
  );
}

export function Divider() {
  return <View style={styles.divider} />;
}

const styles = StyleSheet.create({
  button: {
    borderRadius: radius.pill,
    paddingVertical: 18,
    paddingHorizontal: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    minHeight: 60,
    ...shadow.button,
  },
  buttonSoft: {
    shadowOpacity: 0.06,
  },
  buttonLabel: {
    fontSize: type.heading,
    fontWeight: '700',
  },
  card: {
    flexGrow: 1,
    flexShrink: 1,
    flexBasis: '46%',
    borderRadius: radius.lg,
    padding: spacing.md + 2,
    ...shadow.card,
  },
  cardWide: {
    width: '100%',
    flexBasis: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  cardPressed: {
    transform: [{ scale: 0.98 }],
    opacity: 0.92,
  },
  iconBadge: {
    width: 56,
    height: 56,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: spacing.sm,
  },
  iconRing: {
    width: 30,
    height: 30,
    borderRadius: 10,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  cardTitle: {
    fontSize: type.heading,
    fontWeight: '700',
    color: colors.ink,
    marginBottom: 2,
  },
  cardSubtitle: {
    fontSize: type.small,
    color: colors.inkSoft,
    lineHeight: 19,
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    gap: spacing.sm,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: radius.pill,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    ...shadow.card,
  },
  backArrow: {
    fontSize: 22,
    color: colors.ink,
    fontWeight: '600',
  },
  headerTitle: {
    flex: 1,
    fontSize: type.title - 2,
    fontWeight: '800',
    color: colors.ink,
  },
  headerRight: {
    minWidth: 44,
    alignItems: 'flex-end',
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    borderRadius: radius.md,
    padding: spacing.md,
  },
  bannerIcon: {
    fontSize: 22,
    color: colors.ink,
    fontWeight: '800',
  },
  bannerText: {
    flex: 1,
    fontSize: type.body,
    fontWeight: '600',
    lineHeight: 23,
  },
  field: {
    marginBottom: spacing.md,
  },
  fieldLabel: {
    fontSize: type.small,
    fontWeight: '700',
    color: colors.inkSoft,
    marginBottom: spacing.xs + 2,
  },
  fieldBox: {
    backgroundColor: colors.surface,
    borderRadius: radius.md,
    borderWidth: 1,
    borderColor: colors.border,
    paddingHorizontal: spacing.md,
  },
  fieldBoxMultiline: {
    minHeight: 120,
    paddingVertical: spacing.sm + 2,
  },
  chip: {
    borderRadius: radius.pill,
    borderWidth: 1,
    borderColor: colors.border,
    backgroundColor: colors.surface,
    paddingVertical: 10,
    paddingHorizontal: 16,
    marginRight: spacing.sm,
    marginBottom: spacing.sm,
  },
  chipActive: {
    backgroundColor: colors.ink,
    borderColor: colors.ink,
  },
  chipLabel: {
    fontSize: type.small,
    fontWeight: '600',
    color: colors.ink,
  },
  chipLabelActive: {
    color: colors.white,
  },
  divider: {
    height: 1,
    backgroundColor: colors.border,
    marginVertical: spacing.md,
  },
});
