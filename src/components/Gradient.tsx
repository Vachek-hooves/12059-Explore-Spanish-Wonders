import React from 'react';
import { View, StyleSheet } from 'react-native';
import NativeGradient from 'react-native-linear-gradient';
export default function Gradient({
  children,
  style,
  ...props
}: React.ComponentProps<typeof NativeGradient>) {
  const flat = StyleSheet.flatten(style);
  return (
    <View style={style} pointerEvents="box-none">
      <NativeGradient
        {...props}
        pointerEvents="none"
        style={[StyleSheet.absoluteFill, { borderRadius: flat?.borderRadius }]}
      />
      {children}
    </View>
  );
}
