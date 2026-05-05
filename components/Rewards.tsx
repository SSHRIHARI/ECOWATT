import { useNavigation } from '@react-navigation/native';
import { LinearGradient } from 'expo-linear-gradient';
import React from 'react';
import {
  Platform,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View
} from 'react-native';

const POINTS = 500;
const NEXT_REWARD = 1000;
const PROGRESS = (POINTS / NEXT_REWARD) * 100;

const REWARD_OPTIONS = [
  { icon: '💰', title: 'Bill Discount', desc: 'Save on your electricity bill', badge: '500 pts' },
  { icon: '🌱', title: 'Plant a Tree', desc: 'Contribute to reforestation projects', badge: '300 pts' },
  { icon: '🎁', title: 'Eco Gift Card', desc: 'Redeem for eco-friendly products', badge: '750 pts' },
];

const Rewards = () => {
  const navigation = useNavigation();
  return (
    <ScrollView contentContainerStyle={styles.container} showsVerticalScrollIndicator={false}>
      {/* Hero */}
      <LinearGradient colors={['#064E3B', '#059669', '#10B981']} style={styles.hero}>
        <TouchableOpacity style={styles.backBtn} onPress={() => navigation.goBack()}>
          <Text style={styles.backBtnText}>← Back</Text>
        </TouchableOpacity>
        <Text style={styles.heroEmoji}>🏆</Text>
        <Text style={styles.heroTitle}>Eco Rewards</Text>
        <Text style={styles.heroSubtitle}>Earn points by saving energy</Text>
      </LinearGradient>

      {/* Points Card */}
      <View style={styles.pointsCard}>
        <Text style={styles.pointsLabel}>Total Energy Points</Text>
        <Text style={styles.pointsValue}>{POINTS}</Text>

        {/* Progress bar */}
        <View style={styles.progressWrapper}>
          <View style={styles.progressTrack}>
            <LinearGradient
              colors={['#059669', '#10B981']}
              start={{ x: 0, y: 0 }}
              end={{ x: 1, y: 0 }}
              style={[styles.progressFill, { width: `${PROGRESS}%` as any }]}
            />
          </View>
          <View style={styles.progressLabels}>
            <Text style={styles.progressStart}>0</Text>
            <Text style={styles.progressEnd}>{NEXT_REWARD} pts to next tier</Text>
          </View>
        </View>

        {/* Level badge */}
        <View style={styles.levelBadge}>
          <Text style={styles.levelText}>🌿  Eco Enthusiast  ·  {NEXT_REWARD - POINTS} pts to next level</Text>
        </View>
      </View>

      {/* Redeem Options */}
      <Text style={styles.sectionLabel}>REDEEM YOUR POINTS</Text>
      {REWARD_OPTIONS.map((item) => (
        <View key={item.title} style={styles.rewardCard}>
          <View style={styles.rewardIconWrap}>
            <Text style={styles.rewardIcon}>{item.icon}</Text>
          </View>
          <View style={{ flex: 1, marginLeft: 14 }}>
            <Text style={styles.rewardTitle}>{item.title}</Text>
            <Text style={styles.rewardDesc}>{item.desc}</Text>
          </View>
          <View style={styles.badgeChip}>
            <Text style={styles.badgeChipText}>{item.badge}</Text>
          </View>
        </View>
      ))}

      <TouchableOpacity style={styles.redeemButton} activeOpacity={0.85}>
        <LinearGradient colors={['#059669', '#047857']} style={styles.redeemGradient}>
          <Text style={styles.redeemButtonText}>🎁  Redeem Points Now</Text>
        </LinearGradient>
      </TouchableOpacity>
    </ScrollView>
  );
};

const styles = StyleSheet.create({
  container: {
    flexGrow: 1,
    backgroundColor: '#F0FDF4',
    paddingBottom: 50,
  },

  hero: {
    paddingTop: 60,
    paddingBottom: 70,
    alignItems: 'center',
    borderBottomLeftRadius: 40,
    borderBottomRightRadius: 40,
  },
  heroEmoji: { fontSize: 50, marginBottom: 10 },
  heroTitle: { fontSize: 30, fontWeight: '900', color: '#FFFFFF' },
  heroSubtitle: { fontSize: 14, color: '#A7F3D0', marginTop: 6 },

  pointsCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginTop: -42,
    padding: 26,
    borderRadius: 26,
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.1, shadowRadius: 25, shadowOffset: { width: 0, height: 10 } },
      android: { elevation: 10 }
    })
  },
  pointsLabel: { fontSize: 13, color: '#6B7280', fontWeight: '600' },
  pointsValue: { fontSize: 56, fontWeight: '900', color: '#064E3B', marginVertical: 8 },

  progressWrapper: { width: '100%', marginTop: 4 },
  progressTrack: {
    width: '100%',
    height: 10,
    backgroundColor: '#E5E7EB',
    borderRadius: 10,
    overflow: 'hidden',
  },
  progressFill: { height: '100%', borderRadius: 10 },
  progressLabels: { flexDirection: 'row', justifyContent: 'space-between', marginTop: 6 },
  progressStart: { fontSize: 11, color: '#9CA3AF' },
  progressEnd: { fontSize: 11, color: '#9CA3AF' },

  levelBadge: {
    marginTop: 16,
    backgroundColor: '#D1FAE5',
    paddingHorizontal: 16,
    paddingVertical: 8,
    borderRadius: 20,
  },
  levelText: { color: '#065F46', fontSize: 12, fontWeight: '700' },

  sectionLabel: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.4,
    color: '#94A3B8',
    marginHorizontal: 22,
    marginTop: 32,
    marginBottom: 12,
  },

  rewardCard: {
    backgroundColor: '#FFFFFF',
    marginHorizontal: 20,
    marginBottom: 12,
    padding: 16,
    borderRadius: 20,
    flexDirection: 'row',
    alignItems: 'center',
    ...Platform.select({
      ios: { shadowColor: '#000', shadowOpacity: 0.05, shadowRadius: 12, shadowOffset: { width: 0, height: 5 } },
      android: { elevation: 4 }
    })
  },
  rewardIconWrap: {
    width: 50,
    height: 50,
    borderRadius: 14,
    backgroundColor: '#D1FAE5',
    justifyContent: 'center',
    alignItems: 'center',
  },
  rewardIcon: { fontSize: 26 },
  rewardTitle: { fontSize: 15, fontWeight: '700', color: '#064E3B' },
  rewardDesc: { fontSize: 12, color: '#6B7280', marginTop: 2 },
  badgeChip: {
    backgroundColor: '#F0FDF4',
    paddingHorizontal: 10,
    paddingVertical: 5,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#A7F3D0',
  },
  badgeChipText: { color: '#059669', fontSize: 11, fontWeight: '700' },

  redeemButton: { marginHorizontal: 20, marginTop: 20, borderRadius: 18, overflow: 'hidden' },
  redeemGradient: { paddingVertical: 17, alignItems: 'center' },
  redeemButtonText: { color: '#FFFFFF', fontSize: 16, fontWeight: '800' },
  backBtn: { alignSelf: 'flex-start', marginBottom: 14, paddingVertical: 7, paddingHorizontal: 14, backgroundColor: 'rgba(255,255,255,0.2)', borderRadius: 20 },
  backBtnText: { color: '#FFFFFF', fontSize: 13, fontWeight: '700' },
});

export default Rewards;