import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
} from 'react-native';
import { LinearGradient } from 'expo-linear-gradient';
import { Ionicons } from '@expo/vector-icons';
import { getWeeklySummary, getDailyData } from '../services/StorageService';

export default function ReportScreen({ navigation, route }) {
  const { user } = route.params;
  const [summary, setSummary] = useState(null);
  const [dailyData, setDailyData] = useState([]);

  const loadData = async () => {
    const summaryData = await getWeeklySummary(user.id);
    const daily = await getDailyData(user.id);
    setSummary(summaryData);
    setDailyData(daily);
  };

  useEffect(() => {
    loadData();
  }, []);

  return (
    <LinearGradient colors={['#667eea', '#764ba2', '#f093fb']} style={styles.container}>
      <ScrollView>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <Ionicons name="arrow-back" size={24} color="#fff" />
          </TouchableOpacity>
          <Text style={styles.title}>Bilan Hebdomadaire</Text>
          <Text style={styles.subtitle}>7 derniers jours</Text>
        </View>

        {/* Content */}
        <View style={styles.content}>
          {/* Stats Grid */}
          <View style={styles.statsGrid}>
            <View style={styles.statCard}>
              <View style={styles.statCardInner}>
                <View style={styles.statIconBg}>
                  <Ionicons name="thermometer" size={32} color="#ff6b6b" />
                </View>
                <Text style={styles.statLabel}>Température moy.</Text>
                <Text style={styles.statValue}>
                  {summary ? `${summary.avgTemp.toFixed(1)}°C` : '--'}
                </Text>
              </View>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statCardInner}>
                <View style={styles.statIconBg}>
                  <Ionicons name="heart" size={32} color="#f093fb" />
                </View>
                <Text style={styles.statLabel}>BPM moyen</Text>
                <Text style={styles.statValue}>
                  {summary ? `${summary.avgBpm.toFixed(0)} bpm` : '--'}
                </Text>
              </View>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statCardInner}>
                <View style={styles.statIconBg}>
                  <Ionicons name="trending-up" size={32} color="#4facfe" />
                </View>
                <Text style={styles.statLabel}>Mesures</Text>
                <Text style={styles.statValue}>
                  {summary ? summary.count : 0}
                </Text>
              </View>
            </View>

            <View style={styles.statCard}>
              <View style={styles.statCardInner}>
                <View style={styles.statIconBg}>
                  <Ionicons name="calendar" size={32} color="#38ef7d" />
                </View>
                <Text style={styles.statLabel}>Jours actifs</Text>
                <Text style={styles.statValue}>{dailyData.length}/7</Text>
              </View>
            </View>
          </View>

          {/* Chart Card */}
          <View style={styles.chartCard}>
            <Text style={styles.chartTitle}>Tendance hebdomadaire</Text>
            <View style={styles.chart}>
              {dailyData.length > 0 ? (
                dailyData.map((day, index) => {
                  const height = ((day.avgBpm - 60) / 60) * 100;
                  return (
                    <View key={index} style={styles.chartBarContainer}>
                      <View style={[styles.chartBar, { height: `${height}%` }]} />
                      <Text style={styles.chartLabel}>
                        {['L', 'M', 'M', 'J', 'V', 'S', 'D'][new Date(day.date).getDay()]}
                      </Text>
                    </View>
                  );
                })
              ) : (
                <Text style={styles.noDataText}>Pas de données</Text>
              )}
            </View>
          </View>

          {/* Refresh Button */}
          <TouchableOpacity activeOpacity={0.8} onPress={loadData} style={styles.refreshButton}>
            <LinearGradient colors={['#667eea', '#764ba2']} style={styles.refreshButtonGradient}>
              <Ionicons name="refresh" size={20} color="#fff" />
              <Text style={styles.refreshButtonText}>Actualiser les données</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </LinearGradient>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  header: {
    paddingTop: 60,
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  backButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.2)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  title: {
    fontSize: 32,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    color: 'rgba(255,255,255,0.8)',
  },
  content: {
    paddingHorizontal: 24,
    paddingBottom: 24,
  },
  statsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    marginHorizontal: -8,
  },
  statCard: {
    width: '50%',
    paddingHorizontal: 8,
    marginBottom: 16,
  },
  statCardInner: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 20,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    alignItems: 'center',
  },
  statIconBg: {
    width: 60,
    height: 60,
    borderRadius: 30,
    backgroundColor: 'rgba(255,255,255,0.9)',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 12,
  },
  statLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginBottom: 4,
    textAlign: 'center',
  },
  statValue: {
    fontSize: 20,
    fontWeight: 'bold',
    color: '#fff',
    textAlign: 'center',
  },
  chartCard: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.2)',
    marginBottom: 16,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: 'bold',
    color: '#fff',
    marginBottom: 20,
  },
  chart: {
    height: 160,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'flex-end',
  },
  chartBarContainer: {
    flex: 1,
    alignItems: 'center',
    marginHorizontal: 4,
  },
  chartBar: {
    width: '100%',
    backgroundColor: 'rgba(255,255,255,0.8)',
    borderTopLeftRadius: 8,
    borderTopRightRadius: 8,
    minHeight: 20,
  },
  chartLabel: {
    fontSize: 12,
    color: 'rgba(255,255,255,0.8)',
    marginTop: 8,
  },
  noDataText: {
    flex: 1,
    textAlign: 'center',
    color: 'rgba(255,255,255,0.6)',
    fontSize: 14,
  },
  refreshButton: {
    borderRadius: 20,
    overflow: 'hidden',
  },
  refreshButtonGradient: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    gap: 8,
  },
  refreshButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: 'bold',
  },
});
