import React, { useState } from 'react';
import {
  View,
  Text,
  Image,
  ImageBackground,
  Pressable,
  ScrollView,
} from 'react-native';
import LinearGradient from '../components/Gradient';
import { NativeStackNavigationProp } from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootParams } from '../navigation/types';
import { places, Place } from '../data';
import { images } from '../theme/images';
import { colors as c, serif } from '../theme/theme';
import {
  Screen,
  Heading,
  Body,
  Label,
  Search,
  Chips,
  Card,
  IconButton,
  Empty,
  s,
  useColumns,
} from '../components/UI';
import { useTravel } from '../store/TravelStore';
import { shareText } from '../utils/actions';
export function PlaceCard({
  place,
  hero = false,
}: {
  place: Place;
  hero?: boolean;
}) {
  const navigation = useNavigation<NativeStackNavigationProp<RootParams>>();
  const { state, update } = useTravel();
  const saved = state.saved.includes(place.id);
  const toggle = () =>
    update(v => ({
      ...v,
      saved: saved
        ? v.saved.filter(id => id !== place.id)
        : [...v.saved, place.id],
    }));
  const controls = (
    <View style={[s.row, { justifyContent: 'flex-end' }]}>
      <IconButton
        name={saved ? 'check' : 'bookmark'}
        label={saved ? 'Remove saved place' : 'Save place'}
        onPress={toggle}
        light={hero}
      />
      <IconButton
        name="share"
        label="Share place"
        onPress={() =>
          shareText(
            place.title,
            `${place.title}\n${place.location}\nhttps://www.google.com/maps/search/?api=1&query=${place.latitude},${place.longitude}`,
          )
        }
        light={hero}
      />
    </View>
  );
  return hero ? (
    <View style={{ borderRadius: 34, overflow: 'hidden', marginBottom: 24 }}>
      <Pressable
        accessibilityRole="button"
        onPress={() => navigation.navigate('Place', { id: place.id })}
      >
        <ImageBackground source={images[place.image]} style={{ height: 390 }}>
          <LinearGradient
            colors={['transparent', '#102F53EE']}
            style={{ flex: 1, padding: 20, justifyContent: 'space-between' }}
          >
            <View style={s.between}>
              <View
                style={{
                  backgroundColor: c.gold,
                  borderRadius: 18,
                  padding: 10,
                  maxWidth: '58%',
                }}
              >
                <Text
                  style={{ fontSize: 10, fontWeight: '800', color: c.navy }}
                >
                  {place.category}
                </Text>
              </View>
              {controls}
            </View>
            <View>
              <Text style={{ color: '#DFE9EE', fontSize: 12, marginBottom: 8 }}>
                ⌖ {place.location}
              </Text>
              <Heading light>{place.title}</Heading>
              <Text
                numberOfLines={2}
                style={{ color: '#D9E4EF', lineHeight: 20 }}
              >
                {place.body[0]}
              </Text>
            </View>
          </LinearGradient>
        </ImageBackground>
      </Pressable>
    </View>
  ) : (
    <Card style={{ padding: 12 }}>
      <View style={{ flexDirection: 'row', gap: 12 }}>
        <Pressable
          onPress={() => navigation.navigate('Place', { id: place.id })}
          accessibilityLabel={`Read about ${place.title}`}
        >
          <Image
            source={images[place.image]}
            style={{ width: 100, height: 140, borderRadius: 22 }}
          />
        </Pressable>
        <View style={{ flex: 1 }}>
          <Pressable
            onPress={() => navigation.navigate('Place', { id: place.id })}
          >
            <Label color={c.blue}>{place.category}</Label>
            <Text
              style={{
                fontFamily: serif,
                fontSize: 21,
                fontWeight: '700',
                color: c.navy,
              }}
            >
              {place.title}
            </Text>
            <Text style={{ fontSize: 12, color: c.muted, marginVertical: 5 }}>
              {place.location}
            </Text>
            <Text
              numberOfLines={2}
              style={{ fontSize: 12, lineHeight: 17, color: c.muted }}
            >
              {place.body[0]}
            </Text>
          </Pressable>
          {controls}
        </View>
      </View>
    </Card>
  );
}
export function DiscoverScreen() {
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('Discover');
  const [category, setCategory] = useState('All');
  const { state } = useTravel();
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const columns = useColumns();
  const filtered = places.filter(
    p =>
      (tab !== 'Saved' || state.saved.includes(p.id)) &&
      (tab === 'Saved' || category === 'All' || p.category === category) &&
      `${p.title} ${p.location}`.toLowerCase().includes(query.toLowerCase()),
  );
  const editorial = tab === 'Discover' && !query && category === 'All';
  return (
    <Screen tint="#FFE1A2">
      <View style={s.between}>
        <View style={{ flex: 1 }}>
          <Label>HOLA, TRAVELER</Label>
          <Heading>Where will{'\n'}Spain take you?</Heading>
        </View>
        <IconButton
          name="sun"
          label="Travel settings"
          onPress={() => nav.navigate('Settings')}
        />
      </View>
      <Search
        value={query}
        onChange={setQuery}
        placeholder="Search a place, city or region"
      />
      <Chips items={['Discover', 'Saved']} value={tab} onChange={setTab} />
      {tab === 'Discover' && (
        <Chips
          items={['All', ...new Set(places.map(p => p.category))]}
          value={category}
          onChange={setCategory}
        />
      )}
      {!filtered.length ? (
        <Empty
          title={tab === 'Saved' ? 'Nothing saved yet' : 'No places found'}
          text={
            tab === 'Saved'
              ? 'Tap the bookmark on any destination to build your dream itinerary.'
              : 'Try a different name, city or region.'
          }
        />
      ) : (
        <>
          {editorial && (
            <>
              <PlaceCard place={places[0]} hero />
              <Heading small>Popular</Heading>
              <ScrollView
                horizontal
                showsHorizontalScrollIndicator={false}
                contentContainerStyle={{ gap: 14, paddingBottom: 22 }}
              >
                {places
                  .filter(p =>
                    [
                      'cadaques',
                      'cies-islands',
                      'puente-nuevo-of-ronda',
                    ].includes(p.id),
                  )
                  .map(p => (
                    <Pressable
                      key={p.id}
                      onPress={() => nav.navigate('Place', { id: p.id })}
                      style={{
                        width: 170,
                        borderRadius: 26,
                        overflow: 'hidden',
                      }}
                    >
                      <ImageBackground
                        source={images[p.image]}
                        style={{ height: 255 }}
                      >
                        <LinearGradient
                          colors={['transparent', '#102F53EE']}
                          style={{
                            flex: 1,
                            padding: 16,
                            justifyContent: 'flex-end',
                          }}
                        >
                          <Label color={c.gold}>{p.category}</Label>
                          <Text
                            style={{
                              fontFamily: serif,
                              fontWeight: '700',
                              fontSize: 21,
                              color: 'white',
                            }}
                          >
                            {p.title}
                          </Text>
                          <Text
                            style={{
                              color: '#DAE5EE',
                              fontSize: 11,
                              marginTop: 4,
                            }}
                          >
                            {p.location}
                          </Text>
                        </LinearGradient>
                      </ImageBackground>
                    </Pressable>
                  ))}
              </ScrollView>
              <Card style={{ backgroundColor: c.navy, marginBottom: 28 }}>
                <Label color={c.gold}>EDITOR’S NOTE</Label>
                <Heading small light>
                  “Spain rewards those who arrive late and stay longer.”
                </Heading>
                <Body light>
                  Slow travel, shared tables and sunsets that last until ten.
                </Body>
              </Card>
              <Heading small>Must-visit across Spain</Heading>
            </>
          )}
          <View style={s.grid}>
            {(editorial ? filtered.slice(1) : filtered).map(p => (
              <View
                key={p.id}
                style={{ width: columns === 2 ? '48%' : '100%' }}
              >
                <PlaceCard place={p} />
              </View>
            ))}
          </View>
        </>
      )}
    </Screen>
  );
}
