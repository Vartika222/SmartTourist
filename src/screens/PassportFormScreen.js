import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, Alert, KeyboardAvoidingView, Platform } from 'react-native';
import colors from '../theme/colors';
import Card from '../components/Card';
import { keccak256, toUtf8Bytes } from 'ethers';
import { getTouristIDContract } from '../blockchain/ethers';
import { requestMintDigitalId } from '../blockchain/relayer';

export default function PassportFormScreen({ navigation }) {
  const [name, setName] = useState('');
  const [passport, setPassport] = useState('');
  const [itinerary, setItinerary] = useState('');
  const [emergency, setEmergency] = useState('');

  async function onGenerate() {
    if (!name || passport.length < 6 || !emergency) {
      Alert.alert('Validation', 'Please provide name, passport number (≥6 chars), and emergency contact.');
      return;
    }
    const data = {
      nationality: 'Foreigner',
      idType: 'Passport',
      name,
      idNumber: passport,
      itinerary,
      emergencyContact: emergency,
      issuedAt: new Date().toISOString(),
    };

    try {
      const fingerprint = keccak256(toUtf8Bytes(`${name}|${passport}|${emergency}`));
      const contract = getTouristIDContract();
      let tokenId;
      try { tokenId = await contract.getTokenIdByAddress('0x0000000000000000000000000000000000000000'); } catch {}
      try { await requestMintDigitalId({ ...data, fingerprintHash: fingerprint }); } catch {}
      const record = { ...data, fingerprintHash: fingerprint, tokenId: tokenId?.toString?.() };
      navigation.replace('IDResult', { record });
    } catch (e) {
      Alert.alert('Error', 'Could not generate digital ID. ' + e.message);
    }
  }

  return (
    <KeyboardAvoidingView behavior={Platform.OS === 'ios' ? 'padding' : undefined} style={styles.container}>
      <Card>
        <Text style={styles.title}>Passport details</Text>
        <TextInput style={styles.input} placeholder="Full name" value={name} onChangeText={setName} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Passport number" value={passport} onChangeText={setPassport} placeholderTextColor={colors.muted} />
        <TextInput style={[styles.input, {height:90}]} placeholder="Trip itinerary (optional)" value={itinerary} onChangeText={setItinerary} multiline placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Emergency contact (phone / email)" value={emergency} onChangeText={setEmergency} placeholderTextColor={colors.muted} />
        <TouchableOpacity style={styles.button} onPress={onGenerate}>
          <Text style={styles.buttonText}>Generate Digital ID & QR</Text>
        </TouchableOpacity>
      </Card>
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:20, justifyContent:'center', backgroundColor: colors.bg },
  title: { fontSize:20, fontWeight:'800', marginBottom:12, color: colors.text },
  input: { borderWidth:1, borderColor: colors.border, padding:12, borderRadius:12, marginBottom:12, backgroundColor:'#fff', color: colors.text },
  button: { backgroundColor: colors.primary, padding:14, borderRadius:12, alignItems:'center' },
  buttonText: { color:'white', fontWeight:'700' }
});
