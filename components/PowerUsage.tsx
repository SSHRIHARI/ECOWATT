import { useNavigation } from "@react-navigation/native";
import axios from "axios";
import { LinearGradient } from "expo-linear-gradient";
import React, { useContext, useEffect, useState } from "react";
import {
  ActivityIndicator,
  Alert,
  Dimensions,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from "react-native";
import { LineChart } from "react-native-chart-kit";
import { UserContext } from "../context/UserContext";
import { API_BASE_URL } from "./apiConfig";
import { EnergyData, getEnergyData } from "./BlynkService";

interface Appliance {
  _id: string;
  name: string;
  brand: string;
  deviceID: string;
  userId: string;
  powerConsumption: number;
}

const screenWidth = Dimensions.get("window").width;

const PowerUsage: React.FC = () => {
  const navigation = useNavigation();
  const { user } = useContext(UserContext);
  const [data, setData] = useState<EnergyData | null>(null);
  const [voltageHistory, setVoltageHistory] = useState<number[]>([]);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [notifiedBulbs, setNotifiedBulbs] = useState<Set<string>>(new Set());
  const [appliance, setAppliance] = useState("");
  const [recommendation, setRecommendation] = useState("");
  const [fetchingAI, setFetchingAI] = useState(false);
  const [inputFocused, setInputFocused] = useState(false);

  const fetchData = async () => {
    const result = await getEnergyData();
    if (result) {
      setData(result);
      setVoltageHistory(prev => [...prev.slice(-9), result.voltage]);
    }
  };

  const fetchAppliances = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/appliances/${user?._id}`);
      setAppliances(response.data);
    } catch {
      setAppliances([]);
    }
  };

  const fetchAIRecommendation = async () => {
    if (!appliance || !data?.voltage) return;
    try {
      setFetchingAI(true);
      setRecommendation("");
      const response = await axios.post(`${API_BASE_URL}/api/recommend`, {
        appliance,
        voltage: data.voltage,
      });
      setRecommendation(response.data.recommendation);
    } catch {
      setRecommendation("Unable to fetch recommendation at the moment.");
    } finally {
      setFetchingAI(false);
    }
  };

  useEffect(() => {
    fetchData();
    const interval = setInterval(fetchData, 5000);
    return () => clearInterval(interval);
  }, []);

  useEffect(() => {
    if (user) {
      fetchAppliances();
    }
  }, [user]);

  useEffect(() => {
    if (data && data.voltage > 133) {
      const bulb = appliances.find(app => app.name.toLowerCase().includes("bulb"));
      if (bulb && !notifiedBulbs.has(bulb._id)) {
        Alert.alert("Bulb Alert", `Appliance "${bulb.name}" is using too much power (>133) — it needs repair! Current voltage: ${data.voltage.toFixed(2)}V`);
        setNotifiedBulbs(prev => new Set(prev).add(bulb._id));
      }
    }
  }, [data, appliances, notifiedBulbs]);

  const isVoltageSafe = data?.voltage && data.voltage >= 210 && data.voltage <= 240;

  const METRICS = [
    { title: 'Current', value: `${data?.current?.toFixed(2) ?? '0.00'} A`, icon: '⚡', accent: '#FEF3C7', color: '#B45309' },
    { title: 'Power', value: `${data?.power?.toFixed(2) ?? '0.00'} W`, icon: '🔋', accent: '#DBEAFE', color: '#1E40AF' },
    { title: 'Energy', value: `${data?.energy?.toFixed(3) ?? '0.000'} kWh`, icon: '📊', accent: '#D1FAE5', color: '#065F46' },
    { title: 'Cost', value: `₹ ${data?.cost?.toFixed(2) ?? '0.00'}`, icon: '💰', accent: '#FCE7F3', color: '#9D174D' },
  ];

  return (
    <LinearGradient colors={["#0A0F1E", "#0F2027", "#1A3344"]} style={styles.container}>
      <ScrollView showsVerticalScrollIndicator={false} contentContainerStyle={{ paddingBottom: 60 }}>
        {/* Header */}
        <View style={styles.header}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <View>
            <Text style={styles.headerTitle}>Live Monitor</Text>
            <Text style={styles.headerSubtitle}>Real-time Smart Plug Data</Text>
          </View>
        </View>

        {/* Hero Voltage Card */}
        <View style={styles.heroCard}>
          <Text style={styles.heroLabel}>CURRENT VOLTAGE</Text>
          <Text style={styles.heroValue}>
            {data ? data.voltage.toFixed(2) : "0.00"}
            <Text style={styles.heroUnit}> V</Text>
          </Text>
          <View style={[
            styles.statusBadge,
            { backgroundColor: isVoltageSafe ? 'rgba(16,185,129,0.1)' : 'rgba(245,158,11,0.1)' }
          ]}>
            <View style={[
              styles.statusDot,
              { backgroundColor: isVoltageSafe ? '#10B981' : '#F59E0B' }
            ]} />
            <Text style={{ color: isVoltageSafe ? '#10B981' : '#F59E0B', fontWeight: '800', fontSize: 13, letterSpacing: 0.5 }}>
              {isVoltageSafe ? 'STABLE VOLTAGE' : 'VOLTAGE FLUCTUATION'}
            </Text>
          </View>
        </View>

        {/* Metric Grid */}
        <View style={styles.grid}>
          {METRICS.map((m) => (
            <View key={m.title} style={styles.metricCard}>
              <View style={[styles.metricIcon, { backgroundColor: m.accent }]}>
                <Text style={{ fontSize: 20 }}>{m.icon}</Text>
              </View>
              <View>
                <Text style={styles.metricTitle}>{m.title}</Text>
                <Text style={styles.metricValue}>{m.value}</Text>
              </View>
            </View>
          ))}
        </View>

        {/* Chart Section */}
        <View style={styles.chartCard}>
          <View style={styles.chartHeader}>
            <Text style={styles.chartTitle}>📈  Voltage Trend</Text>
            <View style={styles.liveBadge}>
              <View style={styles.liveDot} />
              <Text style={styles.liveText}>LIVE</Text>
            </View>
          </View>
          <LineChart
            data={{
              labels: ['', '', '', '', '', 'Now'],
              datasets: [{ data: voltageHistory.length ? voltageHistory : [0] }]
            }}
            width={screenWidth - 60}
            height={200}
            yAxisSuffix="V"
            chartConfig={{
              backgroundGradientFrom: "#1E293B",
              backgroundGradientTo: "#1E293B",
              decimalPlaces: 1,
              color: (opacity = 1) => `rgba(16, 185, 129, ${opacity})`,
              labelColor: () => "#94A3B8",
              propsForDots: { r: "5", strokeWidth: "2", stroke: "#10B981" },
              propsForBackgroundLines: { stroke: 'rgba(255,255,255,0.05)' },
            }}
            bezier
            style={{ borderRadius: 16, marginTop: 12 }}
          />
        </View>

        {/* AI Recommendation Section */}
        <View style={styles.aiCard}>
          <View style={styles.aiHeader}>
            <View style={styles.aiIconWrap}>
              <Text style={{ fontSize: 22 }}>🧠</Text>
            </View>
            <View>
              <Text style={styles.aiTitle}>AI Optimization</Text>
              <Text style={styles.aiSubtitle}>Smart Energy Saving Tips</Text>
            </View>
          </View>

          <View style={styles.inputGroup}>
            <Text style={styles.inputLabel}>SELECT APPLIANCE</Text>
            <TextInput
              style={[styles.input, inputFocused && styles.inputFocused]}
              placeholder="e.g., Living Room AC"
              placeholderTextColor="#64748B"
              value={appliance}
              onChangeText={setAppliance}
              onFocus={() => setInputFocused(true)}
              onBlur={() => setInputFocused(false)}
            />
          </View>

          <TouchableOpacity
            style={[styles.aiButton, (!appliance || fetchingAI) && { opacity: 0.6 }]}
            onPress={fetchAIRecommendation}
            disabled={!appliance || fetchingAI}
          >
            <LinearGradient colors={["#10B981", "#059669"]} style={styles.aiButtonGradient}>
              {fetchingAI ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.aiButtonText}>Execute AI Analysis ✨</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          {recommendation ? (
            <View style={styles.recommendationCard}>
              <View style={styles.recHeader}>
                <View style={styles.recIconWrap}>
                  <Text style={{ fontSize: 16 }}>💡</Text>
                </View>
                <Text style={styles.recTitle}>AI Recommendation</Text>
              </View>
              <Text style={styles.recText}>{recommendation}</Text>
            </View>
          ) : null}
        </View>
      </ScrollView>
    </LinearGradient>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, paddingTop: 50, paddingHorizontal: 20 },

  header: { flexDirection: 'row', alignItems: 'center', marginBottom: 24, gap: 16 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 13, color: '#94A3B8', fontWeight: '600' },

  heroCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: 30,
    borderRadius: 30,
    marginBottom: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  heroLabel: { color: '#94A3B8', fontSize: 11, fontWeight: '800', letterSpacing: 2 },
  heroValue: { fontSize: 60, fontWeight: '900', color: '#FFFFFF', marginVertical: 12 },
  heroUnit: { fontSize: 30, fontWeight: '600', color: '#64748B' },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 16,
    paddingVertical: 10,
    borderRadius: 20,
    gap: 8,
  },
  statusDot: { width: 8, height: 8, borderRadius: 4 },

  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    gap: 12,
    marginBottom: 20,
  },
  metricCard: {
    width: '47.8%',
    backgroundColor: 'rgba(255,255,255,0.04)',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
    flexDirection: 'column',
  },
  metricIcon: {
    width: 44,
    height: 44,
    borderRadius: 14,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 16,
  },
  metricTitle: { color: '#94A3B8', fontSize: 12, fontWeight: '700' },
  metricValue: { color: '#FFFFFF', fontSize: 20, fontWeight: '900', marginTop: 4 },

  chartCard: {
    backgroundColor: '#1E293B',
    padding: 20,
    borderRadius: 28,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.05)',
  },
  chartHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 },
  chartTitle: { color: '#FFFFFF', fontWeight: '900', fontSize: 16 },
  liveBadge: { flexDirection: 'row', alignItems: 'center', backgroundColor: 'rgba(239, 68, 68, 0.1)', paddingHorizontal: 8, paddingVertical: 4, borderRadius: 10, gap: 5 },
  liveDot: { width: 6, height: 6, borderRadius: 3, backgroundColor: '#EF4444' },
  liveText: { color: '#EF4444', fontSize: 10, fontWeight: '900' },

  aiCard: {
    backgroundColor: 'rgba(255,255,255,0.03)',
    padding: 24,
    borderRadius: 28,
    marginTop: 20,
    borderWidth: 1,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  aiHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 20, gap: 14 },
  aiIconWrap: { width: 50, height: 50, borderRadius: 16, backgroundColor: 'rgba(16, 185, 129, 0.1)', justifyContent: 'center', alignItems: 'center' },
  aiTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '900' },
  aiSubtitle: { color: '#94A3B8', fontSize: 12, fontWeight: '600' },
  inputGroup: { marginBottom: 20 },
  inputLabel: { color: '#64748B', fontSize: 10, fontWeight: '800', marginBottom: 10, letterSpacing: 1.5 },
  input: {
    backgroundColor: '#0F172A',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    color: '#FFFFFF',
    fontSize: 15,
    borderWidth: 1.5,
    borderColor: 'rgba(255,255,255,0.06)',
  },
  inputFocused: { borderColor: '#10B981', backgroundColor: '#1E293B' },
  aiButton: { borderRadius: 16, overflow: 'hidden' },
  aiButtonGradient: { paddingVertical: 17, alignItems: 'center' },
  aiButtonText: { color: '#FFFFFF', fontWeight: '900', fontSize: 15 },
  recommendationCard: {
    marginTop: 24,
    backgroundColor: 'rgba(16, 185, 129, 0.04)',
    padding: 20,
    borderRadius: 22,
    borderLeftWidth: 4,
    borderLeftColor: '#10B981',
  },
  recHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10, gap: 10 },
  recIconWrap: { width: 30, height: 30, borderRadius: 15, backgroundColor: 'rgba(16, 185, 129, 0.1)', justifyContent: 'center', alignItems: 'center' },
  recTitle: { color: '#10B981', fontWeight: '900', fontSize: 14 },
  recText: { color: '#CBD5E1', fontSize: 14, lineHeight: 22 },
  backBtn: { paddingVertical: 8, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.1)', borderRadius: 15 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default PowerUsage;