import React, { useState } from 'react';
import { View, Text, Pressable } from 'react-native';
import {
  NativeStackScreenProps,
  NativeStackNavigationProp,
} from '@react-navigation/native-stack';
import { useNavigation } from '@react-navigation/native';
import { RootParams } from '../navigation/types';
import { articles } from '../data';
import {
  Screen,
  Heading,
  Body,
  Label,
  Card,
  Search,
  Chips,
  IconButton,
  Empty,
  s,
  useColumns,
} from '../components/UI';
import { colors as c, serif } from '../theme/theme';
import { shareText } from '../utils/actions';
export function JournalScreen() {
  const [query, setQuery] = useState('');
  const [category, setCategory] = useState('All');
  const nav = useNavigation<NativeStackNavigationProp<RootParams>>();
  const columns = useColumns();
  const list = articles.filter(
    a =>
      (category === 'All' || a.category === category) &&
      `${a.title} ${a.body.join(' ')}`
        .toLowerCase()
        .includes(query.toLowerCase()),
  );
  return (
    <Screen>
      <Label color={c.navy}>THE SPAIN JOURNAL</Label>
      <View style={{ height: 1, backgroundColor: c.navy, marginBottom: 18 }} />
      <Heading>
        Know before{'\n'}you{' '}
        <Text style={{ color: c.coral, fontStyle: 'italic' }}>go.</Text>
      </Heading>
      <Search value={query} onChange={setQuery} placeholder="Search articles" />
      <Chips
        items={['All', ...new Set(articles.map(a => a.category))]}
        value={category}
        onChange={setCategory}
      />
      {!query && category === 'All' && (
        <Pressable
          onPress={() => nav.navigate('Article', { id: articles[0].id })}
        >
          <Card style={{ backgroundColor: c.navy, padding: 26 }}>
            <Label color={c.gold}>FEATURED</Label>
            <Heading light>{articles[0].title}</Heading>
            <Text
              numberOfLines={3}
              style={{ color: '#C4D4E4', lineHeight: 21, marginBottom: 18 }}
            >
              {articles[0].body[0]}
            </Text>
            <Label color={c.gold}>READ THE STORY →</Label>
          </Card>
        </Pressable>
      )}
      <View style={s.grid}>
        {list.map((a, i) => (
          <Pressable
            key={a.id}
            style={{ width: columns === 2 ? '48%' : '100%' }}
            onPress={() => nav.navigate('Article', { id: a.id })}
          >
            <Card>
              <Text
                style={{
                  position: 'absolute',
                  right: 12,
                  top: -8,
                  fontFamily: serif,
                  fontSize: 80,
                  color: '#F5EEE7',
                }}
              >
                {String(i + 1).padStart(2, '0')}
              </Text>
              <Label color={[c.coral, c.teal, c.blue][i % 3]}>
                {a.category}
              </Label>
              <Heading small>{a.title}</Heading>
              <Text
                numberOfLines={2}
                style={{ color: c.muted, lineHeight: 20, marginBottom: 18 }}
              >
                {a.body[0]}
              </Text>
              <View style={s.between}>
                <Text style={{ color: c.muted, fontSize: 12 }}>
                  ◷{' '}
                  {Math.max(
                    3,
                    Math.ceil(a.body.join(' ').split(' ').length / 200),
                  )}{' '}
                  min read
                </Text>
                <IconButton
                  name="share"
                  label="Share article"
                  onPress={() =>
                    shareText(a.title, `${a.title}\n\n${a.body.join('\n\n')}`)
                  }
                />
              </View>
            </Card>
          </Pressable>
        ))}
      </View>
      {!list.length && (
        <Empty
          title="No articles found"
          text="Try a different topic or search term."
        />
      )}
    </Screen>
  );
}
export function ArticleScreen({
  route,
  navigation,
}: NativeStackScreenProps<RootParams, 'Article'>) {
  const article = articles.find(a => a.id === route.params.id)!;
  const keyIndex = article.body.indexOf('KEY TAKEAWAYS');
  const related = articles.filter(a => a.id !== article.id).slice(0, 3);
  return (
    <Screen>
      <View style={[s.between, { marginBottom: 24 }]}>
        <IconButton
          name="back"
          label="Go back"
          onPress={() => navigation.goBack()}
        />
        <IconButton
          name="share"
          label="Share article"
          onPress={() =>
            shareText(
              article.title,
              article.title + '\n\n' + article.body.join('\n\n'),
            )
          }
        />
      </View>
      <Label>{article.category}</Label>
      <Heading>{article.title}</Heading>
      <Body>The Spain Journal</Body>
      <View style={{ height: 1, backgroundColor: c.line, marginBottom: 20 }} />
      {article.body
        .slice(0, keyIndex < 0 ? undefined : keyIndex)
        .map((line, i) =>
          /^\d{2}\s*[—–-]/.test(line) ? (
            <View key={i} style={{ marginTop: 22 }}>
              <Heading small>{line.replace(/^\d{2}\s*[—–-]\s*/, '')}</Heading>
            </View>
          ) : i === 0 ? (
            <Text
              key={i}
              style={{
                fontFamily: serif,
                fontSize: 22,
                fontStyle: 'italic',
                lineHeight: 32,
                color: c.navy,
                marginBottom: 24,
              }}
            >
              {line}
            </Text>
          ) : (
            <Body key={i}>{line}</Body>
          ),
        )}
      {keyIndex >= 0 && (
        <Card style={{ backgroundColor: '#C8623A', marginTop: 22 }}>
          <Label color="#FFF0DC">✓ KEY TAKEAWAYS</Label>
          {article.body.slice(keyIndex + 1).map(t => (
            <Body key={t} light>
              • {t}
            </Body>
          ))}
        </Card>
      )}
      <View style={s.section}>
        <Heading small>Keep reading</Heading>
        {related.map(a => (
          <Pressable
            key={a.id}
            onPress={() => navigation.replace('Article', { id: a.id })}
          >
            <Card>
              <Label color={c.teal}>{a.category}</Label>
              <Heading small>{a.title}</Heading>
            </Card>
          </Pressable>
        ))}
      </View>
    </Screen>
  );
}
