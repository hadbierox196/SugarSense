/**
 * Optional: background alerts for family members who have turned on notifications.
 * Needs the Firebase Blaze plan. Deploy with:  firebase deploy --only functions
 *
 *  - pushAlert:   when the patient's app writes a new alert (low sugar, skipped dose, feeling ill),
 *                 push it to every family device that registered for notifications.
 *  - watchdog:    every 30 minutes, notices doses that are 90+ minutes late and links that have
 *                 gone quiet for 24 hours, even when the patient's phone is off.
 */
const { onValueCreated } = require('firebase-functions/v2/database');
const { onSchedule } = require('firebase-functions/v2/scheduler');
const admin = require('firebase-admin');
admin.initializeApp();

const APP_URL = process.env.APP_URL || 'https://YOUR-APP-DOMAIN';
const db = () => admin.database();
const MIN = 60e3;

async function pushTo(token, alert, alertId) {
  const viewers = (await db().ref(`viewers/${token}`).get()).val() || {};
  const entries = Object.entries(viewers).filter(([, v]) => v && v.fcm);
  if (!entries.length) return;
  const res = await admin.messaging().sendEachForMulticast({
    tokens: entries.map(([, v]) => v.fcm),
    data: {
      title: String(alert.title),
      body: String(alert.body),
      tag: String(alertId),
      url: `${APP_URL}/care/${token}`,
    },
    webpush: { headers: { Urgency: alert.level === 'urgent' ? 'high' : 'normal', TTL: '3600' } },
  });
  // forget devices that no longer exist
  const drop = {};
  res.responses.forEach((r, i) => {
    const code = r.error && r.error.code;
    if (code === 'messaging/registration-token-not-registered' || code === 'messaging/invalid-registration-token') {
      drop[`viewers/${token}/${entries[i][0]}/fcm`] = null;
    }
  });
  if (Object.keys(drop).length) await db().ref().update(drop);
}

exports.pushAlert = onValueCreated('/alerts/{token}/{alertId}', async (event) => {
  const alert = event.data.val();
  if (!alert) return;
  await pushTo(event.params.token, alert, event.params.alertId);
});

exports.watchdog = onSchedule('every 30 minutes', async () => {
  const now = Date.now();
  const shares = (await db().ref('shares').get()).val() || {};
  for (const [token, meta] of Object.entries(shares)) {
    if (!meta.active || (meta.expiresAt && meta.expiresAt < now)) continue;
    const snap = (await db().ref(`snapshots/${token}`).get()).val();
    if (!snap) continue;
    const who = meta.patient || 'Your family member';
    const day = new Date(now).toISOString().slice(0, 10);
    const raise = async (id, alert) => {
      const r = db().ref(`alerts/${token}/${id}`);
      if ((await r.get()).exists()) return;
      await r.set({ ...alert, t: now, ack: false });
    };

    if (meta.rules && meta.rules.meds && snap.meds) {
      for (const d of snap.meds.today || []) {
        if (d.status === 'pending' && now > d.at + 90 * MIN && now - d.at < 12 * 60 * MIN) {
          await raise(`m_${day}_${d.id}`, {
            kind: 'missed',
            level: 'attention',
            title: `${who} hasn't taken ${d.name}`,
            body: `It was due at ${d.time}.`,
          });
        }
      }
    }
    if (meta.rules && meta.rules.quiet) {
      const last = Math.max(snap.lastLogAt || 0, snap.updatedAt || 0);
      if (last && now - last > 24 * 60 * MIN) {
        await raise(`q_${Math.floor(now / (24 * 60 * MIN))}`, {
          kind: 'quiet',
          level: 'attention',
          title: `No update from ${who}`,
          body: 'Nothing has been logged in the last 24 hours.',
        });
      }
    }
  }
});
