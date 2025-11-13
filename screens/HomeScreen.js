import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
} from 'react-native';
import Animated, {
  useSharedValue,
  useAnimatedStyle,
  withSpring,
  withRepeat,
  withSequence,
} from 'react-native-reanimated';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { scanAndConnect, disconnect } from '../services/BleService';
import { saveMeasurement } from '../services/StorageService';

export default function HomeScreen({ navigation, route }) {
  const { user } = route.params;
  const [temperature, setTemperature] = useState(null);
  const [bpm, setBpm] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);

  const heartScale = useSharedValue(1);

  useEffect(() => {
    heartScale.value = withRepeat(
      withSequence(
        withSpring(1.2, { damping: 2 }),
        withSpring(1, { damping: 2 })
      ),
      -1,
      false
    );
  }, []);

  const heartStyle = useAnimatedStyle(() => ({
    transform: [{ scale: heartScale.value }],
  }));

  const handleMeasure = () => {
    setIsConnecting(true);
    scanAndConnect(
      (data) => {
        setIsConnected(true);
        if (data.type === 'temperature') {
          setTemperature(data.value);
        } else if (data.type === 'bpm') {
          setBpm(data.value);
        }

        // Save if both values are present
        if (temperature && bpm) {
          saveMeasurement(user.id, temperature, bpm);
        }
        setIsConnecting(false);
      },
      (error) => {
        console.error('BLE Error:', error);
        alert('Erreur de connexion: ' + error.message);
        setIsConnecting(false);
      }
    );
  };

  return (
    <View style={styles.container}>
      {/* Header */}
      <LinearGradient colors={['#667eea', '#764ba2']} style={styles.header}>
        <View style={styles.headerContent}>
          <View>
            <Text style={styles.greeting}>Bonjour,</Text>
            <Text style={styles.userName}>{user.name}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.replace('Login')}
          >
            <Ionicons name="person-circle-outline" size={36} color="#fff" />
          </TouchableOpacity>
        </View>
        <View style={styles.statusContainer}>
          <View style={[styles.statusDot, isConnected && styles.statusDotActive]} />
          <Text style={styles.statusText}>
            {isConnected ? 'Capteur connecté' : 'Capteur prêt'}
          </Text>
        </View>
      </LinearGradient>

      <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
        {/* Temperature Card */}
        <LinearGradient colors={['#ff6b6b', '#ee5a6f']} style={styles.card}>
          <View style={styles.cardHeader}>
            <View style={styles.cardIconBg}>
              <Ionicons name="thermometer-outline" size={32} color="#fff" />
            </View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardLabel}>Température</Text>
              <Text style={styles.cardValue}>
                {temperature ? `${temperature.toFixed(1)}°C` : '--'}
              </Text>
            </View>
            <View style={styles.cardMeta}>
              <Text style={styles.cardMetaLabel}>Dernière mesure</Text>
              <Text style={styles.cardMetaValue}>Il y a 2 min</Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: temperature ? `${((temperature - 35) / 5) * 100}%` : '0%' },
              ]}
            />
          </View>
        </LinearGradient>

        {/* BPM Card */}
        <LinearGradient colors={['#f093fb', '#f5576c']} style={styles.card}>
          <View style={styles.cardHeader}>
            <Animated.View style={[styles.cardIconBg, heartStyle]}>
              <Ionicons name="heart" size={32} color="#fff" />
            </Animated.View>
            <View style={styles.cardInfo}>
              <Text style={styles.cardLabel}>Rythme cardiaque</Text>
              <Text style={styles.cardValue}>
                {bpm ? bpm : '--'}
                {bpm && <Text style={styles.cardUnit}> bpm</Text>}
              </Text>
            </View>
            <View style={styles.cardMeta}>
              <Text style={styles.cardMetaLabel}>État</Text>
              <Text style={styles.cardMetaValue}>Normal</Text>
            </View>
          </View>
          <View style={styles.progressBar}>
            <View
              style={[
                styles.progressFill,
                { width: bpm ? `${(bpm / 120) * 100}%` : '0%' },
              ]}
            />
          </View>
        </LinearGradient>

        {/* Measure Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={handleMeasure}
          disabled={isConnecting}
        >
          <LinearGradient colors={['#667eea', '#764ba2']} style={styles.measureButton}>
            {isConnecting ? (
              <>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.measureButtonText}>Mesure en cours...</Text>
              </>
            ) : (
              <>
                <Ionicons name="play-circle" size={24} color="#fff" />
                <Text style={styles.measureButtonText}>Démarrer une mesure</Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        {/* Report Button */}
        <TouchableOpacity
          activeOpacity={0.8}
          onPress={() => navigation.navigate('Report', { user })}
          style={styles.reportButton}
        >
          <Ionicons name="trending-up" size={24} color="#667eea" />
          <Text style={styles.reportButtonText}>Voir mon bilan hebdomadaire</Text>
        </TouchableOpacity>
      </ScrollView>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#1a1a2e',
  },
  header: {
    paddingTop: 60,
    paddingBottom: 32,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  headerContent: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 24,
  },
  greeting: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
  },
  userName: {
    fontSize: 24,
    fontWeight: 'bold',
    color: '#fff',
  },
  profileButton: {
    width: 48,
    height: 48,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
  },
  statusContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255,255,255,0.2)',
    paddingVertical: 8,
    paddingHorizontal: 16,
    borderRadius: 20,
    alignSelf: 'center',
  },
  statusDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
    backgroundColor: 'rgba(255,255,255,0.5)',
    marginRight: 8,
  },
  statusDotActive: {
    backgroundColor: '#4ade80',
  },
  statusText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '500',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 24,
    paddingTop: 8,
  },
  card: {
    borderRadius: 24,
    padding: 20,
    marginBottom: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.3,
    shadowRadius: 8,
    elevation: 8,
  },
  cardHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 16,
  },
  cardIconBg: {
    width: 56,
    height: 56,
    borderRadius: 28,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 16,
  },
  cardInfo: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 14,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
  },
  cardValue: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
  },
  cardUnit: {
    fontSize: 18,
  },
  cardMeta: {
    alignItems: 'flex-end',
  },
  cardMetaLabel: {
    fontSize: 10,
    color: 'rgba(255,255,255,0.6)',
    marginBottom: 2,
  },
  cardMetaValue: {
    fontSize: 12,
    color: '#fff',
    fontWeight: '500',
  },
  progressBar: {
    height: 8,
    backgroundColor: 'rgba(255,255,255,0.2)',
    borderRadius: 4,
    overflow: 'hidden',
  },
  progressFill: {
    height: '100%',
    backgroundColor: 'rgba(255,255,255,0.6)',
    borderRadius: 4,
  },
  measureButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 24,
    marginBottom: 16,
    gap: 12,
    shadowColor: '#667eea',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.4,
    shadowRadius: 8,
    elevation: 8,
  },
  measureButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
  reportButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 20,
    borderRadius: 24,
    backgroundColor: 'rgba(255,255,255,0.9)',
    gap: 12,
  },
  reportButtonText: {
    color: '#667eea',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
