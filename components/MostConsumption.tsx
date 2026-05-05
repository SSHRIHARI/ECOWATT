import { useNavigation } from '@react-navigation/native';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useEffect, useState } from 'react';
import {
  ActivityIndicator,
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { UserContext } from '../context/UserContext';
import { API_BASE_URL } from './apiConfig';

interface Appliance {
  _id: string;
  name: string;
  brand: string;
  deviceID: string;
  userId: string;
  voltage?: number;
}

const MostConsumption = () => {
  const navigation = useNavigation();
  const { user } = useContext(UserContext);
  const [appliances, setAppliances] = useState<Appliance[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAppliances = async () => {
      try {
        const response = await axios.get(`${API_BASE_URL}/api/appliances/${user?._id}`);
        const sorted = response.data.sort((a: Appliance, b: Appliance) => (b.voltage || 0) - (a.voltage || 0));
        setAppliances(sorted);
      } catch {
        // silent
      } finally {
        setLoading(false);
      }
    };
    if (user?._id) fetchAppliances();
  }, [user]);

  const getRankColor = (index: number) => {
    if (index === 0) return '#F59E0B'; // Gold
    if (index === 1) return '#94A3B8'; // Silver
    if (index === 2) return '#B45309'; // Bronze
    return '#E2E8F0';
  };

  const renderItem = ({ item, index }: { item: Appliance; index: number }) => (
    <View style={styles.card}>
      <View style={[styles.rankBadge, { backgroundColor: getRankColor(index) }]}>
        <Text style={styles.rankText}>{index + 1}</Text>
      </View>
      <View style={styles.iconWrap}>
        <Text style={styles.icon}>{index === 0 ? '🔥' : '🔌'}</Text>
      </View>
      <View style={{ flex: 1, marginLeft: 16 }}>
        <Text style={styles.name}>{item.name}</Text>
        <Text style={styles.brand}>{item.brand}</Text>
      </View>
      <View style={styles.consumptionInfo}>
        <Text style={styles.voltageValue}>{item.voltage?.toFixed(1) ?? '0.0'}<Text style={{ fontSize: 10, color: '#64748B' }}> V</Text></Text>
        <Text style={styles.statusLabel}>{index === 0 ? 'HIGHEST' : 'ACTIVE'}</Text>
      </View>
    </View>
  );

  return (
    <SafeAreaView style={styles.root}>
      <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Consumption Rank</Text>
        <Text style={styles.headerSubtitle}>Appliances sorted by energy intensity</Text>
      </LinearGradient>

      <View style={styles.container}>
        {loading ? (
          <View style={styles.loaderWrap}>
            <ActivityIndicator size="large" color="#10B981" />
            <Text style={styles.loaderText}>Analyzing consumption patterns...</Text>
          </View>
        ) : appliances.length === 0 ? (
          <View style={styles.emptyState}>
            <Text style={styles.emptyIcon}>📉</Text>
            <Text style={styles.emptyTitle}>No Data Analyzed</Text>
            <Text style={styles.emptySub}>Connect more devices to see your consumption leaderboard.</Text>
          </View>
        ) : (
          <FlatList
            data={appliances}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 30 }}
            ListHeaderComponent={
              <View style={styles.rankingHeader}>
                <Text style={styles.listLabel}>LIVE RANKINGS</Text>
              </View>
            }
          />
        )}
      </View>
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

  container: { flex: 1, paddingHorizontal: 20 },

  loaderWrap: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  loaderText: { marginTop: 16, color: '#94A3B8', fontSize: 14, fontWeight: '600' },

  rankingHeader: { marginTop: 20, marginBottom: 10 },
  listLabel: { fontSize: 11, fontWeight: '800', color: '#94A3B8', letterSpacing: 2 },

  card: {
    backgroundColor: '#FFFFFF',
    flexDirection: 'row',
    alignItems: 'center',
    padding: 18,
    borderRadius: 24,
    marginTop: 14,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 6 }
    })
  },
  rankBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    justifyContent: 'center',
    alignItems: 'center',
    position: 'absolute',
    top: -6,
    left: -6,
    borderWidth: 2,
    borderColor: '#FFFFFF',
    zIndex: 1,
  },
  rankText: { color: '#FFFFFF', fontSize: 10, fontWeight: '900' },
  iconWrap: { width: 50, height: 50, borderRadius: 16, backgroundColor: '#F8FAFC', justifyContent: 'center', alignItems: 'center' },
  icon: { fontSize: 24 },
  name: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  brand: { fontSize: 12, color: '#94A3B8', marginTop: 3, fontWeight: '700', textTransform: 'uppercase' },
  consumptionInfo: { alignItems: 'flex-end' },
  voltageValue: { fontSize: 18, fontWeight: '900', color: '#1E293B' },
  statusLabel: { fontSize: 9, fontWeight: '800', color: '#10B981', marginTop: 4, letterSpacing: 1 },

  emptyState: { flex: 1, justifyContent: 'center', alignItems: 'center' },
  emptyIcon: { fontSize: 60, marginBottom: 16 },
  emptyTitle: { fontSize: 20, fontWeight: '900', color: '#1E293B' },
  emptySub: { fontSize: 14, color: '#94A3B8', textAlign: 'center', marginTop: 10, lineHeight: 22 },

  backBtn: { paddingVertical: 8, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 15 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default MostConsumption;
