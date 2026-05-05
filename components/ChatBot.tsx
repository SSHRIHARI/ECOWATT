import { useNavigation } from '@react-navigation/native';
import { StackNavigationProp } from '@react-navigation/stack';
import axios from 'axios';
import { LinearGradient } from 'expo-linear-gradient';
import React, { useContext, useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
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

type ChatBotNavigationProp = StackNavigationProp<RootStackParamList, 'ChatBot'>;

interface Message {
  id: string;
  text: string;
  isUser: boolean;
  timestamp: Date;
}

const ChatBot = () => {
  const navigation = useNavigation<ChatBotNavigationProp>();
  const { user } = useContext(UserContext);
  const [messages, setMessages] = useState<Message[]>([]);
  const [inputText, setInputText] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scrollViewRef = useRef<ScrollView>(null);

  useEffect(() => {
    setMessages([{
      id: '0',
      text: "Hi there! I'm your EcoWatt AI assistant 🌿\nAsk me about saving electricity, reducing bills, or optimizing your appliance usage.",
      isUser: false,
      timestamp: new Date()
    }]);
  }, []);

  useEffect(() => {
    setTimeout(() => scrollViewRef.current?.scrollToEnd({ animated: true }), 100);
  }, [messages]);

  const sendMessage = async () => {
    if (!inputText.trim() || !user?._id) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      text: inputText.trim(),
      isUser: true,
      timestamp: new Date()
    };
    setMessages(prev => [...prev, userMessage]);
    setInputText('');
    setIsLoading(true);
    setError(null);

    try {
      const response = await axios.post(`${API_BASE_URL}/api/chatbot`, {
        message: userMessage.text,
        userId: user._id
      });
      setMessages(prev => [...prev, {
        id: (Date.now() + 1).toString(),
        text: response.data.reply,
        isUser: false,
        timestamp: new Date()
      }]);
    } catch {
      setError('Unable to fetch response. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  if (!user) {
    return (
      <SafeAreaView style={styles.centerContainer}>
        <Text style={styles.notAuthIcon}>🔒</Text>
        <Text style={styles.notAuthText}>Please sign in to access EcoWatt AI</Text>
        <TouchableOpacity style={styles.loginButton} onPress={() => navigation.navigate('Login')}>
          <LinearGradient colors={['#059669', '#047857']} style={styles.loginGradient}>
            <Text style={styles.loginButtonText}>Go to Login</Text>
          </LinearGradient>
        </TouchableOpacity>
      </SafeAreaView>
    );
  }

  return (
    <SafeAreaView style={styles.root}>
      {/* Header */}
      <LinearGradient colors={['#064E3B', '#059669']} style={styles.header}>
        <View>
          <Text style={styles.headerTitle}>EcoWatt AI</Text>
          <Text style={styles.headerStatus}>🟢  Online · Smart Energy Assistant</Text>
        </View>
        <TouchableOpacity style={styles.backChip} onPress={() => navigation.goBack()}>
          <Text style={styles.backChipText}>← Back</Text>
        </TouchableOpacity>
      </LinearGradient>

      <KeyboardAvoidingView style={{ flex: 1 }} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        {error && (
          <View style={styles.errorCard}>
            <Text style={styles.errorText}>⚠️  {error}</Text>
          </View>
        )}

        {/* Messages */}
        <ScrollView
          ref={scrollViewRef}
          contentContainerStyle={styles.chatContainer}
          showsVerticalScrollIndicator={false}
        >
          {messages.map(item => (
            <View key={item.id} style={[styles.messageRow, item.isUser ? styles.userAlign : styles.botAlign]}>
              {!item.isUser && (
                <View style={styles.botAvatar}>
                  <Text style={{ fontSize: 14 }}>🤖</Text>
                </View>
              )}
              <View style={[styles.messageBubble, item.isUser ? styles.userBubble : styles.botBubble]}>
                <Text style={[styles.messageText, item.isUser && { color: '#fff' }]}>
                  {item.text}
                </Text>
                <Text style={[styles.timestamp, item.isUser && { color: 'rgba(255,255,255,0.65)' }]}>
                  {item.timestamp.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </Text>
              </View>
            </View>
          ))}

          {isLoading && (
            <View style={styles.typingRow}>
              <View style={styles.botAvatar}>
                <Text style={{ fontSize: 14 }}>🤖</Text>
              </View>
              <View style={styles.typingBubble}>
                <ActivityIndicator size="small" color="#059669" />
                <Text style={styles.typingText}>Analyzing...</Text>
              </View>
            </View>
          )}
        </ScrollView>

        {/* Input */}
        <View style={styles.inputWrapper}>
          <TextInput
            style={styles.input}
            placeholder="Ask about saving electricity..."
            placeholderTextColor="#9CA3AF"
            value={inputText}
            onChangeText={setInputText}
            editable={!isLoading}
            returnKeyType="send"
            onSubmitEditing={sendMessage}
            multiline={false}
          />
          <TouchableOpacity
            style={[styles.sendButton, (!inputText.trim() || isLoading) && { opacity: 0.4 }]}
            onPress={sendMessage}
            disabled={!inputText.trim() || isLoading}
          >
            <LinearGradient colors={['#059669', '#047857']} style={styles.sendGradient}>
              <Text style={styles.sendButtonText}>↑</Text>
            </LinearGradient>
          </TouchableOpacity>
        </View>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
};

const styles = StyleSheet.create({
  root: { flex: 1, backgroundColor: '#F0FDF4' },

  centerContainer: {
    flex: 1,
    backgroundColor: '#F0FDF4',
    justifyContent: 'center',
    alignItems: 'center',
    padding: 24,
  },
  notAuthIcon: { fontSize: 56, marginBottom: 16 },
  notAuthText: { fontSize: 16, color: '#374151', fontWeight: '600', textAlign: 'center' },
  loginButton: { marginTop: 24, borderRadius: 16, overflow: 'hidden' },
  loginGradient: { paddingVertical: 14, paddingHorizontal: 36 },
  loginButtonText: { color: '#fff', fontWeight: '700', fontSize: 15 },

  header: {
    paddingTop: 16,
    paddingBottom: 18,
    paddingHorizontal: 20,
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  headerTitle: { color: '#FFFFFF', fontSize: 18, fontWeight: '800' },
  headerStatus: { color: '#A7F3D0', fontSize: 11, marginTop: 3 },
  backChip: {
    backgroundColor: 'rgba(255,255,255,0.15)',
    paddingHorizontal: 14,
    paddingVertical: 7,
    borderRadius: 20,
  },
  backChipText: { color: '#FFFFFF', fontSize: 13, fontWeight: '600' },

  errorCard: {
    backgroundColor: '#FEF2F2',
    marginHorizontal: 14,
    marginTop: 10,
    padding: 12,
    borderRadius: 12,
    borderLeftWidth: 3,
    borderLeftColor: '#EF4444',
  },
  errorText: { color: '#991B1B', fontSize: 13 },

  chatContainer: { padding: 14, paddingBottom: 20 },

  messageRow: { marginVertical: 5, flexDirection: 'row', alignItems: 'flex-end' },
  userAlign: { justifyContent: 'flex-end' },
  botAlign: { justifyContent: 'flex-start' },

  botAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
    marginRight: 8,
    marginBottom: 2,
  },

  messageBubble: {
    maxWidth: '75%',
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
  },
  userBubble: {
    backgroundColor: '#059669',
    borderBottomRightRadius: 4,
  },
  botBubble: {
    backgroundColor: '#FFFFFF',
    borderBottomLeftRadius: 4,
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.06, shadowRadius: 8, shadowOffset: { width: 0, height: 3 } },
      android: { elevation: 2 }
    })
  },
  messageText: { fontSize: 14, color: '#1F2937', lineHeight: 20 },
  timestamp: { fontSize: 10, color: '#9CA3AF', marginTop: 5, alignSelf: 'flex-end' },

  typingRow: { flexDirection: 'row', alignItems: 'center', marginTop: 6 },
  typingBubble: {
    backgroundColor: '#FFFFFF',
    borderRadius: 18,
    borderBottomLeftRadius: 4,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 10,
    gap: 8,
  },
  typingText: { color: '#6B7280', fontSize: 13 },

  inputWrapper: {
    flexDirection: 'row',
    padding: 12,
    paddingBottom: Platform.OS === 'ios' ? 20 : 12,
    backgroundColor: '#FFFFFF',
    borderTopWidth: 1,
    borderColor: '#E5E7EB',
    alignItems: 'center',
    gap: 10,
  },
  input: {
    flex: 1,
    backgroundColor: '#F3F4F6',
    borderRadius: 25,
    paddingHorizontal: 18,
    height: 46,
    fontSize: 14,
    color: '#111827',
  },
  sendButton: { borderRadius: 23, overflow: 'hidden' },
  sendGradient: {
    width: 46,
    height: 46,
    justifyContent: 'center',
    alignItems: 'center',
  },
  sendButtonText: { color: '#fff', fontSize: 20, fontWeight: '700' },
});

export default ChatBot;