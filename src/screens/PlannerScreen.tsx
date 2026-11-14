import React, { useState } from 'react';
import { View, Text, Pressable, Alert } from 'react-native';
import LinearGradient from '../components/Gradient';
import { useNavigation } from '@react-navigation/native';
import {
  NativeStackScreenProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import {
  Screen,
  Heading,
  Body,
  Label,
  Card,
  Button,
  Icon,
  IconButton,
  Field,
  Chips,
  s,
  useColumns,
} from '../components/UI';
import { colors as c } from '../theme/theme';
import {
  budget,
  fuel,
  travelTime,
  split,
  money,
  duration,
  Extra,
} from '../utils/calculations';
import { useTravel } from '../store/TravelStore';
import { CostChart } from '../components/CostChart';
const tools = [
  {
    kind: 'budget',
    title: 'Trip Budget',
    text: 'Total cost, per-person share and category split',
    icon: 'wallet',
    colors: ['#0877DA', '#102F53'],
  },
  {
    kind: 'fuel',
    title: 'Fuel Cost',
    text: 'Litres and euros for your road trip',
    icon: 'fuel',
    colors: ['#FA453A', '#AA1644'],
  },
  {
    kind: 'time',
    title: 'Travel Time',
    text: 'Driving, stops and total journey time',
    icon: 'clock',
    colors: ['#FFBC00', '#C56849'],
  },
  {
    kind: 'split',
    title: 'Group Split',
    text: 'Fair shares of shared costs among friends',
    icon: 'people',
    colors: ['#269F92', '#105563'],
  },
] as const;
export function PlannerScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  return (
    <Screen tint="#D4E3EB">
      <Label>TRAVEL PLANNER</Label>
      <Heading>Calculate{'\n'}your trip</Heading>
      <Body>
        Four useful tools to plan costs before you go. All amounts in EUR (€).
      </Body>
      <View style={[s.grid, { marginTop: 12 }]}>
        {tools.map((t, i) => (
          <Pressable
            key={t.kind}
            style={{ width: i === 0 ? '100%' : '47.8%' }}
            onPress={() => nav.navigate('Calculator', { kind: t.kind })}
          >
            <LinearGradient
              colors={[...t.colors]}
              style={{
                padding: 20,
                borderRadius: 30,
                minHeight: i === 0 ? 205 : 245,
                justifyContent: 'space-between',
                overflow: 'hidden',
              }}
            >
              <View
                style={{
                  position: 'absolute',
                  width: 180,
                  height: 180,
                  borderRadius: 90,
                  backgroundColor: '#FFFFFF18',
                  right: -70,
                  top: -50,
                }}
              />
              <View
                style={{
                  width: 50,
                  height: 50,
                  borderRadius: 16,
                  backgroundColor: '#FFFFFF2A',
                  alignItems: 'center',
                  justifyContent: 'center',
                  marginBottom: 20,
                }}
              >
                <Icon name={t.icon} color="white" />
              </View>
              <Heading small light>
                {t.title}
              </Heading>
              <Body light>{t.text}</Body>
              <View style={{ alignSelf: 'flex-end' }}>
                <Icon name="next" color="white" />
              </View>
            </LinearGradient>
          </Pressable>
        ))}
      </View>
      <Card style={{ marginTop: 24 }}>
        <Body>
          Build your own estimate. Your latest inputs are saved on this device
          so you can return to your plans.
        </Body>
      </Card>
    </Screen>
  );
}
const fields: Record<
  string,
  { key: string; label: string; optional?: boolean }[]
> = {
  budget: [
    { key: 'people', label: 'Travelers' },
    { key: 'days', label: 'Travel days' },
    { key: 'stay', label: 'Accommodation per night (€)' },
    { key: 'food', label: 'Food per person per day (€)' },
    { key: 'transport', label: 'Transport per person per day (€)' },
    { key: 'activities', label: 'Activities · total (€)' },
    {
      key: 'other',
      label: 'Additional expenses · optional (€)',
      optional: true,
    },
  ],
  fuel: [
    { key: 'distance', label: 'Travel distance (km)' },
    { key: 'consumption', label: 'Fuel consumption (L / 100 km)' },
    { key: 'price', label: 'Fuel price (€ / L)' },
    { key: 'people', label: 'Passengers including the driver' },
  ],
  time: [
    { key: 'distance', label: 'Distance (km)' },
    { key: 'speed', label: 'Average speed (km/h)' },
    { key: 'stops', label: 'Planned stops' },
    { key: 'duration', label: 'Average stop duration (min)' },
  ],
  split: [
    { key: 'shared', label: 'Total shared expenses (€)' },
    { key: 'people', label: 'Participants' },
  ],
};
export function CalculatorScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Calculator'>) {
  const kind = route.params.kind;
  const tool = tools.find(t => t.kind === kind)!;
  const { state, update } = useTravel();
  const [values, setValues] = useState<Record<string, string>>(
    state.drafts[kind] || {},
  );
  const [extras, setExtras] = useState<Extra[]>(() => {
    try {
      return JSON.parse(state.drafts[kind]?.extras || '[]');
    } catch {
      return [];
    }
  });
  const [result, setResult] = useState<React.ReactNode>();
  const columns = useColumns();
  const save = (v: Record<string, string>, e = extras) => {
    setValues(v);
    update(old => ({
      ...old,
      drafts: { ...old.drafts, [kind]: { ...v, extras: JSON.stringify(e) } },
    }));
  };
  const changeExtras = (e: Extra[]) => {
    setExtras(e);
    save(values, e);
  };
  const count = Math.min(
    100,
    Math.max(0, parseInt(values.people || '0', 10) || 0),
  );
  const resultRow = (label: string, value: string) => (
    <View
      key={label}
      style={[
        s.between,
        { paddingVertical: 13, borderBottomWidth: 1, borderColor: c.line },
      ]}
    >
      <Text style={{ color: c.muted, flex: 1 }}>{label}</Text>
      <Text style={{ fontWeight: '700', color: c.navy }}>{value}</Text>
    </View>
  );
  const calculate = () => {
    try {
      let total = '';
      let content: React.ReactNode;
      switch (kind) {
        case 'budget': {
          const r = budget(values);
          total = money(r.total);
          content = (
            <>
              <Card>
                {resultRow('Per person', money(r.perPerson))}
                {resultRow('Average per day', money(r.perDay))}
              </Card>
              <Card>
                <Heading small>Where the money goes</Heading>
                <CostChart parts={r.parts} />
                {r.parts.map((p, i) => (
                  <View key={p.label}>
                    {resultRow(p.label, money(p.value))}
                    <View
                      style={{
                        height: 5,
                        backgroundColor: c.line,
                        borderRadius: 4,
                        marginVertical: 9,
                      }}
                    >
                      <View
                        style={{
                          height: 5,
                          width: `${r.total ? (p.value / r.total) * 100 : 0}%`,
                          backgroundColor: [
                            c.blue,
                            c.coral,
                            c.gold,
                            '#BF623E',
                            c.teal,
                          ][i],
                          borderRadius: 4,
                        }}
                      />
                    </View>
                  </View>
                ))}
              </Card>
            </>
          );
          break;
        }
        case 'fuel': {
          const r = fuel(values);
          total = money(r.total);
          content = (
            <Card>
              {resultRow('Fuel required', r.litres.toFixed(2) + ' L')}
              {resultRow('Per passenger', money(r.perPerson))}
              {resultRow('Total distance', r.distance + ' km')}
            </Card>
          );
          break;
        }
        case 'time': {
          const r = travelTime(values);
          total = duration(r.total);
          content = (
            <Card>
              <Heading small>Journey timeline</Heading>
              <View
                style={{
                  height: 22,
                  backgroundColor: c.gold,
                  borderRadius: 12,
                  overflow: 'hidden',
                  marginBottom: 20,
                }}
              >
                <View
                  style={{
                    height: 22,
                    width: `${r.total ? (r.driving / r.total) * 100 : 0}%`,
                    backgroundColor: c.blue,
                  }}
                />
              </View>
              {resultRow('Driving time', duration(r.driving))}
              {resultRow('Stop time', duration(r.stopping))}
            </Card>
          );
          break;
        }
        case 'split': {
          if (Number(values.people) > 100) {
            throw new Error('Use up to 100 participants.');
          }
          const r = split(values, extras);
          total = money(r.total);
          content = (
            <>
              <Card>{resultRow('Equal base share', money(r.base))}</Card>
              {extras.length > 0 && (
                <Card>
                  <Heading small>Additional costs</Heading>
                  {extras.map((e, i) =>
                    resultRow(
                      `${i + 1}. ${e.name}`,
                      money(
                        Number(e.amount.replace(',', '.')) / e.members.length,
                      ) + ' each',
                    ),
                  )}
                </Card>
              )}
              <Card>
                <Heading small>Who pays what</Heading>
                {r.shares.map((amount, i) =>
                  resultRow(
                    values[`name${i}`]?.trim() || `Traveler ${i + 1}`,
                    money(amount),
                  ),
                )}
              </Card>
            </>
          );
          break;
        }
      }
      setResult(
        <>
          <LinearGradient
            colors={[...tool.colors]}
            style={{ padding: 26, borderRadius: 28, marginBottom: 16 }}
          >
            <Label color="#DCE8F0">
              {kind === 'time'
                ? 'TOTAL JOURNEY TIME'
                : 'TOTAL ESTIMATED AMOUNT'}
            </Label>
            <Heading light>{total}</Heading>
          </LinearGradient>
          {content}
        </>,
      );
    } catch (e) {
      Alert.alert(
        'Check your inputs',
        e instanceof Error ? e.message : 'Please check your inputs.',
      );
    }
  };
  const reset = () => {
    setResult(undefined);
    setExtras([]);
    save({}, []);
  };
  return (
    <Screen>
      <IconButton
        name="back"
        label="Go back"
        onPress={() => navigation.goBack()}
      />
      <LinearGradient
        colors={[...tool.colors]}
        style={{ padding: 24, borderRadius: 28, marginVertical: 22 }}
      >
        <Icon name={tool.icon} color="white" size={30} />
        <View style={{ marginTop: 16 }}>
          <Heading light>{tool.title}</Heading>
        </View>
        <Body light>{tool.text}</Body>
      </LinearGradient>
      {result ? (
        <>
          {result}
          <View style={s.row}>
            <Button title="Reset" secondary onPress={reset} />
            <Button title="Recalculate" onPress={() => setResult(undefined)} />
          </View>
        </>
      ) : (
        <>
          {kind === 'fuel' && (
            <Chips
              items={['One way', 'Round trip']}
              value={values.round === 'yes' ? 'Round trip' : 'One way'}
              onChange={v =>
                save({ ...values, round: v === 'Round trip' ? 'yes' : 'no' })
              }
            />
          )}
          <View style={s.grid}>
            {fields[kind].map(f => (
              <View
                key={f.key}
                style={{ width: columns === 2 ? '48%' : '100%' }}
              >
                <Field
                  label={f.label}
                  number
                  value={values[f.key] || ''}
                  onChange={v => save({ ...values, [f.key]: v })}
                />
              </View>
            ))}
          </View>
          {kind === 'budget' && (
            <Body>
              Accommodation is per room for travel days minus one night. Food
              and transport are per person per day. Enter 0 for costs that do
              not apply.
            </Body>
          )}
          {kind === 'split' && (
            <>
              <Heading small>Travelers</Heading>
              {Array.from({ length: count }, (_, i) => (
                <Field
                  key={i}
                  label={`Traveler ${i + 1} name (optional)`}
                  value={values[`name${i}`] || ''}
                  onChange={v => save({ ...values, [`name${i}`]: v })}
                />
              ))}
              <Heading small>Additional shared costs</Heading>
              {extras.map((e, i) => (
                <Card key={i}>
                  <View style={s.between}>
                    <Label color={c.teal}>EXTRA COST {i + 1}</Label>
                    <IconButton
                      name="trash"
                      label="Remove cost"
                      onPress={() =>
                        changeExtras(extras.filter((_, j) => i !== j))
                      }
                    />
                  </View>
                  <Field
                    label="Cost name"
                    value={e.name}
                    onChange={v =>
                      changeExtras(
                        extras.map((x, j) => (i === j ? { ...x, name: v } : x)),
                      )
                    }
                  />
                  <Field
                    label="Amount (€)"
                    number
                    value={e.amount}
                    onChange={v =>
                      changeExtras(
                        extras.map((x, j) =>
                          i === j ? { ...x, amount: v } : x,
                        ),
                      )
                    }
                  />
                  <Body>Select who shares this cost:</Body>
                  <View style={[s.grid, { gap: 8 }]}>
                    {Array.from({ length: count }, (_, person) => (
                      <Button
                        key={person}
                        title={
                          (e.members.includes(person) ? '✓ ' : '') +
                          (values[`name${person}`] || `Traveler ${person + 1}`)
                        }
                        secondary={!e.members.includes(person)}
                        onPress={() =>
                          changeExtras(
                            extras.map((x, j) =>
                              j === i
                                ? {
                                    ...x,
                                    members: x.members.includes(person)
                                      ? x.members.filter(n => n !== person)
                                      : [...x.members, person],
                                  }
                                : x,
                            ),
                          )
                        }
                      />
                    ))}
                  </View>
                </Card>
              ))}
              <Button
                title="Add a shared cost"
                secondary
                icon="plus"
                onPress={() =>
                  changeExtras([
                    ...extras,
                    { name: '', amount: '', members: [] },
                  ])
                }
              />
              <View style={{ height: 22 }} />
            </>
          )}
          <View style={s.row}>
            <Button title="Reset" secondary onPress={reset} />
            <View style={{ flex: 1 }}>
              <Button title={'Calculate ' + tool.title} onPress={calculate} />
            </View>
          </View>
        </>
      )}
    </Screen>
  );
}
