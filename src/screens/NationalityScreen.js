import React from 'react';
import { View, Text, StyleSheet, TouchableOpacity } from 'react-native';
import colors from '../theme/colors';
import Card from '../components/Card';

export default function NationalityScreen({ navigation }) {
  return (
    <View style={styles.container}>
      <Text style={styles.title}>Select nationality</Text>

      <View style={styles.buttonsRow}>
        <Card style={styles.choiceCard}>
          <Text style={styles.cardTitle}>Indian</Text>
          <Text style={styles.cardSub}>Use Aadhaar details</Text>
          <TouchableOpacity style={styles.cta} onPress={() => navigation.navigate('AadharForm')}>
            <Text style={styles.ctaText}>Continue</Text>
          </TouchableOpacity>
        </Card>

        <Card style={styles.choiceCard}>
          <Text style={styles.cardTitle}>Foreigner</Text>
          <Text style={styles.cardSub}>Use Passport details</Text>
          <TouchableOpacity style={styles.cta} onPress={() => navigation.navigate('PassportForm')}>
            <Text style={styles.ctaText}>Continue</Text>
          </TouchableOpacity>
        </Card>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {flex:1, padding:24, justifyContent:'center', backgroundColor: colors.bg},
  title: {fontSize:22, fontWeight:'800', marginBottom:20, textAlign:'center', color: colors.text},
  buttonsRow: {flexDirection:'row', justifyContent:'space-between'},
  choiceCard: { flex:1, alignItems:'flex-start', marginHorizontal:6 },
  cardTitle: {fontWeight:'800', fontSize:16, color: colors.text},
  cardSub: {fontSize:12, color: colors.subtext, marginTop:6},
  cta: { marginTop:12, backgroundColor: colors.primary, paddingVertical: 10, paddingHorizontal: 14, borderRadius: 10 },
  ctaText: { color:'#fff', fontWeight:'700' }
});
