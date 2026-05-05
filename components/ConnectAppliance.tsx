import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { RootStackParamList } from '../App';
import { UserContext } from '../context/UserContext';
import { API_BASE_URL } from './apiConfig';

type ConnectApplianceScreenNavigationProp = StackNavigationProp<RootStackParamList, 'ConnectAppliance'>;

const ConnectAppliance = () => {
  const navigation = useNavigation<ConnectApplianceScreenNavigationProp>();
  const { user } = useContext(UserContext);
  const [name, setName] = useState('');
  const [brand, setBrand] = useState('');
  const [deviceId, setDeviceId] = useState('');
  const [loading, setLoading] = useState(false);
  const [focus, setFocus] = useState<string | null>(null);

  const handleConnect = async () => {
    if (!name || !brand || !deviceId) {
      Alert.alert('Missing Info', 'Please fill in all fields to register your device.');
      return;
    }

    try {
      setLoading(true);
      await axios.post(`${API_BASE_URL}/api/appliances`, {
        userId: user?._id,
        name,
        brand,
        deviceId,
      });
      Alert.alert('Success 🌿', 'Device registered successfully!', [
        { text: 'OK', onPress: () => navigation.goBack() }
      ]);
    } catch {
      Alert.alert('Error', 'Unable to register device. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
        <View style={styles.headerTop}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
        </View>
        <Text style={styles.headerTitle}>Register Device</Text>
        <Text style={styles.headerSubtitle}>Connect your smart hardware to the Eco-Cloud</Text>
      </LinearGradient>

      <KeyboardAvoidingView
        style={{ flex: 1 }}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
          <View style={styles.formCard}>
            <View style={styles.inputGroup}>
              <Text style={styles.label}>APPLIANCE NAME</Text>
              <TextInput
                style={[styles.input, focus === 'name' && styles.inputFocused]}
                placeholder="e.g. Smart Bulb, Living Room AC"
                placeholderTextColor="#94A3B8"
                value={name}
                onChangeText={setName}
                onFocus={() => setFocus('name')}
                onBlur={() => setFocus(null)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>MANUFACTURER / BRAND</Text>
              <TextInput
                style={[styles.input, focus === 'brand' && styles.inputFocused]}
                placeholder="e.g. Philips, Samsung, LG"
                placeholderTextColor="#94A3B8"
                value={brand}
                onChangeText={setBrand}
                onFocus={() => setFocus('brand')}
                onBlur={() => setFocus(null)}
              />
            </View>

            <View style={styles.inputGroup}>
              <Text style={styles.label}>UNIQUE HARDWARE ID (Blynk/IoT)</Text>
              <TextInput
                style={[styles.input, focus === 'id' && styles.inputFocused]}
                placeholder="Enter Device Serial No."
                placeholderTextColor="#94A3B8"
                value={deviceId}
                onChangeText={setDeviceId}
                onFocus={() => setFocus('id')}
                onBlur={() => setFocus(null)}
              />
            </View>
          </View>

          <View style={styles.infoCard}>
            <Text style={styles.infoIcon}>🛡️</Text>
            <Text style={styles.infoText}>Your device data is encrypted and used only for energy optimization analysis.</Text>
          </View>

          <TouchableOpacity
            style={[styles.primaryButton, loading && { opacity: 0.7 }]}
            onPress={handleConnect}
            disabled={loading}
            activeOpacity={0.9}
          >
            <LinearGradient colors={['#10B981', '#059669']} style={styles.primaryGradient}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Verify & Connect Device</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </ScrollView>
      </KeyboardAvoidingView>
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

  formCard: {
    backgroundColor: '#FFFFFF',
    borderRadius: 24,
    padding: 24,
    borderWidth: 1,
    borderColor: 'rgba(0,0,0,0.02)',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 20, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 6 }
    })
  },
  inputGroup: { marginBottom: 22 },
  label: { fontSize: 11, fontWeight: '800', color: '#94A3B8', marginBottom: 10, letterSpacing: 1.2 },
  input: {
    backgroundColor: '#F8FAFC',
    borderRadius: 16,
    paddingVertical: 16,
    paddingHorizontal: 18,
    fontSize: 15,
    color: '#1E293B',
    borderWidth: 1.5,
    borderColor: '#F1F5F9',
    fontWeight: '600',
  },
  inputFocused: {
    borderColor: '#10B981',
    backgroundColor: '#FFFFFF',
  },

  infoCard: {
    flexDirection: 'row',
    backgroundColor: '#F0F9FF',
    padding: 18,
    borderRadius: 20,
    marginTop: 24,
    alignItems: 'center',
    borderWidth: 1,
    borderColor: '#E0F2FE',
  },
  infoIcon: { fontSize: 20, marginRight: 12 },
  infoText: { flex: 1, color: '#0369A1', fontSize: 13, lineHeight: 20, fontWeight: '600' },

  primaryButton: { borderRadius: 20, overflow: 'hidden', marginTop: 32 },
  primaryGradient: { paddingVertical: 18, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '900' },
  backBtn: { alignSelf: 'flex-start', paddingVertical: 8, paddingHorizontal: 15, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 15 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '800' },
});

export default ConnectAppliance;
