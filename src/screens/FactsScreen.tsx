import React, { useState } from 'react';
import { ImageBackground, StyleSheet, View } from 'react-native';
import { useNavigation } from '@react-navigation/native';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { places } from '../data';
import { regionForPlace } from '../data/atlas';
import { images } from '../theme/images';
import { colors as c } from '../theme/theme';
import Gradient from '../components/Gradient';
import {
  Screen,
  Heading,
  Body,
  Label,
  Search,
  Chips,
  Button,
  Empty,
  s,
  useColumns,
} from '../components/UI';

const collections = places.flatMap(place => {
  const start = place.body.indexOf('Did you know');
  if (start === -1) {
    return [];
  }
  const end = place.body.findIndex(
    (line, index) =>
      index > start &&
      ['Cultural highlights', 'Visitor information', 'Travel tips'].includes(
        line,
      ),
  );
  const facts = place.body.slice(start + 1, end === -1 ? undefined : end);
  return facts.length ? [{ place, facts, region: regionForPlace(place) }] : [];
});
const zones = [
  'All',
  ...new Set(
    collections.flatMap(item => (item.region ? [item.region.zone] : [])),
  ),
];
const factCount = collections.reduce(
  (total, item) => total + item.facts.length,
  0,
);

export function FactsScreen() {
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState('All');
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const columns = useColumns();
  const search = query.trim().toLowerCase();
  const filtered = collections.filter(
    ({ place, facts, region }) =>
      (zone === 'All' || region?.zone === zone) &&
      `${place.title} ${place.location} ${facts.join(' ')}`
        .toLowerCase()
        .includes(search),
  );

  return (
    <Screen tint="#D7EDE5">
      <Label>THE CURIOSITY COLLECTION</Label>
      <Heading>Small facts.{'\n'}Wonderful Spain.</Heading>
      <Body>
        Discover the stories behind Spain’s remarkable places, from unexpected
        beginnings to ingenious architecture and extraordinary landscapes.
      </Body>
      <View style={styles.intro}>
        <Label color={c.gold}>DID YOU KNOW?</Label>
        <Heading small light>
          {factCount} reasons to look a little closer.
        </Heading>
        <Body light>
          A collection of curious details from {collections.length}{' '}
          destinations. Take your time — every story is available offline.
        </Body>
      </View>
      <Search
        value={query}
        onChange={setQuery}
        placeholder="Search places or interesting facts"
      />
      <Chips items={zones} value={zone} onChange={setZone} />
      <Body>
        {filtered.length} {filtered.length === 1 ? 'place' : 'places'} to
        discover
      </Body>
      <View style={s.grid}>
        {filtered.map(({ place, facts }) => (
          <View
            key={place.id}
            style={[styles.card, { width: columns === 2 ? '48%' : '100%' }]}
          >
            <ImageBackground source={images[place.image]} style={styles.cover}>
              <Gradient
                colors={['#102F5300', '#102F53F5']}
                style={styles.coverContent}
              >
                <Label color={c.gold}>{place.location}</Label>
                <Heading small light>
                  {place.title}
                </Heading>
              </Gradient>
            </ImageBackground>
            <View style={styles.content}>
              {facts.map((fact, index) => (
                <View key={fact} style={styles.fact}>
                  <Label color={c.teal}>
                    {String(index + 1).padStart(2, '0')}
                  </Label>
                  <View style={styles.factText}>
                    <Body>{fact}</Body>
                  </View>
                </View>
              ))}
              <Button
                title="Discover this place"
                secondary
                onPress={() => navigation.navigate('Place', { id: place.id })}
              />
            </View>
          </View>
        ))}
      </View>
      {!filtered.length && (
        <Empty
          title="No facts found"
          text="Try another keyword or choose a different region."
        />
      )}
    </Screen>
  );
}

const styles = StyleSheet.create({
  intro: {
    backgroundColor: c.navy,
    padding: 24,
    borderRadius: 28,
    marginVertical: 20,
  },
  card: {
    backgroundColor: c.white,
    borderRadius: 28,
    overflow: 'hidden',
    marginBottom: 18,
  },
  cover: { height: 210 },
  coverContent: { flex: 1, padding: 22, justifyContent: 'flex-end' },
  content: { padding: 20 },
  fact: { flexDirection: 'row', gap: 12, marginBottom: 8 },
  factText: { flex: 1 },
});
