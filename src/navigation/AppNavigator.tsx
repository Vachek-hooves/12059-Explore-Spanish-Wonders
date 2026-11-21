import React from 'react';
import { View, Pressable, Text, ScrollView } from 'react-native';
import { NavigationContainer } from '@react-navigation/native';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import {
  createBottomTabNavigator,
  BottomTabBarProps,
} from '@react-navigation/bottom-tabs';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import LinearGradient from '../components/Gradient';
import { RootParams, TabsParams } from './types';
import { Icon } from '../components/UI';
import { colors as c } from '../theme/theme';
import { DiscoverScreen } from '../screens/DiscoverScreen';
import { PlaceScreen } from '../screens/PlaceScreen';
import { RegionScreen } from '../screens/AtlasScreen';
import { FactsScreen } from '../screens/FactsScreen';
import { useAdaptiveLayout } from '../hooks/useAdaptiveLayout';
import { PlannerScreen, CalculatorScreen } from '../screens/PlannerScreen';
import { JournalScreen, ArticleScreen } from '../screens/JournalScreen';
import {
  ChallengesScreen,
  ChallengeScreen,
  GalleryScreen,
} from '../screens/ChallengesScreen';
import { SettingsScreen } from '../screens/SettingsScreen';
const Stack = createNativeStackNavigator<RootParams>();
const Tab = createBottomTabNavigator<TabsParams>();
function TabBar({ state, navigation }: BottomTabBarProps) {
  const inset = useSafeAreaInsets();
  const { rail } = useAdaptiveLayout();
  const icons = ['compass', 'sun', 'calculator', 'book', 'camera'];
  return (
    <View
      style={{
        position: 'absolute',
        bottom: Math.max(inset.bottom, 12),
        top: rail ? inset.top + 12 : undefined,
        left: rail ? inset.left + 8 : inset.left + 20,
        right: rail ? undefined : inset.right + 20,
        width: rail ? 88 : undefined,
        alignItems: 'center',
      }}
    >
      <ScrollView
        showsVerticalScrollIndicator={false}
        contentContainerStyle={{
          flexDirection: rail ? 'column' : 'row',
          padding: 7,
          gap: rail ? 8 : 0,
        }}
        style={{
          padding: 0,
          borderRadius: 40,
          backgroundColor: '#FFFFFFF5',
          width: '100%',
          maxWidth: 570,
          shadowColor: '#143E2B',
          shadowOpacity: 0.22,
          shadowRadius: 16,
          shadowOffset: { width: 0, height: 9 },
          elevation: 9,
        }}
      >
        {state.routes.map((route, index) => {
          const focused = state.index === index;
          return (
            <Pressable
              key={route.key}
              accessibilityRole="tab"
              accessibilityState={{ selected: focused }}
              accessibilityLabel={route.name}
              onPress={() => {
                const event = navigation.emit({
                  type: 'tabPress',
                  target: route.key,
                  canPreventDefault: true,
                });
                if (!event.defaultPrevented) {
                  navigation.navigate(route.name);
                }
              }}
              style={{ flex: rail ? undefined : 1 }}
            >
              <LinearGradient
                colors={
                  focused ? [c.coral, c.accentEnd] : ['#FFFFFF00', '#FFFFFF00']
                }
                style={{
                  minHeight: rail ? 60 : 49,
                  paddingVertical: 5,
                  borderRadius: 28,
                  alignItems: 'center',
                  justifyContent: 'center',
                }}
              >
                <Icon name={icons[index]} color={focused ? 'white' : c.navy} />
                {rail && (
                  <Text
                    style={{
                      fontSize: 10,
                      color: focused ? 'white' : c.navy,
                      marginTop: 4,
                    }}
                  >
                    {route.name}
                  </Text>
                )}
              </LinearGradient>
            </Pressable>
          );
        })}
      </ScrollView>
    </View>
  );
}
function Tabs() {
  const inset = useSafeAreaInsets();
  const { rail } = useAdaptiveLayout();
  return (
    <Tab.Navigator
      screenOptions={{
        headerShown: false,
        animation: 'fade',
        sceneStyle: { marginLeft: rail ? 104 + inset.left : 0 },
      }}
      tabBar={props => <TabBar {...props} />}
    >
      <Tab.Screen name="Discover" component={DiscoverScreen} />
      <Tab.Screen name="Facts" component={FactsScreen} />
      <Tab.Screen name="Planner" component={PlannerScreen} />
      <Tab.Screen name="Journal" component={JournalScreen} />
      <Tab.Screen name="Challenges" component={ChallengesScreen} />
    </Tab.Navigator>
  );
}
export function AppNavigator() {
  return (
    <NavigationContainer>
      <Stack.Navigator
        screenOptions={{
          headerShown: false,
          contentStyle: { backgroundColor: c.cream },
          animation: 'slide_from_right',
        }}
      >
        <Stack.Screen name="Main" component={Tabs} />
        <Stack.Screen name="Place" component={PlaceScreen} />
        <Stack.Screen name="Article" component={ArticleScreen} />
        <Stack.Screen name="Region" component={RegionScreen} />
        <Stack.Screen name="Calculator" component={CalculatorScreen} />
        <Stack.Screen name="Challenge" component={ChallengeScreen} />
        <Stack.Screen name="Gallery" component={GalleryScreen} />
        <Stack.Screen name="Settings" component={SettingsScreen} />
      </Stack.Navigator>
    </NavigationContainer>
  );
}
