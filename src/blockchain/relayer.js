// Minimal client to request authority-signed blockchain actions from a backend
// No wallet is needed on the device. Backend holds authority keys.

const API_BASE = process.env.EXPO_PUBLIC_API_BASE || '';

async function postJson(path, body) {
  if (!API_BASE) {
    // In dev without backend, simulate success
    return { ok: true, simulated: true };
  }
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body)
  });
  if (!res.ok) {
    const text = await res.text();
    throw new Error(text || 'Relayer request failed');
  }
  return await res.json().catch(() => ({}));
}

export async function requestMintDigitalId(payload) {
  // payload: { nationality, idType, name, idNumber, emergencyContact, fingerprintHash }
  return postJson('/mint-id', payload);
}

export async function requestLogIncident(payload) {
  // payload: { region, description, touristAddress? }
  return postJson('/log-incident', payload);
}

export async function requestIncidentCount(region) {
  return postJson('/incidents/count', { region });
}

export default { requestMintDigitalId, requestLogIncident };

