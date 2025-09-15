import React, { useState } from 'react';
import { View, Text, TextInput, TouchableOpacity, StyleSheet, KeyboardAvoidingView, Platform, Alert } from 'react-native';
import colors from '../theme/colors';
import Card from '../components/Card';
import { keccak256, toUtf8Bytes } from 'ethers';
import { getTouristIDContract } from '../blockchain/ethers';
import { requestMintDigitalId } from '../blockchain/relayer';

export default function AadharFormScreen({ navigation }) {
  const [name, setName] = useState('');
  const [aadhar, setAadhar] = useState('');
  const [itinerary, setItinerary] = useState('');
  const [emergency, setEmergency] = useState('');

  async function onGenerate() {
    if (!name || aadhar.length !== 12 || !emergency) {
      Alert.alert('Validation', 'Please provide name, 12-digit Aadhaar, and at least one emergency contact.');
      return;
    }
    const data = {
      nationality: 'Indian',
      idType: 'Aadhaar',
      name,
      idNumber: aadhar,
      itinerary,
      emergencyContact: emergency,
      issuedAt: new Date().toISOString(),
    };

    try {
      const fingerprint = keccak256(toUtf8Bytes(`${name}|${aadhar}|${emergency}`));
      // on-chain write would require a signer; we call read-only path here
      const contract = getTouristIDContract();
      // Optional: check if already has token
      let tokenId;
      try { tokenId = await contract.getTokenIdByAddress('0x0000000000000000000000000000000000000000'); } catch {}
      // Ask authority backend to mint/register on-chain under authority wallet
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
        <Text style={styles.title}>Aadhaar details</Text>
        <TextInput style={styles.input} placeholder="Full name" value={name} onChangeText={setName} placeholderTextColor={colors.muted} />
        <TextInput style={styles.input} placeholder="Aadhaar number (12 digits)" keyboardType="number-pad" value={aadhar} onChangeText={(t)=>setAadhar(t.replace(/[^0-9]/g, '').slice(0,12))} placeholderTextColor={colors.muted} />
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
