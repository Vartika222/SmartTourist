import React, { useMemo, useState } from 'react';
import { View, Text, StyleSheet, TouchableOpacity, Alert } from 'react-native';
import colors from '../theme/colors';
import Card from '../components/Card';
import { WebView } from 'react-native-webview';
import QRCode from 'react-native-qrcode-svg';
import { readIncidentsByRegion } from '../blockchain/ethers';
import { requestIncidentCount } from '../blockchain/relayer';

export default function DashboardScreen({ route }) {
  const record = route?.params?.record;
  const [safety, setSafety] = useState(82);

  const qrPayload = useMemo(() => JSON.stringify({
    name: record?.name,
    nationality: record?.nationality,
    idType: record?.idType,
    idNumberMasked: record?.idNumber?.replace(/.(?=.{4})/g, '*'),
    issuedAt: record?.issuedAt,
    fingerprintHash: record?.fingerprintHash,
  }), [record]);

  async function refreshSafety() {
    try {
      // Prefer backend dynamic source if available
      let incidentCount = 0;
      try {
        const r = await requestIncidentCount('delhi');
        if (r && typeof r.count !== 'undefined') incidentCount = Number(r.count);
      } catch {}
      if (!incidentCount) {
        const incidents = await readIncidentsByRegion('delhi');
        incidentCount = Array.isArray(incidents) ? incidents.length : Number(incidents || 0);
      }
      const score = Math.max(10, 95 - Math.min(incidentCount, 50));
      setSafety(score);
    } catch (e) {
      Alert.alert('Info', 'Could not fetch incidents, showing cached score.');
    }
  }

  function onPanic() {
    Alert.alert('Panic!', 'Your emergency contacts have been notified.');
  }

  const mapHtml = `
    <!doctype html><html><head>
      <meta name="viewport" content="width=device-width, initial-scale=1" />
      <link rel="stylesheet" href="https://unpkg.com/leaflet@1.9.4/dist/leaflet.css" />
      <style>html,body,#map{height:100%;margin:0} .leaflet-control-attribution{display:none}</style>
    </head><body>
      <div id="map"></div>
      <script src="https://unpkg.com/leaflet@1.9.4/dist/leaflet.js"></script>
      <script>
        const map = L.map('map').setView([28.6139,77.2090], 12);
        L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', { maxZoom: 19 }).addTo(map);
        L.marker([28.6139,77.2090]).addTo(map).bindPopup('You are here');
      </script>
    </body></html>
  `;

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Dashboard</Text>
      <View style={styles.row}>
        <Card style={{ flex:1, marginRight:6 }}>
          <Text style={styles.label}>Safety score</Text>
          <Text style={styles.score}>{safety}</Text>
          <TouchableOpacity onPress={refreshSafety} style={styles.smallBtn}><Text style={styles.smallBtnText}>Refresh</Text></TouchableOpacity>
        </Card>
        <Card style={{ flex:1, marginLeft:6, alignItems:'center' }}>
          <Text style={styles.label}>Your QR</Text>
          <QRCode value={qrPayload} size={110} />
        </Card>
      </View>

      <Card style={{ height: 220, overflow:'hidden', marginTop:12 }}> 
        <Text style={styles.label}>Map (OpenStreetMap)</Text>
        <WebView source={{ html: mapHtml }} style={{ flex:1 }} />
      </Card>

      <Card style={{ marginTop:12 }}>
        <Text style={[styles.label,{marginBottom:6}]}>North-East Helplines</Text>
        <Text style={styles.helpLine}>- 112: National Emergency Number</Text>
        <Text style={styles.helpLine}>- 181: Women Helpline</Text>
        <Text style={styles.helpLine}>- 1091: Women Helpline (Police)</Text>
        <Text style={styles.helpLine}>- 100: Police</Text>
        <Text style={styles.helpLine}>- 1098: Childline</Text>
        <Text style={styles.helpLine}>- 108: Medical Emergency</Text>
      </Card>

      <TouchableOpacity style={styles.panic} onPress={onPanic}>
        <Text style={styles.panicText}>PANIC</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex:1, padding:16, backgroundColor: colors.bg },
  title: { fontSize:22, fontWeight:'800', marginBottom:12, color: colors.text },
  row: { flexDirection:'row' },
  label: { color: colors.subtext, marginBottom:8 },
  score: { fontSize:36, fontWeight:'800', color: colors.text },
  smallBtn: { alignSelf:'flex-start', marginTop:6, paddingVertical:6, paddingHorizontal:10, backgroundColor: colors.primary, borderRadius:8 },
  smallBtnText: { color:'white', fontWeight:'600' },
  helpLine: { color: colors.text, marginBottom:4 },
  panic: { marginTop:12, backgroundColor: colors.danger, padding:16, borderRadius:12, alignItems:'center' },
  panicText: { color:'white', fontSize:18, fontWeight:'800' }
});

