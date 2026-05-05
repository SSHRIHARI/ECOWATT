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

type LoginScreenNavigationProp = StackNavigationProp<RootStackParamList, 'Login'>;

const Login = () => {
  const navigation = useNavigation<LoginScreenNavigationProp>();
  const { setUser } = useContext(UserContext);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [focusedField, setFocusedField] = useState<string | null>(null);

  const handleLogin = async () => {
    if (!email || !password) {
      Alert.alert('Validation Error', 'Please enter email and password');
      return;
    }
    try {
      setLoading(true);
      const res = await axios.post(`${API_BASE_URL}/login`, { email, password });
      setUser(res.data.user);
      navigation.replace('Home');
    } catch (err) {
      if (axios.isAxiosError(err)) {
        Alert.alert('Login Failed', err.response?.data?.message || 'Invalid credentials');
      } else {
        Alert.alert('Login Failed', 'Unexpected error occurred');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <KeyboardAvoidingView
      style={styles.root}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
        {/* Gradient Banner */}
        <LinearGradient colors={['#064E3B', '#059669']} style={styles.banner}>
          <Text style={styles.bannerIcon}>⚡</Text>
          <Text style={styles.brand}>EcoWatt AI</Text>
          <Text style={styles.tagline}>Intelligent Energy Optimization</Text>
        </LinearGradient>

        {/* Login Card */}
        <View style={styles.card}>
          <Text style={styles.cardTitle}>Welcome back</Text>
          <Text style={styles.cardSubtitle}>Sign in to continue monitoring your energy</Text>

          <Text style={styles.fieldLabel}>Email Address</Text>
          <TextInput
            style={[styles.input, focusedField === 'email' && styles.inputFocused]}
            placeholder="you@example.com"
            placeholderTextColor="#9CA3AF"
            autoCapitalize="none"
            keyboardType="email-address"
            value={email}
            onChangeText={setEmail}
            onFocus={() => setFocusedField('email')}
            onBlur={() => setFocusedField(null)}
          />

          <Text style={styles.fieldLabel}>Password</Text>
          <TextInput
            style={[styles.input, focusedField === 'password' && styles.inputFocused]}
            placeholder="Enter your password"
            placeholderTextColor="#9CA3AF"
            secureTextEntry
            value={password}
            onChangeText={setPassword}
            onFocus={() => setFocusedField('password')}
            onBlur={() => setFocusedField(null)}
          />

          <TouchableOpacity
            style={[styles.primaryButton, loading && { opacity: 0.7 }]}
            onPress={handleLogin}
            activeOpacity={0.85}
            disabled={loading}
          >
            <LinearGradient colors={['#059669', '#047857']} style={styles.primaryButtonGradient}>
              {loading ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.primaryButtonText}>Sign In →</Text>
              )}
            </LinearGradient>
          </TouchableOpacity>

          <View style={styles.divider}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>or</Text>
            <View style={styles.dividerLine} />
          </View>

          <TouchableOpacity
            style={styles.secondaryButton}
            onPress={() => navigation.navigate('Signup')}
          >
            <Text style={styles.secondaryButtonText}>Create New Account</Text>
          </TouchableOpacity>
        </View>
      </ScrollView>
    </KeyboardAvoidingView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F0FDF4' },
  container: { flexGrow: 1, paddingBottom: 40 },

  banner: {
    paddingTop: 70,
    paddingBottom: 60,
    alignItems: 'center',
    borderBottomLeftRadius: 36,
    borderBottomRightRadius: 36,
  },
  bannerIcon: { fontSize: 44, marginBottom: 10 },
  brand: { fontSize: 32, fontWeight: '900', color: '#FFFFFF', letterSpacing: 0.3 },
  tagline: { fontSize: 13, color: '#A7F3D0', marginTop: 6 },

  card: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -28,
    borderRadius: 28,
    padding: 28,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 25, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 10 }
    })
  },
  cardTitle: { fontSize: 22, fontWeight: '800', color: '#064E3B', marginBottom: 4 },
  cardSubtitle: { fontSize: 13, color: '#6B7280', marginBottom: 24, lineHeight: 18 },

  fieldLabel: { fontSize: 12, fontWeight: '700', color: '#374151', marginBottom: 6, letterSpacing: 0.3 },
  input: {
    backgroundColor: '#F9FAFB',
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    fontSize: 15,
    marginBottom: 16,
    borderWidth: 1.5,
    borderColor: '#E5E7EB',
    color: '#111827',
  },
  inputFocused: { borderColor: '#059669', backgroundColor: '#F0FDF4' },

  primaryButton: { borderRadius: 16, overflow: 'hidden', marginTop: 6 },
  primaryButtonGradient: { paddingVertical: 16, alignItems: 'center' },
  primaryButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800', letterSpacing: 0.3 },

  divider: { flexDirection: 'row', alignItems: 'center', marginVertical: 20 },
  dividerLine: { flex: 1, height: 1, backgroundColor: '#E5E7EB' },
  dividerText: { marginHorizontal: 12, color: '#9CA3AF', fontSize: 13 },

  secondaryButton: {
    backgroundColor: '#F0FDF4',
    borderRadius: 16,
    paddingVertical: 14,
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: '#A7F3D0',
  },
  secondaryButtonText: { color: '#059669', fontWeight: '700', fontSize: 14 },
});

export default Login;