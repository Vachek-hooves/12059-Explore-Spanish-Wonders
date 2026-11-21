import type { NavigatorScreenParams } from '@react-navigation/native';
export type TabsParams = {
  Discover: undefined;
  Facts: undefined;
  Planner: undefined;
  Journal: undefined;
  Challenges: undefined;
};
export type RootParams = {
  Main: NavigatorScreenParams<TabsParams>;
  Place: { id: string };
  Article: { id: string };
  Region: { id: string };
  Calculator: { kind: 'budget' | 'fuel' | 'time' | 'split' };
  Challenge: { id: string };
  Gallery: undefined;
  Settings: undefined;
};
