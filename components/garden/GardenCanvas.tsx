import { LinearGradient } from 'expo-linear-gradient';
import React, { useMemo, useRef } from 'react';
import {
  Animated,
  Dimensions,
  Platform,
  Pressable,
  StyleSheet,
  View,
} from 'react-native';

import type { StoreItem } from '@/constants/mock-store';
import type { GardenState } from '@/types';

const W = Dimensions.get('window').width;
const H = 420;

// ─────────────────────────────────────────────────────────────────────────────
// Theme Configuration (Looping 0 to 4)
// ─────────────────────────────────────────────────────────────────────────────

const PHASES = {
  skyTop:    ['#FF9D6C', '#7DD3FC', '#FB923C', '#0F172A', '#FF9D6C'],
  skyBottom: ['#BB4E75', '#E0F2FE', '#7C2D12', '#1E293B', '#BB4E75'],
  ground:    ['#14532D', '#22C55E', '#064E3B', '#022C22', '#14532D'],
  tree:      ['#166534', '#16A34A', '#064E3B', '#064E3B', '#166534'],
  trunk:     ['#451A03', '#451A03', '#271B12', '#1C1917', '#451A03'],
  celestial: ['#FDBA74', '#FDE047', '#EF4444', '#F1F5F9', '#FDBA74'],
  celestialX: [30, W * 0.5 - 23, W - 76, W * 0.5 - 23, 30], 
  celestialY: [200, 40, 200, 60, 200], 
  stem:      ['#D9F99D', '#DCFCE7', '#4ADE80', '#22C55E', '#D9F99D'],
};

// ─────────────────────────────────────────────────────────────────────────────
// Flower Components
// ─────────────────────────────────────────────────────────────────────────────

const FlowerHead = ({ children, size }: { children: React.ReactNode; size: number }) => (
  <View style={[styles.flowerShadow, { width: size, height: size, alignItems: 'center', justifyContent: 'center' }]}>
    {children}
  </View>
);

const Rose = ({ size = 28, stemColor }: { size?: number; stemColor: any }) => (
  <View style={{ width: size, height: size, alignItems: 'center' }}>
    <Animated.View style={[styles.flowerStem, { height: size * 1.5, bottom: -size * 0.5, backgroundColor: stemColor }]} />
    <FlowerHead size={size}>
      <LinearGradient colors={['#E11D48', '#881337']} style={styles.roseBase}>
        <View style={styles.roseInnerSwirl} />
        <LinearGradient colors={['rgba(255,255,255,0.2)', 'transparent']} style={StyleSheet.absoluteFill} />
      </LinearGradient>
    </FlowerHead>
  </View>
);

const Tulip = ({ size = 26, stemColor }: { size?: number; stemColor: any }) => (
  <View style={{ width: size, height: size, alignItems: 'center' }}>
    <Animated.View style={[styles.flowerStem, { height: size * 1.5, bottom: -size * 0.5, backgroundColor: stemColor }]} />
    <FlowerHead size={size}>
      <View style={{ width: size, height: size, flexDirection: 'row', justifyContent: 'center' }}>
        <LinearGradient colors={['#FB7185', '#BE123C']} style={[styles.petalTulip, { borderBottomLeftRadius: size, borderTopRightRadius: size * 0.3, transform: [{ rotate: '-12deg' }] }]} />
        <LinearGradient colors={['#FDA4AF', '#BE123C']} style={[styles.petalTulip, { borderBottomRightRadius: size, borderTopLeftRadius: size * 0.3, transform: [{ rotate: '12deg' }], marginLeft: -size * 0.45 }]} />
      </View>
    </FlowerHead>
  </View>
);

const CherryBlossom = ({ size = 24, stemColor }: { size?: number; stemColor: any }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Animated.View style={[styles.flowerStem, { height: size * 1.2, bottom: -size * 0.4, backgroundColor: stemColor }]} />
    <FlowerHead size={size}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <LinearGradient key={deg} colors={['#FFF1F2', '#FBCFE8']} style={[styles.petalCherry, { transform: [{ rotate: `${deg}deg` }, { translateY: -size * 0.25 }] }]} />
      ))}
      <LinearGradient colors={['#F472B6', '#BE123C']} style={styles.cherryCore} />
    </FlowerHead>
  </View>
);

const Sunflower = ({ size = 32, stemColor }: { size?: number; stemColor: any }) => (
  <View style={{ width: size, height: size, alignItems: 'center', justifyContent: 'center' }}>
    <Animated.View style={[styles.flowerStem, { height: size * 1.8, bottom: -size * 0.8, backgroundColor: stemColor }]} />
    <FlowerHead size={size}>
      {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
        <LinearGradient key={deg} colors={['#FDE047', '#EAB308']} style={[styles.petalSun, { transform: [{ rotate: `${deg}deg` }, { translateY: -size * 0.35 }] }]} />
      ))}
      <LinearGradient colors={['#422006', '#1C1917']} style={styles.sunflowerCore} />
    </FlowerHead>
  </View>
);

// ─────────────────────────────────────────────────────────────────────────────
// Connected Tree Logic
// ─────────────────────────────────────────────────────────────────────────────

function GardenTree({ score, cycleAnim }: { score: number; cycleAnim: Animated.Value }) {
  const sway = useRef(new Animated.Value(0)).current;
  React.useEffect(() => {
    Animated.loop(Animated.sequence([
      Animated.timing(sway, { toValue: 1, duration: 4500, useNativeDriver: true }),
      Animated.timing(sway, { toValue: -1, duration: 4500, useNativeDriver: true }),
    ])).start();
  }, []);

  const rotate = sway.interpolate({ inputRange: [-1, 1], outputRange: ['-1.5deg', '1.5deg'] });
  const treeC = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.tree });
  const trunkC = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.trunk });

  const fSize = 80 + score * 110;
  const tHeight = 60 + score * 70;
  const tWidth = 14 + score * 8;

  return (
    <Animated.View style={[styles.treeGroup, { transform: [{ rotate }] }]}>
      <Animated.View style={[styles.foliage, { width: fSize, height: fSize * 0.85, borderRadius: fSize / 2, backgroundColor: treeC, bottom: tHeight * 0.7 }]}>
         <LinearGradient colors={['rgba(255,255,255,0.18)', 'transparent']} style={styles.foliageHighlight} />
      </Animated.View>
      <Animated.View style={[styles.trunk, { width: tWidth, height: tHeight, backgroundColor: trunkC, borderTopLeftRadius: tWidth/2, borderTopRightRadius: tWidth/2 }]} />
    </Animated.View>
  );
}

// ─────────────────────────────────────────────────────────────────────────────
// Main Canvas
// ─────────────────────────────────────────────────────────────────────────────

export default function GardenCanvas({ gardenState, purchasedFlowers }: { gardenState: GardenState; purchasedFlowers: StoreItem[] }) {
  const { totalBlooms, consistencyScore, plantedSeeds } = gardenState;
  
  const phaseRef     = useRef(1);
  const animatingRef = useRef(false);
  const cycleAnim    = useRef(new Animated.Value(1)).current;

  const nextPhase = () => {
    // Ignore taps while a transition is already in progress
    if (animatingRef.current) return;
    animatingRef.current = true;

    const nextVal = phaseRef.current + 1;

    Animated.timing(cycleAnim, {
      toValue: nextVal,
      duration: 3000,
      useNativeDriver: false,
    }).start(({ finished }) => {
      animatingRef.current = false;
      if (!finished) return;
      if (nextVal >= 4) {
        cycleAnim.setValue(0);
        phaseRef.current = 0;
      } else {
        phaseRef.current = nextVal;
      }
    });
  };

  const bgTop = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.skyTop });
  const bgBottom = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.skyBottom });
  const groundC = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.ground });
  const stemC = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.stem });
  const celestialC = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.celestial });
  const celestialX = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.celestialX });
  const celestialY = cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: PHASES.celestialY });

  const bloomPositions = useMemo(() =>
    plantedSeeds.slice(0, Math.min(totalBlooms, 18)).map((seed, i) => ({
      id: seed.id,
      left: 14 + ((i * 67 + 23) % (W - 56)),
      bottom: 64 + ((i * 41) % 28),
      type: i % 4, 
    })), [plantedSeeds, totalBlooms]);

  return (
    <Pressable onPress={nextPhase} style={styles.container}>
      <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bgTop }]}>
        <Animated.View style={[StyleSheet.absoluteFill, { backgroundColor: bgBottom, opacity: 0.45 }]} />
        <LinearGradient colors={['rgba(255,255,255,0.15)', 'transparent']} style={StyleSheet.absoluteFill} />
      </Animated.View>

      <Animated.View style={{ opacity: cycleAnim.interpolate({ inputRange: [2, 3, 4], outputRange: [0, 1, 0], extrapolate: 'clamp' }) }}>
        {Array.from({ length: 15 }).map((_, i) => (
          <View key={i} style={[styles.star, { left: (i * 149) % W, top: (i * 83) % 150 }]} />
        ))}
      </Animated.View>

      <Animated.View style={[styles.celestial, {
        backgroundColor: celestialC,
        left: celestialX,
        top: celestialY,
        shadowColor: celestialC,
        shadowOpacity: cycleAnim.interpolate({ inputRange: [0, 1, 2, 3, 4], outputRange: [0.6, 0.9, 0.6, 0.4, 0.6] })
      }]} />

      {/* Hills slightly adjusted for centered composition */}
      <View style={[styles.hill, { width: W * 1.6, left: -W * 0.3, bottom: 35, opacity: 0.8 }]} />
      <View style={[styles.hill, { width: W * 1.3, right: -W * 0.15, bottom: 25, opacity: 0.9 }]} />

      <Animated.View style={[styles.ground, { backgroundColor: groundC }]}>
        <LinearGradient colors={['rgba(255,255,255,0.1)', 'transparent']} style={StyleSheet.absoluteFill} />
      </Animated.View>


      {bloomPositions.map((p) => (
        <View key={p.id} style={{ position: 'absolute', left: p.left, bottom: p.bottom }}>
          {p.type === 0 && <Rose stemColor={stemC} />}
          {p.type === 1 && <Tulip stemColor={stemC} />}
          {p.type === 2 && <CherryBlossom stemColor={stemC} />}
          {p.type === 3 && <Sunflower stemColor={stemC} />}
        </View>
      ))}

      {purchasedFlowers.map((f, i) => (
        <View key={i} style={{ position: 'absolute', left: 30 + (i * 70) % (W - 40), bottom: 30 }}>
          {f.emoji.includes('🌻') ? <Sunflower stemColor={stemC} /> : 
           f.emoji.includes('🌸') ? <CherryBlossom size={30} stemColor={stemC} /> : 
           f.emoji.includes('🌹') ? <Rose size={32} stemColor={stemC} /> : <Tulip size={32} stemColor={stemC} />}
        </View>
      ))}
    </Pressable>
  );
}

const styles = StyleSheet.create({
  container: { width: W, height: H, overflow: 'hidden' },
  celestial: { position: 'absolute', width: 46, height: 46, borderRadius: 23, shadowRadius: 20 },
  star: { position: 'absolute', width: 2, height: 2, backgroundColor: '#FFF', borderRadius: 1 },
  hill: { position: 'absolute', height: 130, backgroundColor: '#064E3B', borderRadius: 100 },
  ground: { position: 'absolute', bottom: 0, left: 0, right: 0, height: 105, borderTopLeftRadius: 60, borderTopRightRadius: 60 },
  
  // CENTERED TREE GROUP
  treeGroup: { 
    position: 'absolute', 
    left: 0, 
    right: 0, 
    bottom: 40, 
    alignItems: 'center' 
  },

  foliage: { position: 'absolute', zIndex: 2, shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 12 },
  foliageHighlight: { width: '55%', height: '35%', borderRadius: 40, top: '12%', alignSelf: 'center' },
  trunk: { zIndex: 1 },
  flowerStem: { position: 'absolute', width: 2.2, borderRadius: 2, opacity: 0.9 },
  flowerShadow: {
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOffset: { width: 0, height: 2 }, shadowOpacity: 0.3, shadowRadius: 3 },
      android: { elevation: 4 },
    }),
  },
  roseBase: { width: '100%', height: '100%', borderRadius: 14, overflow: 'hidden' },
  roseInnerSwirl: { width: '70%', height: '70%', borderRadius: 12, borderWidth: 2, borderColor: 'rgba(0,0,0,0.2)', alignSelf: 'center', marginTop: '15%' },
  petalTulip: { width: '65%', height: '100%', borderTopLeftRadius: 6, borderTopRightRadius: 6 },
  petalCherry: { position: 'absolute', width: 10, height: 14, borderRadius: 5, borderTopLeftRadius: 2, borderTopRightRadius: 2 },
  cherryCore: { width: 6, height: 6, borderRadius: 3 },
  petalSun: { position: 'absolute', width: 9, height: 18, borderRadius: 4.5 },
  sunflowerCore: { width: 16, height: 16, borderRadius: 8, borderWidth: 1, borderColor: '#713F12' },
});