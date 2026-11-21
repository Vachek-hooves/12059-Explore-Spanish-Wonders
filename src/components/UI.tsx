import { useAdaptiveLayout } from '../hooks/useAdaptiveLayout';
import React, { useRef, useEffect } from 'react';
import {
  Animated,
  AccessibilityInfo,
  Pressable,
  Text,
  View,
  StyleSheet,
  ScrollView,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  ViewStyle,
  StyleProp,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from './Gradient';
import Svg, { Path, Circle, Rect } from 'react-native-svg';
import { colors as c, serif } from '../theme/theme';
export function Icon({
  name,
  size = 22,
  color = c.navy,
}: {
  name: string;
  size?: number;
  color?: string;
}) {
  const paths: Record<string, string> = {
    compass: 'M16 8l-3 5-5 3 3-5z',
    map: 'M3 5l6-2 6 2 6-2v16l-6 2-6-2-6 2z M9 3v16 M15 5v16',
    calculator:
      'M6 3h12v18H6z M9 7h6 M9 11h.01 M15 11h.01 M9 15h.01 M15 15h.01 M9 18h.01 M15 18h.01',
    book: 'M5 3h14v18H5z M8 7h8 M8 11h6 M5 17h14',
    camera: 'M3 7h4l2-3h6l2 3h4v13H3z',
    back: 'M14 5l-7 7 7 7',
    next: 'M9 5l7 7-7 7',
    bookmark: 'M6 3h12v18l-6-4-6 4z',
    share: 'M12 16V3 M8 7l4-4 4 4 M5 12v9h14v-9',
    search: 'M16 16l5 5',
    plus: 'M12 5v14 M5 12h14',
    close: 'M6 6l12 12 M18 6L6 18',
    check: 'M5 12l4 4L19 6',
    trash: 'M4 6h16 M9 6V3h6v3 M6 6l1 15h10l1-15 M10 10v7 M14 10v7',
    sun: 'M12 2v3 M12 19v3 M2 12h3 M19 12h3 M5 5l2 2 M17 17l2 2 M5 19l2-2 M17 7l2-2',
    pin: 'M12 22s8-8 8-14a8 8 0 10-16 0c0 6 8 14 8 14z',
    clock: 'M12 6v6l4 2',
    people: 'M3 21v-4c0-5 12-5 12 0v4 M17 13c4 0 4 4 4 8',
    fuel: 'M4 21V3h10v18 M4 10h10 M2 21h14 M14 7h3l3 4v7c0 3-4 3-4 0v-5',
    shuffle: 'M3 5h3l12 14h3 M17 15l4 4-4 3 M3 19h3L18 5h3 M17 2l4 3-4 4',
  };
  return (
    <Svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke={color}
      strokeWidth={1.7}
      strokeLinecap="round"
      strokeLinejoin="round"
    >
      <Path d={paths[name] || paths.compass} />
      {['compass', 'clock', 'sun'].includes(name) && (
        <Circle cx="12" cy="12" r={name === 'sun' ? 4 : 9} />
      )}
      {name === 'search' && <Circle cx="10" cy="10" r="7" />}
      {name === 'camera' && <Circle cx="12" cy="13" r="4" />}
      {name === 'people' && <Circle cx="9" cy="6" r="4" />}
      {name === 'pin' && <Circle cx="12" cy="8" r="3" />}
      {name === 'wallet' && <Rect x="3" y="5" width="18" height="15" rx="2" />}
    </Svg>
  );
}
export function Fade({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  const v = useRef(new Animated.Value(0)).current;
  useEffect(() => {
    AccessibilityInfo.isReduceMotionEnabled().then(reduced =>
      Animated.timing(v, {
        toValue: 1,
        duration: reduced ? 0 : 450,
        useNativeDriver: true,
      }).start(),
    );
  }, [v]);
  return (
    <Animated.View
      style={[
        {
          opacity: v,
          transform: [
            {
              translateY: v.interpolate({
                inputRange: [0, 1],
                outputRange: [14, 0],
              }),
            },
          ],
        },
        style,
      ]}
    >
      {children}
    </Animated.View>
  );
}
export function Screen({
  children,
  background = c.cream,
  tint = c.tint,
}: {
  children: React.ReactNode;
  background?: string;
  tint?: string;
}) {
  const inset = useSafeAreaInsets();
  return (
    <KeyboardAvoidingView
      style={{ flex: 1, backgroundColor: background }}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      {tint && (
        <LinearGradient
          colors={[tint, background]}
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 370,
          }}
        />
      )}
      <ScrollView
        keyboardShouldPersistTaps="handled"
        contentContainerStyle={{
          paddingTop: inset.top + 18,
          paddingBottom: inset.bottom + 105,
          paddingLeft: inset.left + 20,
          paddingRight: inset.right + 20,
          flexGrow: 1,
        }}
      >
        <Fade style={{ width: '100%', maxWidth: 1000, alignSelf: 'center' }}>
          {children}
        </Fade>
      </ScrollView>
    </KeyboardAvoidingView>
  );
}
export function Heading({
  children,
  small = false,
  light = false,
}: {
  children: React.ReactNode;
  small?: boolean;
  light?: boolean;
}) {
  return (
    <Text
      style={{
        fontFamily: serif,
        fontWeight: '700',
        fontSize: small ? 23 : 34,
        lineHeight: small ? 29 : 38,
        color: light ? c.white : c.navy,
        marginBottom: 14,
      }}
    >
      {children}
    </Text>
  );
}
export function Body({
  children,
  light = false,
}: {
  children: React.ReactNode;
  light?: boolean;
}) {
  return (
    <Text
      style={{
        fontSize: 15,
        lineHeight: 24,
        color: light ? c.lightText : c.muted,
        marginBottom: 12,
      }}
    >
      {children}
    </Text>
  );
}
export function Label({
  children,
  color = c.coral,
}: {
  children: React.ReactNode;
  color?: string;
}) {
  return (
    <Text
      style={{
        fontSize: 10,
        fontWeight: '800',
        letterSpacing: 2,
        color,
        marginBottom: 8,
      }}
    >
      {children}
    </Text>
  );
}
export function Button({
  title,
  onPress,
  secondary = false,
  disabled = false,
  icon,
}: {
  title: string;
  onPress: () => void;
  secondary?: boolean;
  disabled?: boolean;
  icon?: string;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={title}
      disabled={disabled}
      onPress={onPress}
      style={({ pressed }) => ({
        opacity: disabled ? 0.4 : pressed ? 0.75 : 1,
        flexShrink: 1,
      })}
    >
      <LinearGradient
        colors={secondary ? ['#FFFFFF', '#EAF4EC'] : [c.navy, c.primaryEnd]}
        style={s.button}
      >
        {icon && <Icon name={icon} color={secondary ? c.navy : c.white} />}
        <Text
          style={{
            color: secondary ? c.navy : c.white,
            fontWeight: '700',
            fontSize: 15,
            textAlign: 'center',
          }}
        >
          {title}
        </Text>
      </LinearGradient>
    </Pressable>
  );
}
export function IconButton({
  name,
  onPress,
  label,
  light = false,
}: {
  name: string;
  onPress: () => void;
  label: string;
  light?: boolean;
}) {
  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={label}
      onPress={onPress}
      style={[
        s.iconButton,
        { backgroundColor: light ? '#FFFFFF33' : '#FFFFFFCC' },
      ]}
    >
      <Icon name={name} color={light ? c.white : c.navy} />
    </Pressable>
  );
}
export function Card({
  children,
  style,
}: {
  children: React.ReactNode;
  style?: StyleProp<ViewStyle>;
}) {
  return <View style={[s.card, style]}>{children}</View>;
}
export function Search({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (s: string) => void;
  placeholder: string;
}) {
  return (
    <View style={s.search}>
      <Icon name="search" size={19} color={c.coral} />
      <TextInput
        style={s.input}
        value={value}
        onChangeText={onChange}
        placeholder={placeholder}
        placeholderTextColor={c.muted}
        accessibilityLabel={placeholder}
      />
      {!!value && (
        <IconButton
          name="close"
          label="Clear search"
          onPress={() => onChange('')}
        />
      )}
    </View>
  );
}
export function Chips({
  items,
  value,
  onChange,
}: {
  items: string[];
  value: string;
  onChange: (s: string) => void;
}) {
  return (
    <ScrollView
      horizontal
      showsHorizontalScrollIndicator={false}
      style={{ marginVertical: 14 }}
      contentContainerStyle={{ gap: 7 }}
    >
      {items.map(item => (
        <Pressable
          key={item}
          accessibilityRole="button"
          accessibilityState={{ selected: item === value }}
          onPress={() => onChange(item)}
          style={{
            paddingHorizontal: 16,
            paddingVertical: 11,
            borderRadius: 24,
            backgroundColor: item === value ? c.navy : c.white,
            borderWidth: 1,
            borderColor: c.line,
          }}
        >
          <Text
            style={{
              color: item === value ? c.white : c.navy,
              fontSize: 12,
              fontWeight: '600',
            }}
          >
            {item}
          </Text>
        </Pressable>
      ))}
    </ScrollView>
  );
}
export function Field({
  label,
  value,
  onChange,
  number = false,
  multiline = false,
  placeholder,
}: {
  label: string;
  value: string;
  onChange: (s: string) => void;
  number?: boolean;
  multiline?: boolean;
  placeholder?: string;
}) {
  return (
    <View style={{ marginBottom: 18 }}>
      <Label color={c.muted}>{label.toUpperCase()}</Label>
      <TextInput
        accessibilityLabel={label}
        style={[
          s.field,
          multiline && { height: 110, textAlignVertical: 'top' },
        ]}
        value={value}
        onChangeText={onChange}
        keyboardType={number ? 'decimal-pad' : 'default'}
        multiline={multiline}
        placeholder={placeholder || 'Enter ' + label.toLowerCase()}
        placeholderTextColor={c.muted}
      />
    </View>
  );
}
export function Empty({ title, text }: { title: string; text: string }) {
  return (
    <Card style={{ alignItems: 'center', paddingVertical: 36 }}>
      <View
        style={{
          padding: 23,
          backgroundColor: c.soft,
          borderRadius: 50,
          marginBottom: 20,
        }}
      >
        <Icon name="bookmark" color={c.coral} size={30} />
      </View>
      <Heading small>{title}</Heading>
      <Body>{text}</Body>
    </Card>
  );
}
export const useColumns = () =>
  useAdaptiveLayout().contentWidth >= 620 ? 2 : 1;
export const s = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: 12 },
  between: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 12,
  },
  card: {
    backgroundColor: c.white,
    borderRadius: 28,
    padding: 22,
    marginBottom: 14,
    borderWidth: 1,
    borderColor: c.line,
  },
  button: {
    padding: 18,
    borderRadius: 18,
    minHeight: 54,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  iconButton: {
    width: 42,
    height: 42,
    borderRadius: 23,
    alignItems: 'center',
    justifyContent: 'center',
  },
  search: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    backgroundColor: '#FFFFFFD9',
    borderRadius: 18,
    borderWidth: 1,
    borderColor: c.line,
    minHeight: 54,
  },
  input: { flex: 1, color: c.navy, fontSize: 15, padding: 12 },
  field: {
    backgroundColor: c.white,
    borderRadius: 18,
    padding: 18,
    fontSize: 16,
    color: c.navy,
    minHeight: 55,
  },
  section: { marginTop: 24 },
  grid: { flexDirection: 'row', flexWrap: 'wrap', gap: 14 },
});
