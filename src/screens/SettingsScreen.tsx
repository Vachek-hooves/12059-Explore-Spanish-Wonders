import React from 'react';
import { View, Image } from 'react-native';
import { images } from '../theme/images';
import { NativeStackScreenProps } from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import {
  Screen,
  Heading,
  Body,
  Card,
  Button,
  IconButton,
  s,
} from '../components/UI';
import { useTravel } from '../store/TravelStore';
import { shareText } from '../utils/actions';
export function SettingsScreen({
  navigation,
}: NativeStackScreenProps<RootParams, 'Settings'>) {
  const { state, update } = useTravel();
  return (
    <Screen>
      <IconButton
        name="back"
        label="Go back"
        onPress={() => navigation.goBack()}
      />
      <View style={s.section}>
        <Image
          source={images['icon-r32']}
          style={{ width: 80, height: 80, borderRadius: 20, marginBottom: 20 }}
        />
        <Heading>Your travel companion</Heading>
      </View>
      <Card>
        <Heading small>Made for your journey</Heading>
        <Body>
          Discover 28 Spanish destinations, read 24 travel stories, and create
          your own memories with 28 photo challenges.
        </Body>
        <Body>
          Your saved places, learning progress, calculator inputs and photos
          stay on this device. Personal data is not uploaded to a server.
        </Body>
      </Card>
      <Card>
        <Heading small>Your collection</Heading>
        <Body>
          {state.saved.length} saved places · {state.atlas.readRegions.length}{' '}
          regions explored
        </Body>
        <Button
          title="Export my travel notes"
          secondary
          onPress={() =>
            shareText(
              'My Spanish journey',
              JSON.stringify(
                {
                  saved: state.saved,
                  learning: state.atlas,
                  archivedMarkers: state.legacyMarkers,
                  plans: state.drafts,
                },
                null,
                2,
              ),
            )
          }
        />
      </Card>
      <Button
        title="Replay introduction"
        onPress={() => update(v => ({ ...v, onboarded: false }))}
      />
    </Screen>
  );
}
