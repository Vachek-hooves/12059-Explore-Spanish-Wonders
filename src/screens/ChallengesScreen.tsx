import React, { useState } from 'react';
import {
  View,
  Text,
  Pressable,
  Image,
  Alert,
  Modal,
  ScrollView,
} from 'react-native';
import LinearGradient from '../components/Gradient';
import { useNavigation } from '@react-navigation/native';
import {
  NativeStackScreenProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { challenges } from '../data';
import { useTravel } from '../store/TravelStore';
import {
  Screen,
  Heading,
  Body,
  Label,
  Card,
  Button,
  IconButton,
  Chips,
  Empty,
  s,
  useColumns,
} from '../components/UI';
import { colors as c } from '../theme/theme';
import { pickPhotos, photoUri, removePhotos } from '../utils/photos';
import { confirmDelete, shareText } from '../utils/actions';
export function ChallengesScreen() {
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const { state } = useTravel();
  const [category, setCategory] = useState('All');
  const columns = useColumns();
  const completed = Object.values(state.photos).filter(x => x.completed).length;
  const active = Object.values(state.photos).filter(
    x => !x.completed && x.photos.length,
  ).length;
  const featured =
    challenges.find(
      x => state.photos[x.id]?.photos.length && !state.photos[x.id]?.completed,
    ) || challenges[0];
  return (
    <Screen tint="#FBD1C2">
      <Label>PHOTO CHALLENGES</Label>
      <Heading>Chase the{'\n'}perfect shot</Heading>
      <LinearGradient
        colors={['#FFBB00', '#C75843']}
        style={{ padding: 25, borderRadius: 32, marginVertical: 12 }}
      >
        <Label color="white">YOUR NEXT ADVENTURE</Label>
        <Heading light>{featured.title}</Heading>
        <Body light>{featured.body[0]}</Body>
        <Button
          title={
            state.photos[featured.id]?.photos.length
              ? 'Continue'
              : 'Explore challenge'
          }
          onPress={() => nav.navigate('Challenge', { id: featured.id })}
        />
      </LinearGradient>
      <View style={[s.row, { marginVertical: 10 }]}>
        <Card style={{ flex: 1, backgroundColor: c.navy }}>
          <Heading light>
            {completed} / {challenges.length}
          </Heading>
          <Body light>{active} active · Your photo journeys</Body>
        </Card>
        <View style={{ flex: 1 }}>
          <Button
            title="Surprise me"
            icon="shuffle"
            onPress={() => {
              const pool = challenges.filter(
                x => !state.photos[x.id]?.completed,
              );
              const candidates = pool.length ? pool : challenges;
              nav.navigate('Challenge', {
                id: candidates[Math.floor(Math.random() * candidates.length)]
                  .id,
              });
            }}
          />
        </View>
      </View>
      <Button
        title={`Completed Challenges · ${completed}`}
        secondary
        icon="camera"
        onPress={() => nav.navigate('Gallery')}
      />
      <View style={s.section}>
        <Heading small>Browse Challenges</Heading>
      </View>
      <Chips
        items={['All', ...new Set(challenges.map(x => x.category))]}
        value={category}
        onChange={setCategory}
      />
      <View style={s.grid}>
        {challenges
          .filter(x => category === 'All' || x.category === category)
          .map((challenge, i) => {
            const progress = state.photos[challenge.id];
            return (
              <Pressable
                key={challenge.id}
                style={{ width: columns === 2 ? '48%' : '100%' }}
                onPress={() => nav.navigate('Challenge', { id: challenge.id })}
              >
                <Card
                  style={{
                    borderLeftWidth: 5,
                    borderLeftColor: [c.blue, c.gold, c.teal][i % 3],
                  }}
                >
                  <Label color={c.blue}>{challenge.category}</Label>
                  <Heading small>{challenge.title}</Heading>
                  <Text
                    numberOfLines={2}
                    style={{ color: c.muted, lineHeight: 21, marginBottom: 18 }}
                  >
                    {challenge.body[0]}
                  </Text>
                  <View style={s.between}>
                    <Text style={{ fontSize: 12, color: c.muted }}>
                      {challenge.difficulty} · {challenge.photos_required}{' '}
                      photos
                    </Text>
                    <Text
                      style={{
                        color: progress?.completed ? c.teal : c.blue,
                        fontWeight: '700',
                      }}
                    >
                      {progress?.completed
                        ? 'Completed'
                        : progress?.photos.length
                        ? 'Continue'
                        : 'Start →'}
                    </Text>
                  </View>
                </Card>
              </Pressable>
            );
          })}
      </View>
    </Screen>
  );
}
export function ChallengeScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Challenge'>) {
  const challenge = challenges.find(x => x.id === route.params.id)!;
  const { state, update } = useTravel();
  const progress = state.photos[challenge.id] || { photos: [], checks: [] };
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<string>();
  const needed = Number(challenge.photos_required);
  const stepStart = challenge.body.indexOf('How to complete it');
  const requirementStart = challenge.body.indexOf('REQUIREMENTS');
  const requirements = challenge.body.slice(requirementStart + 1);
  const patch = (changes: Partial<typeof progress>) =>
    update(v => ({
      ...v,
      photos: {
        ...v.photos,
        [challenge.id]: {
          ...(v.photos[challenge.id] || { photos: [], checks: [] }),
          ...changes,
        },
      },
    }));
  const upload = async (camera: boolean) => {
    setBusy(true);
    try {
      const photos = await pickPhotos(camera, needed - progress.photos.length);
      if (photos.length) {
        patch({ photos: [...progress.photos, ...photos] });
      }
    } catch (e) {
      Alert.alert(
        'Unable to add photos',
        e instanceof Error ? e.message : 'Please try again.',
      );
    } finally {
      setBusy(false);
    }
  };
  const choose = () =>
    Alert.alert('Add your photos', 'Choose how to add a photo.', [
      { text: 'Camera', onPress: () => upload(true) },
      { text: 'Photo library', onPress: () => upload(false) },
      { text: 'Cancel', style: 'cancel' },
    ]);
  const erase = () =>
    confirmDelete('Delete this challenge progress?', () => {
      removePhotos(progress.photos);
      update(v => {
        const photos = { ...v.photos };
        delete photos[challenge.id];
        return { ...v, photos };
      });
      navigation.goBack();
    });
  return (
    <Screen>
      <View style={s.between}>
        <IconButton
          name="back"
          label="Go back"
          onPress={() => navigation.goBack()}
        />
        {progress.completed && (
          <IconButton
            name="share"
            label="Share challenge"
            onPress={() =>
              shareText(
                challenge.title,
                `I completed ${challenge.title} with ${progress.photos.length} photos in Explore Spanish Wonders.`,
              )
            }
          />
        )}
      </View>
      <LinearGradient
        colors={['#0877DA', '#102F53']}
        style={{ padding: 24, borderRadius: 28, marginVertical: 22 }}
      >
        <Label color={c.gold}>{challenge.category}</Label>
        <Heading light>{challenge.title}</Heading>
        <Body light>
          {challenge.difficulty} · {needed} photos required
        </Body>
        {progress.completed && (
          <Label color="#90F3CF">
            COMPLETED ·{' '}
            {new Date(progress.completed).toLocaleDateString('en-GB')}
          </Label>
        )}
      </LinearGradient>
      <Body>{challenge.body[0]}</Body>
      <Card>
        <Heading small>How to complete it</Heading>
        {challenge.body
          .slice(stepStart + 1, requirementStart)
          .map((line, i) => (
            <Body key={line}>
              {i + 1}. {line}
            </Body>
          ))}
        <View style={{ marginTop: 18 }}>
          <Label color={c.muted}>REQUIREMENTS · TAP TO CONFIRM</Label>
          {requirements.map((line, i) => (
            <Pressable
              key={line}
              disabled={!!progress.completed}
              accessibilityRole="checkbox"
              accessibilityState={{
                checked: (progress.checks || []).includes(i),
              }}
              onPress={() =>
                patch({
                  checks: (progress.checks || []).includes(i)
                    ? progress.checks?.filter(n => n !== i)
                    : [...(progress.checks || []), i],
                })
              }
              style={{ flexDirection: 'row', gap: 12, paddingVertical: 10 }}
            >
              <Text style={{ color: c.teal, fontSize: 20 }}>
                {(progress.checks || []).includes(i) ? '☑' : '☐'}
              </Text>
              <View style={{ flex: 1 }}>
                <Body>{line}</Body>
              </View>
            </Pressable>
          ))}
        </View>
      </Card>
      <View style={[s.between, { marginTop: 15 }]}>
        <Heading small>Your photos</Heading>
        <Text style={{ color: c.blue, fontWeight: '700' }}>
          {progress.photos.length} / {needed}
        </Text>
      </View>
      <View
        style={{
          height: 6,
          borderRadius: 4,
          backgroundColor: c.line,
          marginBottom: 20,
        }}
      >
        <View
          style={{
            height: 6,
            borderRadius: 4,
            backgroundColor: c.blue,
            width: `${(progress.photos.length / needed) * 100}%`,
          }}
        />
      </View>
      <View style={s.grid}>
        {progress.photos.map(name => (
          <View key={name} style={{ width: '30%', height: 150 }}>
            <Pressable
              onPress={() => setPreview(name)}
              accessibilityLabel="View photo"
            >
              <Image
                source={{ uri: photoUri(name) }}
                style={{ width: '100%', height: 150, borderRadius: 18 }}
              />
            </Pressable>
            {!progress.completed && (
              <View style={{ position: 'absolute', top: 2, right: 2 }}>
                <IconButton
                  name="close"
                  label="Remove photo"
                  onPress={() =>
                    confirmDelete('Remove this photo?', () => {
                      patch({
                        photos: progress.photos.filter(p => p !== name),
                      });
                      removePhotos([name]);
                    })
                  }
                />
              </View>
            )}
          </View>
        ))}
        {progress.photos.length < needed && !progress.completed && (
          <View
            style={{
              width: '30%',
              minHeight: 150,
              borderWidth: 1,
              borderStyle: 'dashed',
              borderColor: c.blue,
              borderRadius: 18,
              justifyContent: 'center',
            }}
          >
            <Button
              title={busy ? 'Adding…' : 'Upload'}
              secondary
              icon="plus"
              disabled={busy}
              onPress={choose}
            />
          </View>
        )}
      </View>
      <View style={{ marginTop: 24 }}>
        {progress.completed ? (
          <Button
            title="Share challenge"
            icon="share"
            onPress={() =>
              shareText(
                challenge.title,
                `I completed “${challenge.title}” with ${progress.photos.length} photographs.`,
              )
            }
          />
        ) : (
          <Button
            title="Mark as Completed"
            disabled={
              busy ||
              progress.photos.length < needed ||
              (progress.checks?.length || 0) !== requirements.length
            }
            onPress={() => patch({ completed: new Date().toISOString() })}
          />
        )}
      </View>
      {!progress.completed && (
        <Body>
          Add {needed} photos and confirm each requirement to complete this
          challenge.
        </Body>
      )}
      {progress.photos.length > 0 && (
        <View style={{ marginTop: 20 }}>
          <Button title="Delete challenge progress" secondary onPress={erase} />
        </View>
      )}
      <Modal
        visible={!!preview}
        transparent
        animationType="fade"
        onRequestClose={() => setPreview(undefined)}
      >
        <View
          style={{
            flex: 1,
            backgroundColor: '#071B30F5',
            paddingTop: 60,
            paddingBottom: 40,
          }}
        >
          <View style={{ alignSelf: 'flex-end', marginRight: 20 }}>
            <IconButton
              name="close"
              label="Close photo"
              light
              onPress={() => setPreview(undefined)}
            />
          </View>
          <ScrollView
            maximumZoomScale={4}
            minimumZoomScale={1}
            contentContainerStyle={{ flex: 1 }}
          >
            {preview && (
              <Image
                source={{ uri: photoUri(preview) }}
                style={{ flex: 1 }}
                resizeMode="contain"
              />
            )}
          </ScrollView>
        </View>
      </Modal>
    </Screen>
  );
}
export function GalleryScreen({
  navigation,
}: NativeStackScreenProps<RootParams, 'Gallery'>) {
  const { state, update } = useTravel();
  const list = challenges.filter(x => state.photos[x.id]?.completed);
  return (
    <Screen>
      <IconButton
        name="back"
        label="Go back"
        onPress={() => navigation.goBack()}
      />
      <View style={s.section}>
        <Label>YOUR GALLERY</Label>
        <Heading>Completed</Heading>
        <Body>{list.length} completed challenges</Body>
      </View>
      {!list.length && (
        <Empty
          title="No completed challenges"
          text="Finish a challenge and your photos will live here."
        />
      )}
      {list.map(x => {
        const progress = state.photos[x.id];
        return (
          <Card key={x.id} style={{ padding: 0, overflow: 'hidden' }}>
            <Pressable
              onPress={() => navigation.navigate('Challenge', { id: x.id })}
            >
              <View style={{ flexDirection: 'row', height: 180 }}>
                {progress.photos.slice(0, 3).map(p => (
                  <Image
                    key={p}
                    source={{ uri: photoUri(p) }}
                    style={{ flex: 1, height: 180, marginRight: 2 }}
                  />
                ))}
              </View>
              <View style={{ padding: 20 }}>
                <Label color={c.blue}>{x.category}</Label>
                <Heading small>{x.title}</Heading>
                <Body>
                  {new Date(progress.completed!).toLocaleDateString('en-GB')} ·{' '}
                  {progress.photos.length} photos
                </Body>
              </View>
            </Pressable>
            <View
              style={{
                alignSelf: 'flex-end',
                paddingRight: 16,
                paddingBottom: 12,
              }}
            >
              <IconButton
                name="trash"
                label="Delete completed challenge"
                onPress={() =>
                  confirmDelete('Delete completed challenge?', () => {
                    removePhotos(progress.photos);
                    update(v => {
                      const photos = { ...v.photos };
                      delete photos[x.id];
                      return { ...v, photos };
                    });
                  })
                }
              />
            </View>
          </Card>
        );
      })}
    </Screen>
  );
}
