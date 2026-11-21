import React, { useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  Pressable,
  Alert,
  StyleSheet,
} from 'react-native';
import { useNavigation } from '@react-navigation/native';
import {
  NativeStackNavigationProp,
  NativeStackScreenProps,
} from '@react-navigation/native-stack';
import { RootParams } from '../navigation/types';
import { regions, atlasQuiz, quizScore } from '../data/atlas';
import { phrases } from '../data/phrases';
import { places } from '../data';
import { useTravel } from '../store/TravelStore';
import { images } from '../theme/images';
import { colors as c, serif } from '../theme/theme';
import Gradient from '../components/Gradient';
import {
  Screen,
  Heading,
  Body,
  Label,
  Card,
  Chips,
  Search,
  Button,
  IconButton,
  Fade,
  Empty,
  s,
  useColumns,
} from '../components/UI';
import { PlaceCard } from './DiscoverScreen';
import { openLink } from '../utils/actions';
export function AtlasScreen() {
  const [tab, setTab] = useState('Regions');
  const [query, setQuery] = useState('');
  const [zone, setZone] = useState('All');
  const { state, update } = useTravel();
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const columns = useColumns();
  const read = regions.filter(r =>
    state.atlas.readRegions.includes(r.id),
  ).length;
  const filtered = regions.filter(
    r =>
      (zone === 'All' ||
        (zone === 'Saved'
          ? state.atlas.savedRegions.includes(r.id)
          : r.zone === zone)) &&
      `${r.name} ${r.tagline} ${r.intro} ${r.sections
        .map(section => section.text)
        .join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <Screen tint="#D7EDE5">
      <Label>THE CULTURE COLLECTION</Label>
      <Heading>Get to know{'\n'}the real Spain.</Heading>
      <Body>
        Go beyond the postcard. Explore regional stories, learn useful phrases
        and test what you discover.
      </Body>
      <Card style={styles.hero}>
        <View style={s.between}>
          <View style={{ flex: 1 }}>
            <Label color={c.gold}>YOUR LEARNING JOURNEY</Label>
            <Heading small light>
              {read} of {regions.length} regions explored
            </Heading>
            <Body light>
              Read at your own pace. Your progress stays with you.
            </Body>
          </View>
          <Text style={styles.sun}>✺</Text>
        </View>
        <View style={styles.track}>
          <View
            style={[
              styles.fill,
              { width: `${(read / regions.length) * 100}%` },
            ]}
          />
        </View>
      </Card>
      <Chips
        items={['Regions', 'Phrasebook', 'Quiz']}
        value={tab}
        onChange={v => {
          setTab(v);
          setQuery('');
        }}
      />
      <Fade key={tab}>
        {tab === 'Regions' ? (
          <>
            <Search
              value={query}
              onChange={setQuery}
              placeholder="Search regions, food or culture"
            />
            <Chips
              items={[
                'All',
                'Saved',
                'North',
                'South',
                'Interior',
                'Mediterranean',
                'Islands',
              ]}
              value={zone}
              onChange={setZone}
            />
            <Body>
              12 regional guides connected to the destinations in this app.
            </Body>
            <View style={s.grid}>
              {filtered.map(region => (
                <View
                  key={region.id}
                  style={{ width: columns === 2 ? '48%' : '100%' }}
                >
                  <View style={styles.regionCard}>
                    <Pressable
                      accessibilityRole="button"
                      accessibilityLabel={`Explore ${region.name}`}
                      onPress={() => nav.navigate('Region', { id: region.id })}
                    >
                      <ImageBackground
                        source={images[region.image]}
                        style={styles.cover}
                      >
                        <Gradient
                          colors={['#102F5300', '#102F53F5']}
                          style={styles.coverContent}
                        >
                          <Label color={c.gold}>
                            {region.zone.toUpperCase()}
                          </Label>
                          <Heading light>{region.name}</Heading>
                          <Body light>{region.tagline}</Body>
                        </Gradient>
                      </ImageBackground>
                    </Pressable>
                    <View style={[s.between, styles.cardFooter]}>
                      <Text style={styles.small}>
                        {state.atlas.readRegions.includes(region.id)
                          ? '✓ Explored'
                          : 'Culture · Food · Local stories'}
                      </Text>
                      <IconButton
                        name={
                          state.atlas.savedRegions.includes(region.id)
                            ? 'check'
                            : 'bookmark'
                        }
                        label={`Save ${region.name}`}
                        onPress={() =>
                          update(v => ({
                            ...v,
                            atlas: {
                              ...v.atlas,
                              savedRegions: v.atlas.savedRegions.includes(
                                region.id,
                              )
                                ? v.atlas.savedRegions.filter(
                                    id => id !== region.id,
                                  )
                                : [...v.atlas.savedRegions, region.id],
                            },
                          }))
                        }
                      />
                    </View>
                  </View>
                </View>
              ))}
            </View>
            {!filtered.length && (
              <Empty
                title="No regions found"
                text="Try another search or save a region to find it here."
              />
            )}
            <Body>
              These guides introduce 12 regions represented in our destination
              collection, rather than every autonomous community in Spain.
            </Body>
          </>
        ) : tab === 'Phrasebook' ? (
          <Phrasebook />
        ) : (
          <KnowledgeQuiz />
        )}
      </Fade>
    </Screen>
  );
}
function Phrasebook() {
  const { state, update } = useTravel();
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const [revealed, setRevealed] = useState<string[]>([]);
  const filtered = phrases.filter(
    p =>
      (category === 'All' ||
        (category === 'Saved'
          ? state.atlas.savedPhrases.includes(p.id)
          : p.category === category)) &&
      `${p.spanish} ${p.english} ${p.note}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <>
      <Heading small>A little Spanish goes a long way.</Heading>
      <Body>
        20 everyday expressions. Reveal a translation, then save phrases you
        want to practise. Spain also has regional languages; these cards teach
        Spanish.
      </Body>
      <Search
        value={query}
        onChange={setQuery}
        placeholder="Search Spanish or English"
      />
      <Chips
        items={['All', 'Saved', ...new Set(phrases.map(p => p.category))]}
        value={category}
        onChange={setCategory}
      />
      {filtered.map(p => (
        <Card key={p.id}>
          <View style={s.between}>
            <Label color={c.teal}>{p.category.toUpperCase()}</Label>
            <IconButton
              name={
                state.atlas.savedPhrases.includes(p.id) ? 'check' : 'bookmark'
              }
              label={`Save phrase: ${p.english}`}
              onPress={() =>
                update(v => ({
                  ...v,
                  atlas: {
                    ...v.atlas,
                    savedPhrases: v.atlas.savedPhrases.includes(p.id)
                      ? v.atlas.savedPhrases.filter(id => id !== p.id)
                      : [...v.atlas.savedPhrases, p.id],
                  },
                }))
              }
            />
          </View>
          <Heading small>{p.spanish}</Heading>
          {revealed.includes(p.id) && (
            <Fade>
              <Text style={styles.translation}>{p.english}</Text>
              <Body>{p.note}</Body>
            </Fade>
          )}
          <Button
            title={
              revealed.includes(p.id)
                ? 'Hide translation'
                : 'Reveal translation'
            }
            secondary
            onPress={() =>
              setRevealed(v =>
                v.includes(p.id) ? v.filter(id => id !== p.id) : [...v, p.id],
              )
            }
          />
        </Card>
      ))}
      {!filtered.length && (
        <Empty
          title="No phrases found"
          text="Try another phrase or save a card first."
        />
      )}
    </>
  );
}
function KnowledgeQuiz() {
  const { state, update } = useTravel();
  const [index, setIndex] = useState(() =>
    Math.max(
      0,
      atlasQuiz.findIndex(q => state.atlas.answers[q.id] === undefined),
    ),
  );
  const [review, setReview] = useState(false);
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const answered = atlasQuiz.filter(
    q => state.atlas.answers[q.id] !== undefined,
  ).length;
  const score = quizScore(state.atlas.answers);
  const q = atlasQuiz[index];
  const selected = state.atlas.answers[q.id];
  const complete = answered === atlasQuiz.length;
  const reset = () =>
    Alert.alert(
      'Start a new quiz?',
      'This resets quiz answers. Your saved guides and phrases stay saved.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Start again',
          onPress: () => {
            update(v => ({ ...v, atlas: { ...v.atlas, answers: {} } }));
            setIndex(0);
            setReview(false);
          },
        },
      ],
    );
  if (complete && !review) {
    return (
      <Fade>
        <Card>
          <Label color={c.teal}>JOURNEY COMPLETE</Label>
          <Heading>
            {score} / {atlasQuiz.length}
          </Heading>
          <Body>
            Every answer comes with an explanation. Revisit the guides to learn
            more, or try again when you are ready.
          </Body>
          <Button
            title="Review my answers"
            onPress={() => {
              setIndex(0);
              setReview(true);
            }}
          />
          <View style={styles.gap} />
          <Button title="Start again" secondary onPress={reset} />
        </Card>
      </Fade>
    );
  }
  return (
    <>
      <Heading small>How well do you know Spain?</Heading>
      <Body>
        24 questions about places, landscapes and food. Answers save
        automatically, so you can return later.
      </Body>
      <View style={s.between}>
        <Label color={c.teal}>
          QUESTION {index + 1} OF {atlasQuiz.length}
        </Label>
        <Text style={styles.small}>
          {score} correct · {answered} answered
        </Text>
      </View>
      <View
        style={[styles.track, { backgroundColor: c.line, marginBottom: 20 }]}
      >
        <View
          style={[
            styles.fill,
            {
              backgroundColor: c.teal,
              width: `${(answered / atlasQuiz.length) * 100}%`,
            },
          ]}
        />
      </View>
      <Fade key={q.id}>
        <Card>
          <Heading small>{q.question}</Heading>
          {q.options.map((option, i) => (
            <Pressable
              key={option}
              accessibilityRole="radio"
              accessibilityState={{
                selected: selected === i,
                disabled: selected !== undefined,
              }}
              disabled={selected !== undefined}
              onPress={() =>
                update(v =>
                  v.atlas.answers[q.id] !== undefined
                    ? v
                    : {
                        ...v,
                        atlas: {
                          ...v.atlas,
                          answers: { ...v.atlas.answers, [q.id]: i },
                        },
                      },
                )
              }
              style={[
                styles.option,
                selected !== undefined && i === q.correct && styles.correct,
                selected === i && i !== q.correct && styles.incorrect,
              ]}
            >
              <Text style={styles.optionText}>
                {selected !== undefined && i === q.correct
                  ? '✓ '
                  : selected === i
                  ? '× '
                  : String.fromCharCode(65 + i) + '. '}
                {option}
              </Text>
            </Pressable>
          ))}
          {selected !== undefined && (
            <Fade>
              <View style={styles.gap} />
              <Label color={selected === q.correct ? c.teal : c.coral}>
                {selected === q.correct
                  ? 'EXACTLY RIGHT'
                  : 'A NEW THING TO LEARN'}
              </Label>
              <Body>{q.explanation}</Body>
              <Button
                title="Explore this region"
                secondary
                onPress={() => nav.navigate('Region', { id: q.regionId })}
              />
            </Fade>
          )}
        </Card>
      </Fade>
      <View style={s.row}>
        <Button
          title="Previous"
          secondary
          disabled={index === 0}
          onPress={() => setIndex(i => i - 1)}
        />
        <View style={{ flex: 1 }}>
          <Button
            title={
              index === atlasQuiz.length - 1 ? 'See results' : 'Next question'
            }
            disabled={selected === undefined}
            onPress={() => {
              if (index < atlasQuiz.length - 1) {
                setIndex(i => i + 1);
              } else if (complete) {
                setReview(false);
              } else {
                setIndex(
                  atlasQuiz.findIndex(
                    item => state.atlas.answers[item.id] === undefined,
                  ),
                );
              }
            }}
          />
        </View>
      </View>
      {answered > 0 && (
        <View style={styles.gap}>
          <Button title="Restart quiz" secondary onPress={reset} />
        </View>
      )}
    </>
  );
}
export function RegionScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Region'>) {
  const { state, update } = useTravel();
  const region = regions.find(r => r.id === route.params.id);
  if (!region) {
    return (
      <Screen>
        <Button title="Back" onPress={() => navigation.goBack()} />
        <Empty
          title="Region not found"
          text="Choose a destination to explore its regional culture."
        />
      </Screen>
    );
  }
  const read = state.atlas.readRegions.includes(region.id);
  const related = places.filter(p => p.location.includes(region.match));
  return (
    <Screen>
      <View style={[s.between, styles.top]}>
        <IconButton
          name="back"
          label="Go back"
          onPress={() => navigation.goBack()}
        />
        <Label color={c.teal}>REGIONAL CULTURE</Label>
      </View>
      <View style={styles.regionCard}>
        <ImageBackground
          source={images[region.image]}
          style={styles.detailCover}
        >
          <Gradient
            colors={['#102F5300', '#102F53EF']}
            style={styles.coverContent}
          >
            <Label color={c.gold}>{region.zone.toUpperCase()}</Label>
            <Heading light>{region.name}</Heading>
            <Body light>{region.tagline}</Body>
          </Gradient>
        </ImageBackground>
      </View>
      <Body>{region.intro}</Body>
      {region.sections.map((section, i) => (
        <Card key={section.title}>
          <Label color={c.teal}>
            0{i + 1} ·{' '}
            {['CULTURE & LANDSCAPE', 'AT THE TABLE', 'NOTICE THE DETAILS'][i]}
          </Label>
          <Heading small>{section.title}</Heading>
          <Body>{section.text}</Body>
        </Card>
      ))}
      <Button
        title={
          read ? '✓ Explored · mark as unread' : 'Mark this region as explored'
        }
        icon={read ? 'check' : 'book'}
        onPress={() =>
          update(v => ({
            ...v,
            atlas: {
              ...v.atlas,
              readRegions: v.atlas.readRegions.includes(region.id)
                ? v.atlas.readRegions.filter(id => id !== region.id)
                : [...v.atlas.readRegions, region.id],
            },
          }))
        }
      />
      <View style={s.section}>
        <Heading small>See the stories in real places</Heading>
        <Body>
          Open a destination to find its history, cultural highlights and
          visitor information.
        </Body>
        {related.map(place => (
          <PlaceCard key={place.id} place={place} />
        ))}
      </View>
      <Card>
        <Label color={c.teal}>KEEP EXPLORING · IN ENGLISH</Label>
        <Heading small>Official regional guide</Heading>
        <Body>
          Read more on Spain’s official tourism website. The regional overview
          is available online; this regional guide stays available offline.
        </Body>
        <Button
          title={`Read about ${region.name} ↗`}
          secondary
          onPress={() => openLink(region.source)}
        />
      </Card>
    </Screen>
  );
}
const styles = StyleSheet.create({
  hero: { backgroundColor: c.navy, padding: 24 },
  sun: { fontSize: 60, color: c.gold },
  track: {
    height: 7,
    borderRadius: 5,
    backgroundColor: '#FFFFFF33',
    overflow: 'hidden',
  },
  fill: { height: 7, borderRadius: 5, backgroundColor: c.gold },
  regionCard: {
    borderRadius: 28,
    overflow: 'hidden',
    backgroundColor: 'white',
    marginBottom: 18,
  },
  cover: { height: 250 },
  detailCover: { height: 310 },
  coverContent: { flex: 1, padding: 22, justifyContent: 'flex-end' },
  cardFooter: { paddingHorizontal: 16, paddingVertical: 8 },
  small: { fontSize: 12, color: c.muted, flexShrink: 1 },
  translation: {
    fontFamily: serif,
    fontSize: 21,
    color: c.teal,
    marginBottom: 12,
  },
  option: {
    borderWidth: 1,
    borderColor: c.line,
    padding: 17,
    borderRadius: 17,
    marginBottom: 10,
    backgroundColor: c.cream,
  },
  correct: { backgroundColor: '#DDF6EA', borderColor: c.teal },
  incorrect: { backgroundColor: '#FFE7E0', borderColor: c.coral },
  optionText: {
    fontSize: 16,
    lineHeight: 23,
    color: c.navy,
    fontWeight: '600',
  },
  gap: { marginTop: 16 },
  top: { marginBottom: 20 },
});
