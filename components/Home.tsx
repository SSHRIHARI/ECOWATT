import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { RootStackParamList } from '../App';
import { UserContext } from '../context/UserContext';
import { API_BASE_URL } from './apiConfig';

type HomeScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Home'>;

interface DashboardData {
  efficiencyScore?: number;
  todayUsage?: number;
  monthlySavings?: number;
}

const ACTION_CARDS = [
  { label: 'Appliances', subtitle: 'Track smart devices', icon: '🔌', route: 'Appliance', accent: '#D1FAE5' },
  { label: 'Eco Learn', subtitle: 'Environmental impact', icon: '🌍', route: 'EducateUser', accent: '#DCFCE7' },
  { label: 'Rewards', subtitle: 'Green achievements', icon: '🏆', route: 'Rewards', accent: '#FEF9C3' },
  { label: 'AI Chat', subtitle: 'Smart energy guidance', icon: '🤖', route: 'ChatBot', accent: '#E0F2FE' },
] as const;

const Home = () => {
  const navigation = useNavigation<HomeScreenNavigationProp>();
  const { user, setUser } = useContext(UserContext);
  const [dashboardData, setDashboardData] = useState<DashboardData>({});
  const [loading, setLoading] = useState(true);

  const handleLogout = () => setUser(null);

  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/dashboard/${user?._id}`);
        setDashboardData(response.data);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) fetchDashboardData();
  }, [user]);

  if (!user) {
    return (
      <LinearGradient colors={['#064E3B', '#042F2E', '#020617']} style={styles.centered}>
        <View style={styles.splashContent}>
          <View style={styles.splashIconWrap}>
            <Text style={styles.loginIcon}>⚡</Text>
          </View>
          <Text style={styles.loginTitle}>EcoWatt Intelligence</Text>
          <Text style={styles.loginSubtitle}>Your Premium AI-Driven Energy Monitoring & Sustainability Partner</Text>
          <TouchableOpacity
            style={styles.loginButton}
            onPress={() => navigation.navigate('Login')}
            activeOpacity={0.9}
          >
            <LinearGradient colors={['#10B981', '#059669']} style={styles.loginBtnGradient}>
              <Text style={styles.loginButtonText}>Get Started</Text>
            </LinearGradient>
          </TouchableOpacity>
          <TouchableOpacity onPress={() => navigation.navigate('Signup')} activeOpacity={0.7}>
            <Text style={styles.loginSecondaryText}>Create a free account →</Text>
          </TouchableOpacity>
        </View>
      </LinearGradient>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* HERO */}
        <LinearGradient colors={['#064E3B', '#065F46', '#059669']} style={styles.hero}>
          <View style={styles.heroHeader}>
            <View style={styles.heroBadge}>
              <Text style={styles.heroBadgeText}>⚡ LIVE MONITORING</Text>
            </View>
            <TouchableOpacity onPress={handleLogout} style={styles.logoutIconBtn}>
              <Text style={{ fontSize: 18 }}>🚪</Text>
            </TouchableOpacity>
          </View>
          <Text style={styles.title}>EcoWatt Intelligence</Text>
          <Text style={styles.subtitle}>AI-Driven Energy Monitoring & Sustainability Insights</Text>
        </LinearGradient>

        {/* USER CARD (Glassmorphism) */}
        <View style={styles.userCard}>
          <View style={styles.avatarCircle}>
            <LinearGradient colors={['#D1FAE5', '#A7F3D0']} style={styles.avatarGradient}>
              <Text style={styles.avatarText}>{user.email?.[0]?.toUpperCase() ?? 'U'}</Text>
            </LinearGradient>
          </View>
          <View style={{ flex: 1, marginLeft: 16 }}>
            <Text style={styles.userLabel}>SIGNED IN AS</Text>
            <Text style={styles.userEmail} numberOfLines={1}>{user.email}</Text>
          </View>
          <View style={styles.statusChip}>
            <View style={styles.statusDot} />
            <Text style={styles.statusChipText}>Connected</Text>
          </View>
        </View>

        {/* STATS */}
        <Text style={styles.sectionLabel}>DASHBOARD OVERVIEW</Text>
        <View style={styles.statsRow}>
          {loading ? (
            <ActivityIndicator size="large" color="#059669" style={{ marginVertical: 30, flex: 1 }} />
          ) : (
            <>
              <StatCard
                value={dashboardData.efficiencyScore !== undefined ? `${dashboardData.efficiencyScore}%` : '--'}
                label="Efficiency"
                icon="📊"
                accent="#10B981"
                bg="#ECFDF5"
              />
              <StatCard
                value={dashboardData.todayUsage !== undefined ? `${dashboardData.todayUsage}` : '--'}
                unit="kWh"
                label="Daily"
                icon="⚡"
                accent="#F59E0B"
                bg="#FFFBEB"
              />
              <StatCard
                value={dashboardData.monthlySavings !== undefined ? `+${dashboardData.monthlySavings}%` : '--'}
                label="Savings"
                icon="🌱"
                accent="#3B82F6"
                bg="#EFF6FF"
              />
            </>
          )}
        </View>

        {/* ACTION GRID */}
        <Text style={styles.sectionLabel}>CORE FEATURES</Text>
        <View style={styles.grid}>
          {ACTION_CARDS.map((card) => (
            <ActionCard
              key={card.label}
              label={card.label}
              subtitle={card.subtitle}
              icon={card.icon}
              accent={card.accent}
              onPress={() => navigation.navigate(card.route as any)}
            />
          ))}
        </View>
      </ScrollView>
    </SafeAreaView>
  );
};

interface StatCardProps {
  value: string;
  unit?: string;
  label: string;
  icon: string;
  accent: string;
  bg: string;
}

const StatCard: React.FC<StatCardProps> = ({ value, unit, label, icon, accent, bg }) => (
  <View style={[styles.statCard]}>
    <View style={[styles.statIconWrap, { backgroundColor: bg }]}>
      <Text style={styles.statIcon}>{icon}</Text>
    </View>
    <Text style={styles.statNumber}>{value}</Text>
    {unit && <Text style={styles.statUnit}>{unit}</Text>}
    <Text style={styles.statLabel}>{label}</Text>
  </View>
);

interface ActionCardProps {
  label: string;
  subtitle: string;
  icon: string;
  accent: string;
  onPress: () => void;
}

const ActionCard: React.FC<ActionCardProps> = ({ label, subtitle, icon, accent, onPress }) => (
  <TouchableOpacity style={styles.card} activeOpacity={0.8} onPress={onPress}>
    <View style={[styles.cardIconWrap, { backgroundColor: accent }]}>
      <Text style={styles.cardIcon}>{icon}</Text>
    </View>
    <View style={{ marginTop: 8 }}>
      <Text style={styles.cardTitle}>{label}</Text>
      <Text style={styles.cardSubtitle} numberOfLines={1}>{subtitle}</Text>
    </View>
  </TouchableOpacity>
);

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFBFB' },
  container: { paddingBottom: 50 },

  /* Splash / not-logged-in */
  centered: { flex: 1, justifyContent: 'center', alignItems: 'center', padding: 32 },
  splashContent: { alignItems: 'center', width: '100%' },
  splashIconWrap: { width: 100, height: 100, borderRadius: 50, backgroundColor: 'rgba(255,255,255,0.1)', justifyContent: 'center', alignItems: 'center', marginBottom: 24, borderWidth: 1, borderColor: 'rgba(255,255,255,0.2)' },
  loginIcon: { fontSize: 50 },
  loginTitle: { fontSize: 34, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5, textAlign: 'center' },
  loginSubtitle: { fontSize: 16, color: '#A7F3D0', marginTop: 12, textAlign: 'center', lineHeight: 24, maxWidth: '85%' },
  loginButton: {
    borderRadius: 30,
    marginTop: 48,
    width: '80%',
    overflow: 'hidden',
    ...Platform.select({ ios: { shadowColor: '#000', shadowOpacity: 0.2, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } }, android: { elevation: 8 } })
  },
  loginBtnGradient: { paddingVertical: 18, alignItems: 'center' },
  loginButtonText: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  loginSecondaryText: { color: '#A7F3D0', fontSize: 15, marginTop: 24, fontWeight: '600' },

  /* Hero */
  hero: {
    paddingTop: 60,
    paddingBottom: 90,
    paddingHorizontal: 26,
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  heroHeader: { flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 },
  heroBadge: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 20,
  },
  logoutIconBtn: { width: 40, height: 40, borderRadius: 20, backgroundColor: 'rgba(255,255,255,0.15)', justifyContent: 'center', alignItems: 'center' },
  heroBadgeText: { color: '#FFFFFF', fontSize: 11, fontWeight: '700', letterSpacing: 1.2 },
  title: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.3 },
  subtitle: { fontSize: 14, color: '#D1FAE5', marginTop: 10, lineHeight: 22 },

  /* User Card */
  userCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 22,
    marginTop: -45,
    padding: 20,
    borderRadius: 24,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.03)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.08, shadowRadius: 25, shadowOffset: { width: 0, height: 12 } },
      android: { elevation: 10 }
    })
  },
  avatarCircle: {
    width: 52,
    height: 52,
    borderRadius: 26,
    overflow: 'hidden',
  },
  avatarGradient: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  avatarText: { fontSize: 22, fontWeight: '800', color: '#065F46' },
  userLabel: { fontSize: 10, letterSpacing: 1.5, color: '#94A3B8', fontWeight: '800' },
  userEmail: { fontSize: 15, fontWeight: '700', marginTop: 4, color: '#1E293B' },
  statusChip: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 12,
    gap: 6,
  },
  statusDot: { width: 7, height: 7, borderRadius: 3.5, backgroundColor: '#10B981' },
  statusChipText: { color: '#059669', fontSize: 11, fontWeight: '700' },

  /* Section Label */
  sectionLabel: {
    fontSize: 12,
    fontWeight: '800',
    letterSpacing: 1.8,
    color: '#94A3B8',
    paddingHorizontal: 26,
    marginTop: 36,
    marginBottom: 16,
  },

  /* Stats */
  statsRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    paddingHorizontal: 22,
    gap: 12,
  },
  statCard: {
    backgroundColor: '#FFFFFF',
    flex: 1,
    paddingVertical: 20,
    paddingHorizontal: 12,
    borderRadius: 20,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 15, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 4 }
    })
  },
  statIconWrap: { width: 42, height: 42, borderRadius: 12, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statIcon: { fontSize: 20 },
  statNumber: { fontSize: 18, fontWeight: '900', color: '#1E293B' },
  statUnit: { fontSize: 10, color: '#94A3B8', fontWeight: '700', marginTop: 2 },
  statLabel: { fontSize: 11, marginTop: 6, color: '#64748B', textAlign: 'center', fontWeight: '700' },

  /* Grid */
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    paddingHorizontal: 22,
    gap: 14,
  },
  card: {
    backgroundColor: '#FFFFFF',
    width: '47.5%',
    padding: 20,
    borderRadius: 24,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 6 }
    })
  },
  cardIconWrap: {
    width: 48,
    height: 48,
    borderRadius: 16,
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 10,
  },
  cardIcon: { fontSize: 24 },
  cardTitle: { fontSize: 15, fontWeight: '800', color: '#1E293B' },
  cardSubtitle: { fontSize: 11, color: '#94A3B8', marginTop: 4, fontWeight: '600' },
});

export default Home;