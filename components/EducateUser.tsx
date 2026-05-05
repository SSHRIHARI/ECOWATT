import { useNavigation } from '@react-navigation/native';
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
import { UserContext } from '../context/UserContext';
import { API_BASE_URL } from './apiConfig';

interface ImpactData {
  energySaved?: number;
  coalSaved?: number;
  co2Reduced?: number;
  message?: string;
}

const EducateUser = () => {
  const navigation = useNavigation();
  const { user } = useContext(UserContext);
  const [data, setData] = useState<ImpactData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/environmental-impact/${user?._id}`);
        setData(response.data);
      } catch {
        setData({ message: 'Unable to load environmental data.' });
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) fetchData();
  }, [user]);

  const treesSaved = data?.energySaved ? Math.floor(data.energySaved / 40) : 0;

  return (
    <SafeAreaView style={styles.root}>
      <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Eco Impact</Text>
        <Text style={styles.headerSubtitle}>Your contribution to a greener planet</Text>
      </LinearGradient>

      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={styles.loaderText}>Calculating your impact...</Text>
          </View>
        ) : (
          <>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <View style={[styles.statIconWrap, { backgroundColor: '#ECFDF5' }]}>
                  <Text style={styles.statIcon}>⚡</Text>
                </View>
                <Text style={styles.statValue}>{data?.energySaved?.toFixed(1) ?? '0.0'}kWh</Text>
                <Text style={styles.statLabel}>Power Saved</Text>
              </View>

              <View style={styles.statCard}>
                <View style={[styles.statIconWrap, { backgroundColor: '#F0FDFA' }]}>
                  <Text style={styles.statIcon}>🌱</Text>
                </View>
                <Text style={styles.statValue}>{data?.co2Reduced?.toFixed(1) ?? '0.0'}kg</Text>
                <Text style={styles.statLabel}>CO2 Offset</Text>
              </View>
            </View>

            <LinearGradient
              colors={['#10B981', '#059669']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 1 }}
              style={styles.heroImpact}
            >
              <View style={{ flex: 1 }}>
                <Text style={styles.heroTitle}>Environmental Hero</Text>
                <Text style={styles.heroSub}>
                  {treesSaved > 0
                    ? `You've saved the equivalent of ${treesSaved} fully grown trees this month!`
                    : "Start saving energy to see your environmental impact grow!"}
                </Text>
              </View>
              <Text style={styles.heroEmoji}>🌳</Text>
            </LinearGradient>

            <Text style={styles.sectionTitle}>Smart Energy Tips</Text>

            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Text style={styles.tipIcon}>💡</Text>
                <Text style={styles.tipTitle}>Optimize Idle Power</Text>
              </View>
              <Text style={styles.tipDesc}>Unplug devices that aren't in use. Idle electricity can account for up to 10% of your bill.</Text>
            </View>

            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Text style={styles.tipIcon}>🧊</Text>
                <Text style={styles.tipTitle}>Cooling Efficiency</Text>
              </View>
              <Text style={styles.tipDesc}>Set your AC to 24°C. Every degree lower increases power consumption by nearly 6%.</Text>
            </View>

            <View style={styles.tipCard}>
              <View style={styles.tipHeader}>
                <Text style={styles.tipIcon}>🧼</Text>
                <Text style={styles.tipTitle}>Wash at Low Temp</Text>
              </View>
              <Text style={styles.tipDesc}>Washing clothes at 30°C instead of 40°C can save considerable energy over time.</Text>
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#FAFBFB' },
  header: {
    paddingTop: 50,
    paddingBottom: 35,
    paddingHorizontal: 24,
    borderBottomLeftRadius: 32,
    borderBottomRightRadius: 32,
  },
  headerTop: { marginBottom: 14 },
  headerTitle: { fontSize: 28, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.5 },
  headerSubtitle: { fontSize: 13, color: '#D1FAE5', marginTop: 6, fontWeight: '600' },

  container: { padding: 22, paddingBottom: 40 },
  loaderWrap: { marginTop: 100, alignItems: 'center' },
  loaderText: { marginTop: 16, color: '#94A3B8', fontSize: 14, fontWeight: '600' },

  statsGrid: { flexDirection: 'row', justifyContent: 'space-between', marginBottom: 24 },
  statCard: {
    backgroundColor: '#FFFFFF',
    width: '48%',
    padding: 20,
    borderRadius: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 15, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 4 }
    })
  },
  statIconWrap: { width: 44, height: 44, borderRadius: 14, justifyContent: 'center', alignItems: 'center', marginBottom: 12 },
  statIcon: { fontSize: 20 },
  statValue: { fontSize: 18, fontWeight: '900', color: '#1E293B' },
  statLabel: { fontSize: 11, color: '#94A3B8', fontWeight: '800', marginTop: 4, letterSpacing: 0.5, textTransform: 'uppercase' },

  heroImpact: {
    padding: 24,
    borderRadius: 28,
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 32,
    ...Platform.select({
      ios: { shadowColor: '#10B981', shadowOpacity: 0.3, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 8 }
    })
  },
  heroTitle: { color: '#FFFFFF', fontSize: 20, fontWeight: '900' },
  heroSub: { color: 'rgba(255,255,255,0.9)', fontSize: 13, marginTop: 6, lineHeight: 18, fontWeight: '600' },
  heroEmoji: { fontSize: 44, marginLeft: 16 },

  sectionTitle: { fontSize: 18, fontWeight: '900', color: '#1E293B', marginBottom: 18, marginLeft: 4 },

  tipCard: {
    backgroundColor: '#FFFFFF',
    padding: 20,
    borderRadius: 24,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.04, shadowRadius: 12, shadowOffset: { width: 0, height: 6 } },
      android: { elevation: 3 }
    })
  },
  tipHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 10 },
  tipIcon: { fontSize: 22, marginRight: 12 },
  tipTitle: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  tipDesc: { fontSize: 13, color: '#64748B', lineHeight: 20, fontWeight: '500' },

  backBtn: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 15 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default EducateUser;
