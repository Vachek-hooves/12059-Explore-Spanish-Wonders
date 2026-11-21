import React from 'react';
import { View, Image, Text } from 'react-native';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { places } from '../data';
import { regionForPlace } from '../data/atlas';
import { images } from '../theme/images';
import { colors as c } from '../theme/theme';
import {
  Screen,
  Heading,
  Body,
  Label,
  Card,
  IconButton,
  Button,
  s,
} from '../components/UI';
import { useTravel } from '../store/TravelStore';
import { shareText, openLink } from '../utils/actions';
export function PlaceScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Place'>) {
  const p = places.find(x => x.id === route.params.id)!;
  const { state, update } = useTravel();
  const saved = state.saved.includes(p.id);
  const sections = [
    'Cultural highlights',
    'Did you know',
    'Visitor information',
    'Travel tips',
  ];
  return (
    <Screen>
      <View style={[s.between, { marginBottom: 14 }]}>
        <IconButton
          name="back"
          label="Go back"
          onPress={() => navigation.goBack()}
        />
        <View style={s.row}>
          <IconButton
            name={saved ? 'check' : 'bookmark'}
            label="Toggle saved place"
            onPress={() =>
              update(v => ({
                ...v,
                saved: saved
                  ? v.saved.filter(id => id !== p.id)
                  : [...v.saved, p.id],
              }))
            }
          />
          <IconButton
            name="share"
            label="Share destination"
            onPress={() => shareText(p.title, `${p.title}\n${p.location}`)}
          />
        </View>
      </View>
      <Image
        source={images[p.image]}
        style={{
          height: 320,
          width: '100%',
          borderRadius: 30,
          marginBottom: 22,
        }}
      />
      <Label>{p.category}</Label>
      <Heading>{p.title}</Heading>
      <Body>⌖ {p.location}</Body>
      <Body>{p.body[0]}</Body>
      {sections.map(title => {
        const start = p.body.indexOf(title);
        const next = p.body.findIndex(
          (v, i) => i > start && sections.includes(v),
        );
        const items = p.body.slice(start + 1, next === -1 ? undefined : next);
        return (
          <Card
            key={title}
            style={{
              marginTop: 16,
              backgroundColor: title === 'Did you know' ? c.navy : c.white,
            }}
          >
            <Heading small light={title === 'Did you know'}>
              {title}
            </Heading>
            {items.map((line, i) => (
              <View
                key={line}
                style={{ flexDirection: 'row', gap: 12, marginBottom: 8 }}
              >
                <Text
                  style={{
                    color: title === 'Did you know' ? c.gold : c.coral,
                    fontWeight: '700',
                  }}
                >
                  {i + 1}
                </Text>
                <View style={{ flex: 1 }}>
                  <Body light={title === 'Did you know'}>{line}</Body>
                </View>
              </View>
            ))}
          </Card>
        );
      })}
      <Button
        title="Explore the regional culture"
        icon="book"
        onPress={() => {
          const region = regionForPlace(p);
          if (region) {
            navigation.navigate('Region', { id: region.id });
          } else {
            navigation.navigate('Main', { screen: 'Facts' });
          }
        }}
      />
      <View style={{ height: 12 }} />
      <Button
        title="Get directions"
        secondary
        onPress={() =>
          openLink(
            `https://www.google.com/maps/dir/?api=1&destination=${p.latitude},${p.longitude}`,
          )
        }
      />
    </Screen>
  );
}
