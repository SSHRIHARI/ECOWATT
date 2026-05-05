import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useState } from 'react';
import {
  Alert,
  KeyboardAvoidingView,
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View
} from 'react-native';
import { RootStackParamList } from '../App';
import { API_BASE_URL } from './apiConfig';

type SignupScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Signup'>;

type FieldKey = 'name' | 'age' | 'email' | 'phone' | 'tnElectricityId' | 'password';

interface FieldDef {
  key: FieldKey;
  label: string;
  placeholder: string;
  icon: string;
  keyboard?: string;
  secure?: boolean;
  capitalize?: 'none' | 'words';
}

const FIELDS: FieldDef[] = [
  { key: 'name', label: 'Full Name', placeholder: 'John Doe', icon: '👤', capitalize: 'words' },
  { key: 'age', label: 'Age', placeholder: '25', icon: '🎂', keyboard: 'numeric', capitalize: 'none' },
  { key: 'email', label: 'Email Address', placeholder: 'john@example.com', icon: '📧', keyboard: 'email-address', capitalize: 'none' },
  { key: 'phone', label: 'Phone Number', placeholder: '+91 9999999999', icon: '📱', keyboard: 'phone-pad', capitalize: 'none' },
  { key: 'tnElectricityId', label: 'TN Electricity ID', placeholder: 'Your TNEB service number', icon: '🔢', capitalize: 'none' },
  { key: 'password', label: 'Password', placeholder: 'Create a strong password', icon: '🔒', secure: true, capitalize: 'none' },
];

const Signup = () => {
  const navigation = useNavigation<SignupScreenNavigationProp>();
  const [form, setForm] = useState({ name: '', age: '', email: '', phone: '', tnElectricityId: '', password: '' });
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleSignup = async () => {
    try {
      await axios.post(`${API_BASE_URL}/signup`, {
        name: form.name,
        age: parseInt(form.age),
        email: form.email,
        phone: form.phone,
        tnElectricityId: form.tnElectricityId,
        password: form.password,
      });
      Alert.alert('Success 🌿', 'Account created successfully!');
      navigation.navigate('Login');
    } catch (err: unknown) {
      if (axios.isAxiosError(err)) {
        Alert.alert('Signup Failed', err.response?.data?.message || 'An error occurred');
      } else {
        Alert.alert('Signup Failed', 'Unexpected error occurred');
      }
    }
  };

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.root}>
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Banner */}
        <LinearGradient colors={['#064E3B', '#059669']} style={styles.banner}>
          <Text style={styles.bannerIcon}>🌿</Text>
          <Text style={styles.brand}>EcoWatt AI</Text>
          <Text style={styles.tagline}>Join the green energy revolution</Text>
        </LinearGradient>

        {/* Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Create Account</Text>
          <Text style={styles.cardSubtitle}>Set up your smart energy monitoring profile</Text>

          {FIELDS.map((field) => (
            <View key={field.key} style={styles.fieldGroup}>
              <Text style={styles.fieldLabel}>{field.icon}  {field.label}</Text>
              <TextInput
                style={[styles.input, focusedField === field.key && styles.inputFocused]}
                placeholder={field.placeholder}
                placeholderTextColor="#9CA3AF"
                keyboardType={(field.keyboard as any) ?? 'default'}
                secureTextEntry={field.secure === true}
                value={form[field.key]}
                onChangeText={(v) => setForm((prev) => ({ ...prev, [field.key]: v }))}
                onFocus={() => setFocusedField(field.key)}
                onBlur={() => setFocusedField(null)}
                autoCapitalize={field.capitalize ?? 'none'}
              />
            </View>
          ))}

          <TouchableOpacity onPress={handleSignup} style={styles.primaryButton} activeOpacity={0.85}>
            <LinearGradient colors={['#059669', '#047857']} style={styles.primaryButtonGradient}>
              <Text style={styles.primaryButtonText}>Create Account →</Text>
            </LinearGradient>
          </TouchableOpacity>

          <TouchableOpacity onPress={() => navigation.navigate('Login')} style={styles.loginLink}>
            <Text style={styles.loginLinkText}>
              Already have an account?{'  '}
              <Text style={styles.loginLinkHighlight}>Sign In</Text>
            </Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F0FDF4' },
  container: { flexGrow: 1, paddingBottom: 50 },

  banner: {
    paddingTop: 60,
    paddingBottom: 55,
    alignItems: 'center',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  bannerIcon: { fontSize: 42, marginBottom: 10 },
  brand: { fontSize: 30, fontWeight: '900', color: '#FFFFFF' },
  tagline: { fontSize: 13, color: '#A7F3D0', marginTop: 6 },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 18,
    marginTop: -24,
    borderRadius: 28,
    padding: 26,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.09, shadowRadius: 24, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 10 }
    })
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: '#064E3B', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#6B7280', marginBottom: 22, lineHeight: 18 },

  fieldGroup: { marginBottom: 14 },
  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#374151', marginBottom: 6 },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    paddingVertical: 13,
    paddingHorizontal: 15,
    fontSize: 14,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  inputFocused: { borderColor: '#059669', backgroundColor: '#F0FDF4' },

  primaryButton: { borderRadius: 16, overflow: 'hidden', marginTop: 10 },
  primaryButtonGradient: { paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },

  loginLink: { marginTop: 20, alignItems: 'center' },
  loginLinkText: { fontSize: 14, color: '#6B7280' },
  loginLinkHighlight: { color: '#059669', fontWeight: '700' },
});

export default Signup;