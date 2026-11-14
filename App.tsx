import React, { useState } from 'react';
import { StatusBar } from 'react-native';
import { GestureHandlerRootView } from 'react-native-gesture-handler';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { TravelProvider, useTravel } from './src/store/TravelStore';
import { Splash, Onboarding } from './src/screens/WelcomeScreens';
import { AppNavigator } from './src/navigation/AppNavigator';
function Root() {
  const [loaded, setLoaded] = useState(false);
  const { state, ready } = useTravel();
  return (
    <>
      <StatusBar
        barStyle={
          !loaded || !state.onboarded ? 'light-content' : 'dark-content'
        }
        backgroundColor="transparent"
        translucent
      />
      {!loaded || !ready ? (
        <Splash onDone={() => setLoaded(true)} />
      ) : !state.onboarded ? (
        <Onboarding />
      ) : (
        <AppNavigator />
      )}
    </>
  );
}
export default function App() {
  return (
    <GestureHandlerRootView style={{ flex: 1 }}>
      <SafeAreaProvider>
        <TravelProvider>
          <Root />
        </TravelProvider>
      </SafeAreaProvider>
    </GestureHandlerRootView>
  );
}
