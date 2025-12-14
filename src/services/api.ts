export type User = {
  id: number;
  name: string;
  email: string;
};

const base = '/api';

async function request(path: string, method = 'GET', body?: any) {
  const opts: RequestInit = {
    method,
    credentials: 'include',
    headers: {
      'Accept': 'application/json',
    },
  };
  if (body !== undefined) {
    opts.body = JSON.stringify(body);
    (opts.headers as Record<string, string>)['Content-Type'] = 'application/json';
  }

  const res = await fetch(base + path, opts);
  const text = await res.text();
  let json: any = null;
  try {
    json = text ? JSON.parse(text) : null;
  } catch (e) {
    // Include the server response text to aid local debugging (trimmed)
    const preview = text ? text.slice(0, 2000) : '';
    throw new Error('Invalid JSON from server: ' + preview);
  }
  if (!res.ok) {
    const err = (json && json.error) ? json.error : res.statusText;
    throw new Error(String(err));
  }
  return json;
}

export async function register(name: string, email: string, password: string) {
  return request('/auth/register.php', 'POST', { name, email, password });
}

export async function login(email: string, password: string) {
  return request('/auth/login.php', 'POST', { email, password });
}

export async function logout() {
  return request('/auth/logout.php', 'POST');
}

export async function me() {
  return request('/auth/me.php', 'GET');
}

export async function saveConsent(aiConsent: boolean, healthDataConsent: boolean, acknowledgeRisks: boolean) {
  return request('/consent/save.php', 'POST', { aiConsent, healthDataConsent, acknowledgeRisks });
}

export async function explainResults(psa?: string | number, gleason?: string) {
  return request('/ai/explain_results.php', 'POST', { psa, gleason });
}

export async function explainTreatmentOptions(diagnosis: string, concerns?: string) {
  return request('/ai/treatment_options.php', 'POST', { diagnosis, concerns });
}

export async function chatMessage(message: string) {
  return request('/ai/chat.php', 'POST', { message });
}

export async function symptomSummary(limit = 14) {
  return request('/ai/symptom_summary.php', 'POST', { limit });
}

export async function listProReports(limit = 30) {
  return request(`/pro/reports.php?limit=${limit}`, 'GET');
}

export async function savePrivacy(settings: any) {
  // Placeholder: backend endpoint may not exist yet.
  return request('/privacy/save.php', 'POST', settings);
}

export async function saveOnboarding(payload: { language?: string; journey_stage?: string; consents?: any; hospital?: string; first_appointment?: string | null; completed?: number }) {
  return request('/onboarding/save.php', 'POST', payload);
}

export default {
  register,
  login,
  logout,
  me,
  saveConsent,
  savePrivacy,
  saveOnboarding,
  explainResults,
  explainTreatmentOptions,
  chatMessage,
  symptomSummary,
  saveAppointment,
  saveMedication,
  listMedications,
  saveSymptom,
  saveProReport,
  createTelehealth,
  listProReports,
  listPrivateNotes,
  createPrivateNote,
  deletePrivateNote,
};

export async function saveAppointment(payload: { title: string; scheduled_at: string; notes?: string }) {
  return request('/appointments/create.php', 'POST', payload);
}

export async function saveMedication(payload: { name: string; dose?: string; schedule?: string; active?: number; notes?: string }) {
  return request('/medications/save.php', 'POST', payload);
}

export async function listMedications(limit = 200) {
  return request(`/medications/list.php?limit=${limit}`, 'GET');
}

export async function saveSymptom(payload: { type: string; severity?: number; notes?: string }) {
  return request('/symptoms/save.php', 'POST', payload);
}

export async function saveProReport(payload: { report_type?: string; data?: any }) {
  return request('/pro/reports.php', 'POST', payload);
}

export async function createTelehealth(payload: { provider?: string; scheduled_at: string; status?: string; notes?: string }) {
  return request('/telehealth/create.php', 'POST', payload);
}

export async function listPrivateNotes(limit = 50) {
  return request(`/notes/list.php?limit=${limit}`, 'GET');
}

export async function createPrivateNote(payload: { note_type: 'text' | 'voice'; body?: string; audio_base64?: string }) {
  return request('/notes/create.php', 'POST', payload);
}

export async function deletePrivateNote(id: number) {
  return request('/notes/delete.php', 'POST', { id });
}
