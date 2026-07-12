import React, { useState, useEffect, useRef } from 'react';
import {
  StyleSheet,
  Text,
  View,
  TouchableOpacity,
  SafeAreaView,
  StatusBar,
  Dimensions,
  Animated,
  Easing,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import AsyncStorage from '@react-native-async-storage/async-storage';

const SCREEN_WIDTH = Dimensions.get('window').width;
const SCREEN_HEIGHT = Dimensions.get('window').height;

const SHIP_WIDTH = 60;
const SHIP_HEIGHT = 60;
const SHIP_BOTTOM_OFFSET = 140;
const MOVE_STEP = 30;

const ASTEROID_SIZE = 44;
const FALL_STEP = 4;       // smaller step...
const TICK_SPEED = 16;     // ...at a faster tick (~60fps) = smoother motion

const HIGH_SCORE_KEY = 'SPACE_ESCAPE_HIGH_SCORE';

const getCenteredShipPosition = () => SCREEN_WIDTH / 2 - SHIP_WIDTH / 2;
const getRandomAsteroidX = () => Math.random() * (SCREEN_WIDTH - ASTEROID_SIZE);

// A few fixed "star" positions for background decoration.
// Generated once, outside the component, so they never change or re-randomize on re-render.
const STARS = Array.from({ length: 25 }, () => ({
  x: Math.random() * SCREEN_WIDTH,
  y: Math.random() * SCREEN_HEIGHT,
  size: Math.random() * 2 + 1,
  opacity: Math.random() * 0.6 + 0.3,
}));

export default function Index() {
  const [score, setScore] = useState(0);
  const [highScore, setHighScore] = useState(0);
  const [isPlaying, setIsPlaying] = useState(false);
  const [isGameOver, setIsGameOver] = useState(false);

  const [shipPosition, setShipPosition] = useState(getCenteredShipPosition());
  const [asteroidX, setAsteroidX] = useState(getRandomAsteroidX());
  const [asteroidY, setAsteroidY] = useState(0);

  // ---- ANIMATED VALUES ----
  // shipAnim drives the ship's visual horizontal position smoothly.
  // It's separate from `shipPosition` (which stays a plain number for collision math).
  const shipAnim = useRef(new Animated.Value(getCenteredShipPosition())).current;

  // asteroidSpin drives a continuous rotation, purely decorative.
  const asteroidSpin = useRef(new Animated.Value(0)).current;

  // overlayFade drives the Game Over screen fading in instead of popping instantly.
  const overlayFade = useRef(new Animated.Value(0)).current;

  // Whenever shipPosition changes, animate the ship smoothly to that value
  // instead of jumping instantly.
  useEffect(() => {
    Animated.spring(shipAnim, {
      toValue: shipPosition,
      useNativeDriver: true, // transforms can use the native driver = smoother, cheaper
      friction: 6,
      tension: 80,
    }).start();
  }, [shipPosition]);

  // Continuous asteroid rotation loop, runs once on mount.
  useEffect(() => {
    Animated.loop(
      Animated.timing(asteroidSpin, {
        toValue: 1,
        duration: 3000,
        easing: Easing.linear,
        useNativeDriver: true,
      })
    ).start();
  }, []);

  // Fade in the Game Over overlay whenever it appears.
  useEffect(() => {
    if (isGameOver) {
      overlayFade.setValue(0);
      Animated.timing(overlayFade, {
        toValue: 1,
        duration: 400,
        useNativeDriver: true,
      }).start();
    }
  }, [isGameOver]);

  // ---- LOAD / SAVE HIGH SCORE ----
  useEffect(() => {
    const loadHighScore = async () => {
      try {
        const savedValue = await AsyncStorage.getItem(HIGH_SCORE_KEY);
        if (savedValue !== null) setHighScore(parseInt(savedValue, 10));
      } catch (error) {
        console.log('Failed to load high score:', error);
      }
    };
    loadHighScore();
  }, []);

  useEffect(() => {
    const saveHighScore = async () => {
      try {
        await AsyncStorage.setItem(HIGH_SCORE_KEY, highScore.toString());
      } catch (error) {
        console.log('Failed to save high score:', error);
      }
    };
    if (highScore > 0) saveHighScore();
  }, [highScore]);

  // ---- GAME LOOP ----
  useEffect(() => {
    if (!isPlaying) return;

    const timer = setTimeout(() => {
      setAsteroidY((prevY) => {
        const newY = prevY + FALL_STEP;
        if (newY > SCREEN_HEIGHT) {
          setScore((prevScore) => prevScore + 1);
          setAsteroidX(getRandomAsteroidX());
          return 0;
        }
        return newY;
      });
    }, TICK_SPEED);

    return () => clearTimeout(timer);
  }, [asteroidY, isPlaying]);

  // ---- COLLISION DETECTION ----
  useEffect(() => {
    if (!isPlaying) return;

    const shipLeft = shipPosition;
    const shipRight = shipPosition + SHIP_WIDTH;
    const shipTop = SCREEN_HEIGHT - SHIP_BOTTOM_OFFSET - SHIP_HEIGHT;
    const shipBottom = shipTop + SHIP_HEIGHT;

    const asteroidLeft = asteroidX;
    const asteroidRight = asteroidX + ASTEROID_SIZE;
    const asteroidTop = asteroidY;
    const asteroidBottom = asteroidY + ASTEROID_SIZE;

    const isOverlappingHorizontally = shipLeft < asteroidRight && shipRight > asteroidLeft;
    const isOverlappingVertically = shipTop < asteroidBottom && shipBottom > asteroidTop;

    if (isOverlappingHorizontally && isOverlappingVertically) {
      setIsPlaying(false);
      setIsGameOver(true);
      setHighScore((prevHighScore) => Math.max(prevHighScore, score));
    }
  }, [asteroidY, shipPosition, isPlaying]);

  const handleStartGame = () => {
    setScore(0);
    setIsGameOver(false);
    setShipPosition(getCenteredShipPosition());
    shipAnim.setValue(getCenteredShipPosition()); // snap instantly, no slide-in from old spot
    setAsteroidX(getRandomAsteroidX());
    setAsteroidY(0);
    setIsPlaying(true);
  };

  const moveLeft = () => {
    setShipPosition((prevPosition) => Math.max(prevPosition - MOVE_STEP, 0));
  };

  const moveRight = () => {
    setShipPosition((prevPosition) =>
      Math.min(prevPosition + MOVE_STEP, SCREEN_WIDTH - SHIP_WIDTH)
    );
  };

  // Convert the 0-to-1 asteroidSpin value into a 0deg-to-360deg rotation string
  const spinInterpolation = asteroidSpin.interpolate({
    inputRange: [0, 1],
    outputRange: ['0deg', '360deg'],
  });

  return (
    <View style={styles.root}>
      <LinearGradient
        colors={['#0B0E23', '#1A1443', '#2C1A5C']}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={StyleSheet.absoluteFill}
      />

      {/* Decorative stars, purely visual, no logic */}
      {STARS.map((star, index) => (
        <View
          key={index}
          style={[
            styles.star,
            {
              left: star.x,
              top: star.y,
              width: star.size,
              height: star.size,
              opacity: star.opacity,
            },
          ]}
        />
      ))}

      <SafeAreaView style={styles.container}>
        <StatusBar barStyle="light-content" />

        <View style={styles.content}>
          <Text style={styles.title}>Space Escape Runner</Text>

          <View style={styles.scoreRow}>
            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>Current Score</Text>
              <Text style={styles.scoreValue}>{score}</Text>
            </View>

            <View style={styles.scoreCard}>
              <Text style={styles.scoreLabel}>High Score</Text>
              <Text style={styles.highScoreValue}>{highScore}</Text>
            </View>
          </View>

          {!isPlaying && (
            <TouchableOpacity activeOpacity={0.85} onPress={handleStartGame}>
              <LinearGradient
                colors={['#4FD1FF', '#3A8DFF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startButton}
              >
                <Text style={styles.startButtonText}>
                  {isGameOver ? 'Restart Game' : 'Start Game'}
                </Text>
              </LinearGradient>
            </TouchableOpacity>
          )}
        </View>

        {isPlaying && (
          <Animated.View
            style={[
              styles.asteroid,
              {
                left: asteroidX,
                top: asteroidY,
                transform: [{ rotate: spinInterpolation }],
              },
            ]}
          >
            <View style={styles.craterSmall1} />
            <View style={styles.craterSmall2} />
            <View style={styles.craterSmall3} />
          </Animated.View>
        )}

        <Animated.View
          style={[
            styles.spaceship,
            { transform: [{ translateX: shipAnim }] },
          ]}
        >
          <View style={styles.shipGlow} />
          <View style={styles.shipNose} />
          <View style={styles.shipBody} />
          <View style={styles.shipWindow} />
          <View style={styles.shipWingLeft} />
          <View style={styles.shipWingRight} />
          <View style={styles.shipFlame} />
        </Animated.View>

        {isPlaying && (
          <View style={styles.controls}>
            <TouchableOpacity style={styles.controlButton} onPress={moveLeft} activeOpacity={0.7}>
              <Text style={styles.controlButtonText}>◀ Move Left</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.controlButton} onPress={moveRight} activeOpacity={0.7}>
              <Text style={styles.controlButtonText}>Move Right ▶</Text>
            </TouchableOpacity>
          </View>
        )}

        {isGameOver && (
          <Animated.View style={[styles.overlay, { opacity: overlayFade }]}>
            <Text style={styles.gameOverText}>Game Over</Text>
            <Text style={styles.finalScoreText}>Final Score: {score}</Text>
            <Text style={styles.finalHighScoreText}>High Score: {highScore}</Text>

            <TouchableOpacity activeOpacity={0.85} onPress={handleStartGame}>
              <LinearGradient
                colors={['#4FD1FF', '#3A8DFF']}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 0 }}
                style={styles.startButton}
              >
                <Text style={styles.startButtonText}>Restart Game</Text>
              </LinearGradient>
            </TouchableOpacity>
          </Animated.View>
        )}
      </SafeAreaView>
    </View>
  );
}

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#0B0E23' },
  container: { flex: 1 },
  content: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: 24,
  },

  star: {
    position: 'absolute',
    backgroundColor: '#FFFFFF',
    borderRadius: 10,
  },

  title: {
    fontSize: 30,
    fontWeight: '800',
    color: '#FFFFFF',
    marginBottom: 36,
    textAlign: 'center',
    letterSpacing: 1,
    textShadowColor: 'rgba(79, 209, 255, 0.6)',
    textShadowOffset: { width: 0, height: 0 },
    textShadowRadius: 16,
  },

  scoreRow: { flexDirection: 'row', gap: 16, marginBottom: 44 },
  scoreCard: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderRadius: 18,
    paddingVertical: 20,
    paddingHorizontal: 26,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.12)',
  },
  scoreLabel: {
    color: '#9AA0C3',
    fontSize: 12,
    marginBottom: 6,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  scoreValue: { color: '#4FD1FF', fontSize: 38, fontWeight: '800' },
  highScoreValue: { color: '#FFD24F', fontSize: 38, fontWeight: '800' },

  startButton: {
    paddingVertical: 16,
    paddingHorizontal: 48,
    borderRadius: 30,
    shadowColor: '#4FD1FF',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.5,
    shadowRadius: 10,
    elevation: 6,
  },
  startButtonText: { color: '#0B0E23', fontSize: 17, fontWeight: '700' },

  // ---- Spaceship ----
  spaceship: {
    position: 'absolute',
    bottom: SHIP_BOTTOM_OFFSET,
    left: 0,
    width: SHIP_WIDTH,
    height: SHIP_HEIGHT,
    alignItems: 'center',
  },
  shipGlow: {
    position: 'absolute',
    top: 10,
    width: 46,
    height: 46,
    borderRadius: 23,
    backgroundColor: '#4FD1FF',
    opacity: 0.25,
  },
  shipBody: {
    width: 26,
    height: 38,
    backgroundColor: '#E4E9F7',
    borderRadius: 10,
    position: 'absolute',
    top: 14,
  },
  shipWindow: {
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#3A8DFF',
    position: 'absolute',
    top: 22,
    borderWidth: 1.5,
    borderColor: '#0B0E23',
  },
  shipNose: {
    width: 0,
    height: 0,
    borderLeftWidth: 13,
    borderRightWidth: 13,
    borderBottomWidth: 18,
    borderLeftColor: 'transparent',
    borderRightColor: 'transparent',
    borderBottomColor: '#4FD1FF',
    position: 'absolute',
    top: 0,
  },
  shipWingLeft: {
    width: 0,
    height: 0,
    borderTopWidth: 18,
    borderRightWidth: 14,
    borderTopColor: 'transparent',
    borderRightColor: '#8B93C9',
    position: 'absolute',
    top: 34,
    left: -9,
  },
  shipWingRight: {
    width: 0,
    height: 0,
    borderTopWidth: 18,
    borderLeftWidth: 14,
    borderTopColor: 'transparent',
    borderLeftColor: '#8B93C9',
    position: 'absolute',
    top: 34,
    right: -9,
  },
  shipFlame: {
    width: 10,
    height: 14,
    backgroundColor: '#FFB84F',
    borderRadius: 6,
    position: 'absolute',
    top: 52,
    opacity: 0.9,
  },

  // ---- Asteroid ----
  asteroid: {
    position: 'absolute',
    width: ASTEROID_SIZE,
    height: ASTEROID_SIZE,
    borderRadius: ASTEROID_SIZE / 2,
    backgroundColor: '#9C8064',
    borderWidth: 2,
    borderColor: '#5C4A38',
  },
  craterSmall1: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderRadius: 5,
    backgroundColor: '#5C4A38',
    top: 8,
    left: 10,
    opacity: 0.6,
  },
  craterSmall2: {
    position: 'absolute',
    width: 7,
    height: 7,
    borderRadius: 3.5,
    backgroundColor: '#5C4A38',
    top: 22,
    left: 24,
    opacity: 0.5,
  },
  craterSmall3: {
    position: 'absolute',
    width: 6,
    height: 6,
    borderRadius: 3,
    backgroundColor: '#5C4A38',
    top: 26,
    left: 8,
    opacity: 0.5,
  },

  // ---- Controls ----
  controls: {
    position: 'absolute',
    bottom: 40,
    flexDirection: 'row',
    justifyContent: 'space-between',
    width: '100%',
    paddingHorizontal: 24,
  },
  controlButton: {
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.15)',
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 14,
  },
  controlButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '600' },

  // ---- Game Over overlay ----
  overlay: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    backgroundColor: 'rgba(11, 14, 35, 0.92)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  gameOverText: { color: '#FF6B81', fontSize: 38, fontWeight: '800', marginBottom: 14 },
  finalScoreText: { color: '#FFFFFF', fontSize: 20, marginBottom: 6 },
  finalHighScoreText: { color: '#FFD24F', fontSize: 17, marginBottom: 26 },
});