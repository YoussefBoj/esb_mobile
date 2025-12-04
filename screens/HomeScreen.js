import React, { useState, useEffect } from "react";
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ActivityIndicator,
  ScrollView,
  Animated,
} from "react-native";
import { LinearGradient } from "expo-linear-gradient";
import { Ionicons } from "@expo/vector-icons";
import { scanAndConnect, disconnect } from "../services/BleService";
import { saveMeasurement } from "../services/StorageService";

export default function HomeScreen({ navigation, route }) {
  const { user } = route.params;
  const [temperature, setTemperature] = useState(null);
  const [bpm, setBpm] = useState(null);
  const [isConnecting, setIsConnecting] = useState(false);
  const [isConnected, setIsConnected] = useState(false);
  const [pulseAnim] = useState(new Animated.Value(1));

  useEffect(() => {
    // Pulse animation for heart icon when connected
    if (isConnected && bpm) {
      Animated.loop(
        Animated.sequence([
          Animated.timing(pulseAnim, {
            toValue: 1.15,
            duration: 600,
            useNativeDriver: true,
          }),
          Animated.timing(pulseAnim, {
            toValue: 1,
            duration: 600,
            useNativeDriver: true,
          }),
        ])
      ).start();
    }
  }, [isConnected, bpm]);

  // Calculate physical status based on temperature and BPM
  const getPhysicalStatus = () => {
    if (!temperature || !bpm)
      return {
        status: "En attente",
        color: "#B8A4E8",
        icon: "hourglass-outline",
        gradient: ["#E8DCFF", "#D4C5F9"],
        bgColor: "#F8F5FF",
      };

    const isHighBpm = bpm > 85;
    const isHighTemp = temperature > 37.2;
    const isLowBpm = bpm < 60;

    if (isHighBpm || isHighTemp) {
      return {
        status: "Stressé",
        color: "#FF6B88",
        icon: "alert-circle",
        gradient: ["#FFB4C6", "#FF8FA3"],
        bgColor: "#FFF5F7",
      };
    } else if (isLowBpm) {
      return {
        status: "Détendu",
        color: "#5EC2E8",
        icon: "happy-outline",
        gradient: ["#A8D8EA", "#7EC8E3"],
        bgColor: "#F0F8FF",
      };
    } else {
      return {
        status: "Normal",
        color: "#5DC983",
        icon: "checkmark-circle",
        gradient: ["#96E6B3", "#6DD690"],
        bgColor: "#F0FFF4",
      };
    }
  };

  const physicalStatus = getPhysicalStatus();

  const handleMeasure = () => {
    setIsConnecting(true);
    scanAndConnect(
      (data) => {
        setIsConnected(true);
        if (data.type === "temperature") {
          setTemperature(data.value);
        } else if (data.type === "bpm") {
          setBpm(data.value);
        }

        if (temperature && bpm) {
          saveMeasurement(user.id, temperature, bpm);
        }
      },
      (error) => {
        console.error("BLE Error:", error);
        alert("Erreur de connexion: " + error.message);
        setIsConnecting(false);
      }
    );
  };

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
        <View style={styles.headerTop}>
          <View>
            <Text style={styles.greeting}>Bonjour,</Text>
            <Text style={styles.userName}>{user.name}</Text>
          </View>
          <TouchableOpacity
            style={styles.profileButton}
            onPress={() => navigation.replace("Login")}
          >
            <LinearGradient
              colors={["rgba(255,255,255,0.4)", "rgba(255,255,255,0.2)"]}
              style={styles.profileButtonGradient}
            >
              <Ionicons name="person-circle-outline" size={32} color="#fff" />
            </LinearGradient>
          </TouchableOpacity>
        </View>

        <View style={styles.statsRow}>
          <View style={styles.miniStat}>
            <Ionicons
              name="thermometer-outline"
              size={18}
              color="rgba(255,255,255,0.9)"
            />
            <Text style={styles.miniStatValue}>
              {temperature ? `${temperature.toFixed(1)}°C` : "--"}
            </Text>
          </View>
          <View style={styles.miniStat}>
            <Ionicons name="heart" size={18} color="rgba(255,255,255,0.9)" />
            <Text style={styles.miniStatValue}>
              {bpm ? `${bpm} bpm` : "--"}
            </Text>
          </View>
          <View
            style={[
              styles.statusBadge,
              isConnected && styles.statusBadgeActive,
            ]}
          >
            <View
              style={[styles.statusDot, isConnected && styles.statusDotActive]}
            />
            <Text style={styles.statusText}>
              {isConnected ? "Connecté" : "Prêt"}
            </Text>
          </View>
        </View>
      </LinearGradient>

      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        showsVerticalScrollIndicator={false}
      >
        {/* Temperature Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View style={styles.cardTop}>
              <LinearGradient
                colors={["#FFD6E8", "#FFB4CE"]}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
              >
                <Ionicons name="thermometer-outline" size={26} color="#fff" />
              </LinearGradient>
              <View style={styles.cardHeader}>
                <Text style={styles.cardLabel}>Température corporelle</Text>
                <View style={styles.cardValueRow}>
                  <Text style={styles.cardValue}>
                    {temperature ? temperature.toFixed(1) : "--"}
                  </Text>
                  <Text style={styles.cardUnit}>°C</Text>
                </View>
              </View>
            </View>

            <View style={styles.metricDetails}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Status</Text>
                <View style={styles.metricBadge}>
                  <View
                    style={[styles.metricDot, { backgroundColor: "#5DC983" }]}
                  />
                  <Text style={styles.metricValue}>Normal</Text>
                </View>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Dernière mesure</Text>
                <Text style={styles.metricValue}>Il y a 2 min</Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <LinearGradient
                  colors={["#FFB4CE", "#FF8FB8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.progressBar,
                    {
                      width: temperature
                        ? `${Math.min(((temperature - 35) / 5) * 100, 100)}%`
                        : "0%",
                    },
                  ]}
                />
              </View>
              <View style={styles.progressLabels}>
                <Text style={styles.progressLabel}>35°C</Text>
                <Text style={styles.progressLabel}>40°C</Text>
              </View>
            </View>
          </View>
        </View>

        {/* BPM Card */}
        <View style={styles.card}>
          <View style={styles.cardContent}>
            <View style={styles.cardTop}>
              <Animated.View style={{ transform: [{ scale: pulseAnim }] }}>
                <LinearGradient
                  colors={["#E8DCFF", "#D4C5F9"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 1 }}
                  style={styles.iconContainer}
                >
                  <Ionicons name="heart" size={26} color="#fff" />
                </LinearGradient>
              </Animated.View>
              <View style={styles.cardHeader}>
                <Text style={styles.cardLabel}>Rythme cardiaque</Text>
                <View style={styles.cardValueRow}>
                  <Text style={styles.cardValue}>{bpm || "--"}</Text>
                  <Text style={styles.cardUnit}>bpm</Text>
                </View>
              </View>
            </View>

            <View style={styles.metricDetails}>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Status</Text>
                <View style={styles.metricBadge}>
                  <View
                    style={[
                      styles.metricDot,
                      {
                        backgroundColor:
                          bpm > 85
                            ? "#FF8FA3"
                            : bpm < 60
                            ? "#7EC8E3"
                            : "#5DC983",
                      },
                    ]}
                  />
                  <Text style={styles.metricValue}>
                    {bpm
                      ? bpm > 85
                        ? "Élevé"
                        : bpm < 60
                        ? "Bas"
                        : "Normal"
                      : "--"}
                  </Text>
                </View>
              </View>
              <View style={styles.metricItem}>
                <Text style={styles.metricLabel}>Variabilité</Text>
                <Text style={styles.metricValue}>Bonne</Text>
              </View>
            </View>

            <View style={styles.progressContainer}>
              <View style={styles.progressTrack}>
                <LinearGradient
                  colors={["#D4C5F9", "#B8A4E8"]}
                  start={{ x: 0, y: 0 }}
                  end={{ x: 1, y: 0 }}
                  style={[
                    styles.progressBar,
                    {
                      width: bpm
                        ? `${Math.min((bpm / 120) * 100, 100)}%`
                        : "0%",
                    },
                  ]}
                />
              </View>
              <View style={styles.progressLabels}>
                <Text style={styles.progressLabel}>40</Text>
                <Text style={styles.progressLabel}>120</Text>
              </View>
            </View>
          </View>
        </View>

        {/* Physical Status Card */}
        <View style={[styles.card, styles.statusCard]}>
          <View style={styles.cardContent}>
            <View style={styles.cardTop}>
              <LinearGradient
                colors={physicalStatus.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.iconContainer}
              >
                <Ionicons name={physicalStatus.icon} size={26} color="#fff" />
              </LinearGradient>
              <View style={styles.cardHeader}>
                <Text style={styles.cardLabel}>Statut physique</Text>
                <Text
                  style={[styles.statusValue, { color: physicalStatus.color }]}
                >
                  {physicalStatus.status}
                </Text>
              </View>
            </View>

            <View
              style={[
                styles.statusInfoBox,
                { backgroundColor: physicalStatus.bgColor },
              ]}
            >
              <Text style={styles.statusInfoText}>
                {physicalStatus.status === "Stressé" &&
                  "⚠️ Paramètres vitaux élevés - Prenez une pause"}
                {physicalStatus.status === "Normal" &&
                  "✨ Excellente santé - Continuez ainsi !"}
                {physicalStatus.status === "Détendu" &&
                  "😌 État de relaxation complet"}
                {physicalStatus.status === "En attente" &&
                  "📊 Lancez une mesure pour commencer l'analyse"}
              </Text>
            </View>
          </View>
        </View>

        {/* Action Buttons */}
        <TouchableOpacity
          activeOpacity={0.85}
          onPress={handleMeasure}
          disabled={isConnecting}
        >
          <LinearGradient
            colors={["#E8B4F8", "#F5A4D8", "#FFB8C6"]}
            start={{ x: 0, y: 0 }}
            end={{ x: 1, y: 0 }}
            style={styles.primaryButton}
          >
            {isConnecting ? (
              <>
                <ActivityIndicator size="small" color="#fff" />
                <Text style={styles.primaryButtonText}>Mesure en cours...</Text>
              </>
            ) : (
              <>
                <View style={styles.buttonIcon}>
                  <Ionicons name="play" size={20} color="#fff" />
                </View>
                <Text style={styles.primaryButtonText}>
                  Démarrer une nouvelle mesure
                </Text>
              </>
            )}
          </LinearGradient>
        </TouchableOpacity>

        <TouchableOpacity
          activeOpacity={0.85}
          onPress={() => navigation.navigate("Report", { user })}
          style={styles.secondaryButton}
        >
          <Ionicons name="bar-chart-outline" size={20} color="#B8A4E8" />
          <Text style={styles.secondaryButtonText}>Bilan hebdomadaire</Text>
          <Ionicons name="chevron-forward" size={18} color="#B8A4E8" />
        </TouchableOpacity>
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
  headerTop: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: 20,
  },
  greeting: {
    fontSize: 15,
    color: "rgba(255,255,255,0.85)",
    fontWeight: "500",
    letterSpacing: 0.3,
  },
  userName: {
    fontSize: 30,
    fontWeight: "800",
    color: "#fff",
    marginTop: 4,
    letterSpacing: -0.5,
  },
  profileButton: {
    overflow: "hidden",
    borderRadius: 26,
  },
  profileButtonGradient: {
    width: 52,
    height: 52,
    borderRadius: 26,
    justifyContent: "center",
    alignItems: "center",
  },
  statsRow: {
    flexDirection: "row",
    alignItems: "center",
    gap: 12,
  },
  miniStat: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    gap: 6,
  },
  miniStatValue: {
    color: "#fff",
    fontSize: 13,
    fontWeight: "700",
  },
  statusBadge: {
    flexDirection: "row",
    alignItems: "center",
    backgroundColor: "rgba(255,255,255,0.2)",
    paddingVertical: 8,
    paddingHorizontal: 14,
    borderRadius: 20,
    marginLeft: "auto",
    gap: 6,
  },
  statusBadgeActive: {
    backgroundColor: "rgba(78,222,128,0.25)",
  },
  statusDot: {
    width: 7,
    height: 7,
    borderRadius: 4,
    backgroundColor: "rgba(255,255,255,0.6)",
  },
  statusDotActive: {
    backgroundColor: "#4ade80",
  },
  statusText: {
    color: "#fff",
    fontSize: 12,
    fontWeight: "700",
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    padding: 20,
    paddingTop: 28,
    paddingBottom: 40,
  },
  card: {
    backgroundColor: "#fff",
    borderRadius: 28,
    marginBottom: 18,
    shadowColor: "#E8B4F8",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.12,
    shadowRadius: 20,
    elevation: 8,
  },
  cardContent: {
    padding: 22,
  },
  cardTop: {
    flexDirection: "row",
    alignItems: "center",
    marginBottom: 18,
  },
  iconContainer: {
    width: 56,
    height: 56,
    borderRadius: 18,
    justifyContent: "center",
    alignItems: "center",
    marginRight: 16,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.1,
    shadowRadius: 8,
    elevation: 3,
  },
  cardHeader: {
    flex: 1,
  },
  cardLabel: {
    fontSize: 13,
    color: "#8E8E93",
    marginBottom: 6,
    fontWeight: "600",
    letterSpacing: 0.2,
  },
  cardValueRow: {
    flexDirection: "row",
    alignItems: "baseline",
  },
  cardValue: {
    fontSize: 36,
    fontWeight: "800",
    color: "#1C1C1E",
    letterSpacing: -1,
  },
  cardUnit: {
    fontSize: 18,
    fontWeight: "600",
    color: "#8E8E93",
    marginLeft: 4,
  },
  metricDetails: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginBottom: 18,
  },
  metricItem: {
    flex: 1,
  },
  metricLabel: {
    fontSize: 11,
    color: "#A0A0A5",
    marginBottom: 6,
    fontWeight: "600",
    textTransform: "uppercase",
    letterSpacing: 0.5,
  },
  metricBadge: {
    flexDirection: "row",
    alignItems: "center",
    gap: 6,
  },
  metricDot: {
    width: 8,
    height: 8,
    borderRadius: 4,
  },
  metricValue: {
    fontSize: 14,
    color: "#1C1C1E",
    fontWeight: "700",
  },
  progressContainer: {
    marginTop: 4,
  },
  progressTrack: {
    height: 8,
    backgroundColor: "#F2F2F7",
    borderRadius: 4,
    overflow: "hidden",
  },
  progressBar: {
    height: "100%",
    borderRadius: 4,
  },
  progressLabels: {
    flexDirection: "row",
    justifyContent: "space-between",
    marginTop: 8,
  },
  progressLabel: {
    fontSize: 11,
    color: "#A0A0A5",
    fontWeight: "600",
  },
  statusCard: {
    borderWidth: 2,
    borderColor: "#F8F5FF",
  },
  statusValue: {
    fontSize: 28,
    fontWeight: "800",
    letterSpacing: -0.5,
  },
  statusInfoBox: {
    padding: 16,
    borderRadius: 18,
    marginTop: 12,
  },
  statusInfoText: {
    fontSize: 14,
    color: "#5E5E62",
    textAlign: "center",
    fontWeight: "600",
    lineHeight: 20,
    letterSpacing: 0.2,
  },
  primaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    borderRadius: 30,
    marginBottom: 14,
    marginTop: 10,
    gap: 12,
    shadowColor: "#E8B4F8",
    shadowOffset: { width: 0, height: 10 },
    shadowOpacity: 0.35,
    shadowRadius: 20,
    elevation: 10,
  },
  buttonIcon: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: "rgba(255,255,255,0.25)",
    justifyContent: "center",
    alignItems: "center",
  },
  primaryButtonText: {
    color: "#fff",
    fontSize: 16,
    fontWeight: "800",
    letterSpacing: 0.3,
  },
  secondaryButton: {
    flexDirection: "row",
    alignItems: "center",
    justifyContent: "center",
    paddingVertical: 20,
    borderRadius: 30,
    backgroundColor: "#fff",
    gap: 10,
    shadowColor: "#E8B4F8",
    shadowOffset: { width: 0, height: 6 },
    shadowOpacity: 0.1,
    shadowRadius: 16,
    elevation: 4,
  },
  secondaryButtonText: {
    color: "#B8A4E8",
    fontSize: 15,
    fontWeight: "800",
    letterSpacing: 0.2,
  },
});
