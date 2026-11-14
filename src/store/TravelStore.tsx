import React, {
  createContext,
  useContext,
  useEffect,
  useRef,
  useState,
} from 'react';
import AsyncStorage from '@react-native-async-storage/async-storage';
import { Alert } from 'react-native';
import { initial, migrateState, State } from './state';
const Context = createContext<{
  state: State;
  ready: boolean;
  update: (fn: (s: State) => State) => void;
}>({ state: initial, ready: false, update: () => {} });
export function TravelProvider({ children }: { children: React.ReactNode }) {
  const [state, setState] = useState(initial);
  const [ready, setReady] = useState(false);
  const queue = useRef(Promise.resolve());
  const current = useRef(initial);
  const writable = useRef(false);
  useEffect(() => {
    AsyncStorage.getItem('spanish-wonders-v1')
      .then(raw => {
        if (raw) {
          const v = JSON.parse(raw);
          current.current = migrateState(v);
          setState(current.current);
        }
        writable.current = true;
      })
      .catch(() =>
        Alert.alert(
          'Storage unavailable',
          'Your saved data could not be loaded. Please restart before making changes.',
        ),
      )
      .finally(() => setReady(true));
  }, []);
  const update = (fn: (s: State) => State) => {
    if (!writable.current) {
      Alert.alert(
        'Storage unavailable',
        'Restart the app to load your saved data before making changes.',
      );
      return;
    }
    const next = fn(current.current);
    current.current = next;
    setState(next);
    queue.current = queue.current
      .then(() =>
        AsyncStorage.setItem('spanish-wonders-v1', JSON.stringify(next)),
      )
      .catch(() =>
        Alert.alert('Could not save', 'Please check available device storage.'),
      );
  };
  return (
    <Context.Provider value={{ state, ready, update }}>
      {children}
    </Context.Provider>
  );
}
export const useTravel = () => useContext(Context);
