import React, { useEffect, useState } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  Dimensions,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { getWeeklySummary, getDailyData } from "../services/StorageService";

const { width: SCREEN_WIDTH } = Dimensions.get("window");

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

  // Calculate max BPM for chart scaling
  const maxBpm =
    dailyData.length > 0 ? Math.max(...dailyData.map((d) => d.avgBpm)) : 100;
  const minBpm =
    dailyData.length > 0 ? Math.min(...dailyData.map((d) => d.avgBpm)) : 60;
  const bpmRange = maxBpm - minBpm || 30;

  return (
    <LinearGradient
      colors={["#FFF0F8", "#F8F0FF", "#F0F8FF", "#FFF8F0"]}
      locations={[0, 0.33, 0.66, 1]}
      style={styles.container}
    >
      {/* Header */}
      <LinearGradient
        colors={["#E8B4F8", "#F5A4D8", "#FFB8C6"]}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.header}
      >
        <View style={styles.headerContent}>
          <TouchableOpacity
            onPress={() => navigation.goBack()}
            style={styles.backButton}
          >
            <LinearGradient
              colors={["rgba(255,255,255,0.4)", "rgba(255,255,255,0.2)"]}
              style={styles.backButtonGradient}
            >
              <Ionicons name="arrow-back" size={24} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
          <View style={styles.headerTextContainer}>
            <Text style={styles.headerTitle}>Bilan Hebdomadaire</Text>
            <Text style={styles.headerSubtitle}>7 derniers jours</Text>
          </View>
          <TouchableOpacity onPress={loadData} style={styles.refreshIcon}>
            <Ionicons name="refresh" size={24} color="#fff" />
          </TouchableOpacity>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Stats Overview */}
        <View style={styles.statsGrid}>
          {/* Temperature Stat */}
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#FFD6E8", "#FFB4CE"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statIconContainer}
            >
              <Ionicons name="thermometer-outline" size={28} color="#fff" />
            </LinearGradient>
            <Text style={styles.statLabel}>Température moy.</Text>
            <Text style={styles.statValue}>
              {summary ? `${summary.avgTemp.toFixed(1)}°C` : "--"}
            </Text>
            <View style={styles.statBadge}>
              <Ionicons name="trending-up" size={12} color="#5DC983" />
              <Text style={styles.statBadgeText}>Normal</Text>
            </View>
          </View>

          {/* BPM Stat */}
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#E8DCFF", "#D4C5F9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statIconContainer}
            >
              <Ionicons name="heart" size={28} color="#fff" />
            </LinearGradient>
            <Text style={styles.statLabel}>BPM moyen</Text>
            <Text style={styles.statValue}>
              {summary ? `${summary.avgBpm.toFixed(0)}` : "--"}
            </Text>
            <View style={styles.statBadge}>
              <Ionicons name="remove" size={12} color="#A0A0A5" />
              <Text style={styles.statBadgeText}>Stable</Text>
            </View>
          </View>
        </View>

        <View style={styles.statsGrid}>
          {/* Measurements Stat */}
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#B8E6D5", "#7FC8A9"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statIconContainer}
            >
              <Ionicons name="pulse-outline" size={28} color="#fff" />
            </LinearGradient>
            <Text style={styles.statLabel}>Mesures</Text>
            <Text style={styles.statValue}>{summary ? summary.count : 0}</Text>
            <View style={styles.statBadge}>
              <Ionicons name="checkmark-circle" size={12} color="#5DC983" />
              <Text style={styles.statBadgeText}>Actif</Text>
            </View>
          </View>

          {/* Active Days Stat */}
          <View style={styles.statCard}>
            <LinearGradient
              colors={["#FFE8C8", "#FFD4A8"]}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.statIconContainer}
            >
              <Ionicons name="calendar-outline" size={28} color="#fff" />
            </LinearGradient>
            <Text style={styles.statLabel}>Jours actifs</Text>
            <Text style={styles.statValue}>{dailyData.length}/7</Text>
            <View style={styles.statBadge}>
              <Ionicons name="flame" size={12} color="#FF8FA3" />
              <Text style={styles.statBadgeText}>Super!</Text>
            </View>
          </View>
        </View>

        {/* Chart Card */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>Tendance du rythme cardiaque</Text>
            <TouchableOpacity style={styles.chartInfoButton}>
              <Ionicons
                name="information-circle-outline"
                size={20}
                color="#B8A4E8"
              />
            </TouchableOpacity>
          </View>

          {dailyData.length > 0 ? (
            <>
              <View style={styles.chart}>
                {dailyData.map((day, index) => {
                  const height = ((day.avgBpm - minBpm) / bpmRange) * 120 + 20;
                  return (
                    <View key={index} style={styles.chartBarContainer}>
                      <View style={styles.chartBarWrapper}>
                        <LinearGradient
                          colors={["#D4C5F9", "#B8A4E8"]}
                          style={[styles.chartBar, { height }]}
                        >
                          <Text style={styles.chartBarValue}>
                            {Math.round(day.avgBpm)}
                          </Text>
                        </LinearGradient>
                      </View>
                      <Text style={styles.chartLabel}>
                        {
                          ["L", "M", "M", "J", "V", "S", "D"][
                            new Date(day.date).getDay()
                          ]
                        }
                      </Text>
                    </View>
                  );
                })}
              </View>
              <View style={styles.chartLegend}>
                <View style={styles.legendItem}>
                  <View
                    style={[styles.legendDot, { backgroundColor: "#B8A4E8" }]}
                  />
                  <Text style={styles.legendText}>BPM moyen par jour</Text>
                </View>
              </View>
            </>
          ) : (
            <View style={styles.noDataContainer}>
              <Ionicons name="bar-chart-outline" size={48} color="#E0E0E5" />
              <Text style={styles.noDataText}>Pas encore de données</Text>
              <Text style={styles.noDataSubtext}>
                Commencez à prendre des mesures
              </Text>
            </View>
          )}
        </View>

        {/* Insights Card */}
        <View style={styles.insightsCard}>
          <View style={styles.insightsHeader}>
            <Ionicons name="bulb-outline" size={24} color="#FFD4A8" />
            <Text style={styles.insightsTitle}>Conseils santé</Text>
          </View>
          <View style={styles.insightItem}>
            <View style={styles.insightIconWrapper}>
              <Ionicons name="checkmark-circle" size={20} color="#5DC983" />
            </View>
            <Text style={styles.insightText}>
              Votre rythme cardiaque est dans la norme
            </Text>
          </View>
          <View style={styles.insightItem}>
            <View style={styles.insightIconWrapper}>
              <Ionicons name="checkmark-circle" size={20} color="#5DC983" />
            </View>
            <Text style={styles.insightText}>
              Température corporelle stable toute la semaine
            </Text>
          </View>
          <View style={styles.insightItem}>
            <View style={styles.insightIconWrapper}>
              <Ionicons name="information-circle" size={20} color="#B8A4E8" />
            </View>
            <Text style={styles.insightText}>
              Continuez à mesurer régulièrement pour un meilleur suivi
            </Text>
          </View>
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
    paddingBottom: 28,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  headerContent: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "space-between",
  },
  backButton: {
    overflow: "hidden",
    borderRadius: 24,
  },
  backButtonGradient: {
    width: 48,
    height: 48,
    borderRadius: 24,
    justifyContent: "center",
    alignItems: "center",
  },
  headerTextContainer: {
    flex: 1,
    marginLeft: 16,
  },
  headerTitle: {
    fontSize: 24,
    fontWeight: "800",
    color: "#fff",
    letterSpacing: -0.5,
  },
  headerSubtitle: {
    fontSize: 14,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "500",
    marginTop: 2,
  },
  refreshIcon: {
    width: 48,
    height: 48,
    justifyContent: "center",
    alignItems: "center",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 24,
    paddingBottom: 40,
  },
  statsGrid: {
    flexDirection: "row",
    gap: 14,
    marginBottom: 14,
  },
  statCard: {
    flex: 1,
    backgroundColor: "#fff",
    borderRadius: 24,
    padding: 20,
    alignItems: "center",
    shadowColor: "#E8B4F8",
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.12,
    shadowRadius: 16,
    elevation: 6,
  },
  statIconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginBottom: 12,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  statLabel: {
    fontSize: 12,
    color: "#8E8E93",
    marginBottom: 8,
    fontWeight: "600",
    textAlign: "center",
  },
  statValue: {
    fontSize: 28,
    fontWeight: "800",
    color: "#1C1C1E",
    letterSpacing: -0.5,
    marginBottom: 8,
  },
  statBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9FB",
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statBadgeText: {
    fontSize: 11,
    fontWeight: "700",
    color: "#5E5E62",
  },
  chartCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 24,
    marginBottom: 18,
    shadowColor: "#E8B4F8",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  chartHeader: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 24,
  },
  chartTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1C1C1E",
    letterSpacing: -0.3,
  },
  chartInfoButton: {
    width: 32,
    height: 32,
    justifyContent: "center",
    alignItems: "center",
  },
  chart: {
    height: 180,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "flex-end",
    marginBottom: 20,
  },
  chartBarContainer: {
    flex: 1,
    alignItems: "center",
    marginHorizontal: 4,
  },
  chartBarWrapper: {
    width: "80%",
    justifyContent: "flex-end",
    marginBottom: 8,
  },
  chartBar: {
    width: "100%",
    borderRadius: 8,
    justifyContent: "flex-start",
    alignItems: "center",
    paddingTop: 6,
    minHeight: 40,
  },
  chartBarValue: {
    fontSize: 11,
    fontWeight: "700",
    color: "#fff",
  },
  chartLabel: {
    fontSize: 11,
    color: "#A0A0A5",
    fontWeight: "700",
  },
  chartLegend: {
    flexDirection: "row",
    justifyContent: "center",
  },
  legendItem: {
    flexDirection: "row",
    alignItems: "center",
    gap: 8,
  },
  legendDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  legendText: {
    fontSize: 12,
    color: "#8E8E93",
    fontWeight: "600",
  },
  noDataContainer: {
    alignItems: "center",
    paddingVertical: 40,
  },
  noDataText: {
    fontSize: 16,
    fontWeight: "700",
    color: "#A0A0A5",
    marginTop: 16,
  },
  noDataSubtext: {
    fontSize: 13,
    color: "#C0C0C5",
    marginTop: 4,
  },
  insightsCard: {
    backgroundColor: "#fff",
    borderRadius: 28,
    padding: 24,
    shadowColor: "#E8B4F8",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  insightsHeader: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 20,
    gap: 12,
  },
  insightsTitle: {
    fontSize: 18,
    fontWeight: "800",
    color: "#1C1C1E",
    letterSpacing: -0.3,
  },
  insightItem: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "#F9F9FB",
    padding: 16,
    borderRadius: 16,
    marginBottom: 12,
    gap: 12,
  },
  insightIconWrapper: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: "#fff",
    justifyContent: "center",
    alignItems: "center",
  },
  insightText: {
    flex: 1,
    fontSize: 14,
    color: "#5E5E62",
    fontWeight: "600",
    lineHeight: 20,
  },
});
