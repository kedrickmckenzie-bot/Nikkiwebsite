import { FORM_URL, PHONE, EMAIL } from './config.js';
const rows = l => [['Name', l.name], ['Phone', l.phone], ['Email', l.email], ['Town or zip', l.town], ['Needs help with', l.service], ['Good time to call', l.when], ['Note', l.note]].filter(r => r[1]);
const check = l => {
  if (!l.name) throw new Error('Please tell me your name.');
  if (!l.phone && !l.email) throw new Error('Please leave a phone number or an email so I can reach you.');
  const d = (l.phone || '').replace(/\D/g, '').replace(/^1(?=\d{10}$)/, '');
  if (l.phone && d.length !== 10) throw new Error('That phone number does not look right. Please use 10 digits.');
  if (l.email && !/^\S+@\S+\.\S+$/.test(l.email)) throw new Error('That email does not look right. Please check it.');
};
// True when the lead really went out. False means "let the visitor send it from their own phone", so a lead is never lost.
export async function send(lead, trap) {
  if (trap) return true; // a hidden box only robots fill in
  check(lead); if (!FORM_URL) return false;
  const yes = v => v ? 'Yes' : 'No', data = Object.fromEntries(rows(lead));
  Object.assign(data, { 'Came from': lead.from || 'website', subject: `New website lead: ${lead.name}, ${lead.service}` });
  if ('smsOk' in lead) Object.assign(data, { 'OK to text about their request': yes(lead.smsOk), 'Wants email offers': yes(lead.emailOffers), 'Wants text offers': yes(lead.smsOffers) });
  try { return (await fetch(FORM_URL, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify(data) })).ok; } catch { return false; }
}
export function handoff(lead) {
  const body = encodeURIComponent(['Hi Nikki, I would like a free call.', ...rows(lead).map(r => `${r[0]}: ${r[1]}`)].join('\n'));
  return { sms: `sms:${PHONE}?&body=${body}`, mail: `mailto:${EMAIL}?subject=${encodeURIComponent('Free call for ' + lead.name)}&body=${body}` };
}
