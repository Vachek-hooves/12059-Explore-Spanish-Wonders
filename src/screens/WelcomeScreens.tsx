import React, { useEffect, useRef, useState } from 'react';
import {
  View,
  Text,
  ImageBackground,
  StyleSheet,
  useWindowDimensions,
  ScrollView,
  Animated,
} from 'react-native';
import { WebView } from 'react-native-webview';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../theme/images';
import { colors as c, serif } from '../theme/theme';
import Gradient from '../components/Gradient';
import { Body, Button } from '../components/UI';
import { useTravel } from '../store/TravelStore';
const html = `<!DOCTYPE html><html><meta name="viewport" content="width=device-width,initial-scale=1"><style>html,body{margin:0;background:transparent;overflow:hidden}svg{width:100%;height:65px}path{stroke:#ffbd00;stroke-width:3;fill:none;stroke-dasharray:500;stroke-dashoffset:500;animation:route 4s linear forwards}circle{fill:white;offset-path:path('M10 48 C80 0 140 70 210 30 S290 0 320 32');animation:move 4s linear forwards}@keyframes route{to{stroke-dashoffset:0}}@keyframes move{to{offset-distance:100%}}.row{display:flex;justify-content:space-between;font:11px sans-serif;letter-spacing:2px;color:white}</style><svg viewBox="0 0 330 65"><path d="M10 48 C80 0 140 70 210 30 S290 0 320 32"/><circle r="4"/></svg><div class="row"><span>PLOTTING YOUR ROUTE</span><span id="p">0%</span></div><script>let start=Date.now();let t=setInterval(()=>{let p=Math.min(100,Math.round((Date.now()-start)/40));document.getElementById('p').textContent=p+'%';if(p===100){clearInterval(t);window.ReactNativeWebView.postMessage('done')}},40)</script></html>`;
export function Splash({ onDone }: { onDone: () => void }) {
  const inset = useSafeAreaInsets();
  const done = useRef(false);
  const end = () => {
    if (!done.current) {
      done.current = true;
      onDone();
    }
  };
  useEffect(() => {
    const t = setTimeout(end, 5500);
    return () => clearTimeout(t);
  });
  return (
    <Gradient
      colors={[c.navy, c.primaryEnd, c.teal]}
      style={{ flex: 1, justifyContent: 'center', alignItems: 'center' }}
    >
      <Text style={styles.logo}>
        Spain{'\n'}Travel{'\n'}
        <Text style={{ color: c.gold }}>Compass</Text>
      </Text>
      <Text
        style={{
          color: 'white',
          fontSize: 10,
          letterSpacing: 4,
          marginTop: 14,
        }}
      >
        DISCOVER · LEARN · CAPTURE
      </Text>
      <View
        style={{
          position: 'absolute',
          bottom: inset.bottom + 35,
          left: 30,
          right: 30,
          height: 100,
        }}
      >
        <WebView
          source={{ html }}
          originWhitelist={['*']}
          scrollEnabled={false}
          onMessage={e => e.nativeEvent.data === 'done' && end()}
          onError={() => setTimeout(end, 4000)}
          style={{ backgroundColor: 'transparent' }}
          opaque={false}
        />
      </View>
    </Gradient>
  );
}
const slides = [
  {
    image: 'onboarding',
    title: 'Spain Travel Compass',
    text: 'Discover breathtaking landmarks, charming towns, hidden coastal escapes, and unforgettable destinations across Spain.',
  },
  {
    image: 'onboarding-1',
    title: 'Every Journey Starts Somewhere',
    text: 'Discover surprising facts about Spain’s landmarks, landscapes, and hidden gems. Explore the stories behind each place and learn at your own pace.',
  },
  {
    image: 'onboarding-2',
    title: 'Plan, Explore & Capture',
    text: 'Calculate travel expenses, discover useful travel insights, complete exciting photo challenges, and turn every Spanish adventure into a lasting memory.',
  },
];
export function Onboarding() {
  const [index, setIndex] = useState(0);
  const { update } = useTravel();
  const { width, height } = useWindowDimensions();
  const inset = useSafeAreaInsets();
  const slide = slides[index];
  const finish = () => update(s => ({ ...s, onboarded: true }));
  const wide = width > height;
  const opacity = useRef(new Animated.Value(1)).current;
  const next = () => {
    if (index === 2) {
      finish();
      return;
    }
    opacity.setValue(0);
    setIndex(index + 1);
    Animated.timing(opacity, {
      toValue: 1,
      duration: 400,
      useNativeDriver: true,
    }).start();
  };
  return (
    <View
      style={{
        flex: 1,
        backgroundColor: c.cream,
        flexDirection: wide ? 'row' : 'column',
      }}
    >
      <Animated.View
        style={{
          flex: wide ? 1 : undefined,
          height: wide ? undefined : height < 740 ? '48%' : '64%',
          opacity,
        }}
      >
        <ImageBackground
          source={images[slide.image]}
          style={{ flex: 1, overflow: 'hidden' }}
          imageStyle={{ height: wide ? '100%' : height, top: 0 }}
        >
          <View
            style={{
              position: 'absolute',
              top: inset.top + 14,
              ...(width >= 430
                ? { left: inset.left + 16 }
                : { right: inset.right + 16 }),
            }}
          >
            <Button title="Skip" onPress={finish} />
          </View>
        </ImageBackground>
      </Animated.View>
      <ScrollView
        style={{
          flex: 1,
          marginTop: wide ? 0 : -30,
          borderTopLeftRadius: 38,
          borderTopRightRadius: 38,
          backgroundColor: c.cream,
        }}
        contentContainerStyle={{
          padding: 28,
          paddingBottom: inset.bottom + 20,
          flexGrow: 1,
          justifyContent: 'space-between',
        }}
      >
        <View>
          <Text
            style={{
              fontFamily: serif,
              fontSize: 28,
              lineHeight: 33,
              fontWeight: '700',
              color: c.navy,
              marginBottom: 14,
            }}
          >
            {slide.title}
          </Text>
          <Body>{slide.text}</Body>
        </View>
        <View
          style={{
            flexDirection: 'row',
            alignItems: 'center',
            justifyContent: 'space-between',
            marginTop: 12,
          }}
        >
          <View style={{ flexDirection: 'row', gap: 6 }}>
            {slides.map((_, i) => (
              <View
                key={i}
                style={{
                  width: index === i ? 28 : 8,
                  height: 8,
                  borderRadius: 4,
                  backgroundColor: index === i ? c.coral : '#B3CCBA',
                }}
              />
            ))}
          </View>
          <Button
            title={index === 2 ? 'Get Started' : 'Next'}
            icon="next"
            onPress={next}
          />
        </View>
      </ScrollView>
    </View>
  );
}
const styles = StyleSheet.create({
  logo: {
    fontFamily: serif,
    fontSize: 46,
    lineHeight: 44,
    color: 'white',
    fontWeight: '700',
    textAlign: 'center',
  },
});
