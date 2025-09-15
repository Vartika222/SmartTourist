import React, { useMemo } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, ScrollView } from 'react-native';
import QRCode from 'react-native-qrcode-svg';
import colors from '../theme/colors';
import Card from '../components/Card';

export default function IDResultScreen({ route, navigation }) {
  const record = route?.params?.record;
  const qrPayload = useMemo(() => JSON.stringify({
    name: record?.name,
    nationality: record?.nationality,
    idType: record?.idType,
    idNumberMasked: record?.idNumber?.replace(/.(?=.{4})/g, '*'),
    issuedAt: record?.issuedAt,
    fingerprintHash: record?.fingerprintHash,
  }), [record]);

  return (
    <ScrollView contentContainerStyle={styles.container}>
      <Text style={styles.title}>Your Digital ID</Text>
      <Card style={{ alignItems:'center', marginVertical:16 }}>
        <QRCode value={qrPayload} size={220} />
      </Card>
      <Card style={{ width:'100%' }}>
        <Text style={styles.label}>Name</Text>
        <Text style={styles.value}>{record?.name}</Text>
        <Text style={styles.label}>Nationality / ID</Text>
        <Text style={styles.value}>{record?.nationality} — {record?.idType}</Text>
        <Text style={styles.label}>Issued</Text>
        <Text style={styles.value}>{new Date(record?.issuedAt).toLocaleString()}</Text>
        <Text style={styles.label}>On-chain fingerprint (hash)</Text>
        <Text style={[styles.value,{fontFamily:'Courier'}]} numberOfLines={2}>
          {record?.fingerprintHash}
        </Text>
        <Text style={[styles.note]}>Personal details are off-chain. Only fingerprint hash is on-chain.</Text>
      </Card>

      <TouchableOpacity style={styles.button} onPress={() => navigation.replace('Dashboard', { record })}>
        <Text style={styles.buttonText}>Go to Dashboard</Text>
      </TouchableOpacity>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  container: { flexGrow:1, padding:24, alignItems:'center', backgroundColor: colors.bg },
  title: { fontSize:22, fontWeight:'800', color: colors.text },
  label: { color: colors.subtext, marginTop:8 },
  value: { fontSize:16, fontWeight:'700', color: colors.text },
  note: { marginTop:10, color: colors.muted },
  button: { marginTop:20, backgroundColor: colors.primary, padding:14, borderRadius:12, alignItems:'center', width:'100%' },
  buttonText: { color:'white', fontWeight:'700' }
});

