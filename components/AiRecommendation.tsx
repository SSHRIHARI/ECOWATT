import { RouteProp, useNavigation, useRoute } from '@react-navigation/native';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  ActivityIndicator,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';
import { RootStackParamList } from '../App';
import { API_BASE_URL } from './apiConfig';

type AiRecommendationRouteProp = RouteProp<RootStackParamList, 'AiRecommendation'>;

const AiRecommendation = () => {
  const route = useRoute<AiRecommendationRouteProp>();
  const navigation = useNavigation();
  const { voltage } = route.params;
  const [appliance, setAppliance] = useState('');
  const [recommendation, setRecommendation] = useState('');
  const [loading, setLoading] = useState(false);
  const [focused, setFocused] = useState(false);

  const fetchRecommendation = async () => {
    if (!appliance) return;
    try {
      setLoading(true);
      setRecommendation('');
      const response = await axios.post(`${API_BASE_URL}/api/recommend`, {
        appliance,
        voltage: Number(voltage),
      });
      setRecommendation(response.data.recommendation);
    } catch {
      setRecommendation('Unable to fetch recommendation at the moment.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <SafeAreaView style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Hero */}
        <LinearGradient colors={['#064E3B', '#059669']} style={styles.hero}>
          <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
            <Text style={styles.backBtnText}>← Back</Text>
          </TouchableOpacity>
          <Text style={styles.heroIcon}>🧠</Text>
          <Text style={styles.heroTitle}>EcoWatt AI</Text>
          <Text style={styles.heroSubtitle}>Energy Optimization Assistant</Text>
        </LinearGradient>

        {/* Input Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Get Smart Insights</Text>
          <Text style={styles.cardSubtitle}>Enter your appliance to get AI-powered energy optimization tips</Text>

          {/* Voltage Badge */}
          <View style={styles.voltageBadge}>
            <Text style={styles.voltageBadgeText}>⚡  Current Voltage: {voltage} V</Text>
            <View style={[
              styles.voltageStatus,
              { backgroundColor: Number(voltage) >= 210 && Number(voltage) <= 240 ? '#D1FAE5' : '#FEF3C7' }
            ]}>
              <Text style={[
                styles.voltageStatusText,
                { color: Number(voltage) >= 210 && Number(voltage) <= 240 ? '#065F46' : '#92400E' }
              ]}>
                {Number(voltage) >= 210 && Number(voltage) <= 240 ? '✓ Stable' : '⚠ Fluctuating'}
              </Text>
            </View>
          </View>

          <Text style={styles.fieldLabel}>Appliance Name</Text>
          <TextInput
            style={[styles.input, focused && styles.inputFocused]}
            placeholder="e.g., Air Conditioner, Refrigerator"
            placeholderTextColor="#9CA3AF"
            value={appliance}
            onChangeText={setAppliance}
            onFocus={() => setFocused(true)}
            onBlur={() => setFocused(false)}
          />

          <TouchableOpacity
            style={[styles.primaryButton, !appliance && { opacity: 0.6 }]}
            onPress={fetchRecommendation}
            disabled={!appliance}
            activeOpacity={0.85}
          >
            <LinearGradient colors={['#059669', '#047857']} style={styles.primaryGradient}>
              {loading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <Text style={styles.primaryButtonText}>Generate Recommendation →</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>
        </View>

        {/* Result Card */}
        {recommendation ? (
          <View style={styles.resultCard}>
            <View style={styles.resultHeader}>
              <Text style={styles.resultHeaderIcon}>💡</Text>
              <Text style={styles.resultTitle}>AI Insight</Text>
            </View>
            <Text style={styles.resultText}>{recommendation}</Text>
          </View>
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F0FDF4' },
  container: { paddingBottom: 50 },

  hero: {
    paddingTop: 55,
    paddingBottom: 55,
    alignItems: 'center',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  heroIcon: { fontSize: 44, marginBottom: 10 },
  heroTitle: { fontSize: 28, fontWeight: '900', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 13, color: '#A7F3D0', marginTop: 6 },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: -24,
    borderRadius: 26,
    padding: 24,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.09, shadowRadius: 22, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 8 }
    })
  },
  cardTitle: { fontSize: 20, fontWeight: '800', color: '#064E3B', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#6B7280', marginBottom: 20, lineHeight: 18 },

  voltageBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: '#F0FDF4',
    borderRadius: 14,
    padding: 14,
    marginBottom: 18,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  voltageBadgeText: { color: '#065F46', fontWeight: '700', fontSize: 14 },
  voltageStatus: { borderRadius: 20, paddingHorizontal: 10, paddingVertical: 4 },
  voltageStatusText: { fontSize: 12, fontWeight: '700' },

  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#374151', marginBottom: 6 },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 15,
    fontSize: 14,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  inputFocused: { borderColor: '#059669', backgroundColor: '#F0FDF4' },

  primaryButton: { borderRadius: 16, overflow: 'hidden' },
  primaryGradient: { paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 15, fontWeight: '800' },

  resultCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: 18,
    borderRadius: 24,
    padding: 22,
    borderLeftWidth: 4,
    borderLeftColor: '#059669',
    ...Platform.select({
      ios: { shadowColor: '#059669', shadowOpacity: 0.12, shadowRadius: 18, shadowOffset: { width: 0, height: 8 } },
      android: { elevation: 6 }
    })
  },
  resultHeader: { flexDirection: 'row', alignItems: 'center', marginBottom: 12 },
  resultHeaderIcon: { fontSize: 22, marginRight: 8 },
  resultTitle: { fontSize: 16, fontWeight: '800', color: '#064E3B' },
  resultText: { fontSize: 14, color: '#374151', lineHeight: 22 },
  backBtn: { alignSelf: 'flex-start', marginBottom: 14, paddingVertical: 6, paddingHorizontal: 12, backgroundColor: 'rgba(255,255,255,0.18)', borderRadius: 20 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});

export default AiRecommendation;