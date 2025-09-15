import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';
import Card from '../components/Card';

export default function WelcomeScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.brand}>Smart Tourist</Text>
      <Text style={styles.subtitle}>Digital ID, Safety & Assistance</Text>

      <Card style={{ width:'100%', marginTop:20 }}>
        <Text style={styles.cardTitle}>Travel with confidence</Text>
        <Text style={styles.cardText}>Create a secure digital identity, view local safety insights, and access helplines.</Text>
        <TouchableOpacity style={styles.cta} onPress={() => navigation.navigate('Nationality')}>
          <Text style={styles.ctaText}>Get Started</Text>
        </TouchableOpacity>
      </Card>

      <Text style={styles.note}>Connected to Sepolia — on-chain fingerprinting; personal data off‑chain.</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 24, justifyContent: 'center', alignItems: 'center', backgroundColor: colors.bg },
  brand: { fontSize: 30, fontWeight: '800', color: colors.primary, textAlign: 'center' },
  subtitle: { fontSize: 14, color: colors.subtext, marginTop: 6, textAlign: 'center' },
  cardTitle: { fontSize: 18, fontWeight: '700', marginBottom: 8, color: colors.text },
  cardText: { color: colors.subtext, marginBottom: 14 },
  cta: { alignSelf:'flex-start', backgroundColor: colors.primary, paddingVertical: 12, paddingHorizontal: 18, borderRadius: 12 },
  ctaText: { color: 'white', fontWeight: '700' },
  note: { marginTop: 18, color: colors.muted, fontSize: 12, textAlign: 'center' }
});
