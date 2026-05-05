import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useEffect, useState } from 'react';
import {
  FlatList,
  Platform,
  SafeAreaView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';
import { RootStackParamList } from '../App';
import { UserContext } from '../context/UserContext';
import { API_BASE_URL } from './apiConfig';

interface Appliance {
  _id: string;
  name: string;
  brand: string;
  deviceID: string;
  userId: string;
}

type ApplianceScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Appliance'>;

const APPLIANCE_ICONS: Record<string, string> = {
  default: '🔌',
  fridge: '🧊',
  ac: '❄️',
  fan: '🌀',
  tv: '📺',
  washing: '🫧',
};

const getIcon = (name: string) => {
  const lower = name.toLowerCase();
  if (lower.includes('fridge') || lower.includes('refriger')) return APPLIANCE_ICONS.fridge;
  if (lower.includes('ac') || lower.includes('air')) return APPLIANCE_ICONS.ac;
  if (lower.includes('fan')) return APPLIANCE_ICONS.fan;
  if (lower.includes('tv') || lower.includes('tele')) return APPLIANCE_ICONS.tv;
  if (lower.includes('wash')) return APPLIANCE_ICONS.washing;
  return APPLIANCE_ICONS.default;
};

const Appliance = () => {
  const navigation = useNavigation<ApplianceScreenNavigationProp>();
  const { user } = useContext(UserContext);
  const [appliances, setAppliances] = useState<Appliance[]>([]);

  useEffect(() => {
    if (user) fetchAppliances();
  }, [user]);

  const fetchAppliances = async () => {
    try {
      const response = await axios.get(`${API_BASE_URL}/api/appliances/${user?._id}`);
      setAppliances(response.data);
    } catch {
      setAppliances([]);
    }
  };

  const renderItem = ({ item }: { item: Appliance }) => (
    <TouchableOpacity style={styles.card} onPress={() => navigation.navigate('PowerUsage')} activeOpacity={0.8}>
      <View style={styles.cardIconWrap}>
        <Text style={styles.cardIcon}>{getIcon(item.name)}</Text>
      </View>
      <View style={{ flex: 1, marginLeft: 16 }}>
        <Text style={styles.applianceName}>{item.name}</Text>
        <Text style={styles.brand}>{item.brand}</Text>
      </View>
      <View style={styles.viewChip}>
        <Text style={styles.viewChipText}>Monitor</Text>
        <Text style={{ fontSize: 10, color: '#10B981', marginLeft: 4 }}>📊</Text>
      </View>
    </TouchableOpacity>
  );

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Smart Appliances</Text>
        <Text style={styles.headerSubtitle}>Manage and monitor your connected Eco-devices</Text>
      </LinearGradient>

      <View style={styles.container}>
        {appliances.length === 0 ? (
          <View style={styles.emptyState}>
            <View style={styles.emptyIconWrap}>
              <Text style={styles.emptyIcon}>🔌</Text>
            </View>
            <Text style={styles.emptyText}>No Devices Found</Text>
            <Text style={styles.emptySub}>Start your sustainability journey by adding your first smart plug.</Text>
          </View>
        ) : (
          <FlatList
            data={appliances}
            keyExtractor={(item) => item._id}
            renderItem={renderItem}
            showsVerticalScrollIndicator={false}
            contentContainerStyle={{ paddingBottom: 20 }}
          />
        )}

        <View style={styles.footer}>
          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('MostConsumption')}
            activeOpacity={0.8}
          >
            <Text style={styles.secondaryButtonText}>📊  Usage Analysis</Text>
          </TouchableOpacity>

          <TouchableOpacity
            style={styles.primaryButton}
            onPress={() => navigation.navigate('ConnectAppliance')}
            activeOpacity={0.9}
          >
            <LinearGradient colors={['#10B981', '#059669']} style={styles.primaryGradient}>
              <Text style={styles.primaryButtonText}>➕  Register New Device</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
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

  container: { flex: 1, paddingHorizontal: 20, paddingTop: 12 },

  card: {
    backgroundColor: '#FFFFFF',
    padding: 18,
    borderRadius: 24,
    marginTop: 14,
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.07, shadowRadius: 20, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 6 }
    })
  },
  cardIconWrap: {
    width: 52,
    height: 52,
    borderRadius: 16,
    backgroundColor: '#ECFDF5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  cardIcon: { fontSize: 24 },
  applianceName: { fontSize: 16, fontWeight: '800', color: '#1E293B' },
  brand: { fontSize: 12, color: '#94A3B8', marginTop: 4, fontWeight: '700', textTransform: 'uppercase', letterSpacing: 1 },
  viewChip: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 12,
    flexDirection: 'row',
    alignItems: 'center',
  },
  viewChipText: { color: '#059669', fontSize: 12, fontWeight: '800' },

  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 40,
  },
  emptyIconWrap: { width: 100, height: 100, borderRadius: 50, backgroundColor: '#ECFDF5', justifyContent: 'center', alignItems: 'center', marginBottom: 20 },
  emptyIcon: { fontSize: 44 },
  emptyText: { fontSize: 20, fontWeight: '900', color: '#1E293B' },
  emptySub: { fontSize: 14, color: '#94A3B8', marginTop: 10, textAlign: 'center', lineHeight: 22, fontWeight: '600' },

  footer: { paddingBottom: 20 },
  secondaryButton: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    paddingVertical: 16,
    alignItems: 'center',
    marginTop: 12,
    borderWidth: 1.5,
    borderColor: '#E2E8F0',
  },
  secondaryButtonText: { color: '#64748B', fontSize: 15, fontWeight: '800' },

  primaryButton: { borderRadius: 18, overflow: 'hidden', marginTop: 14 },
  primaryGradient: { paddingVertical: 18, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  backBtn: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 15 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default Appliance;