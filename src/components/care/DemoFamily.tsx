'use client';
import { useMemo } from 'react';
import FamilyView from './FamilyView';
import type { ShareFeed } from '@/lib/care/api';
import type { CareAlert, Snapshot } from '@/lib/care/types';

/** Sample data so the family screens can be previewed without Firebase: /care/demo?state=ok|attention|urgent|waiting|paused|stopped */
export default function DemoFamily({ state }: { state: string }) {
  const demo = useMemo<Partial<ShareFeed>>(() => {
    const now = Date.now();
    const H = 36e5;
    const meta = {
      owner: 'demo', label: 'Ammi', patient: 'Maryam Khan', phone: '+920000000000', active: state !== 'paused', createdAt: now - 3 * 864e5,
      scope: { meds: true, food: true, glucose: true }, rules: { glucose: true, meds: true, ill: true, quiet: true },
    };
    if (state === 'stopped') return { meta: null, snap: null, alerts: [], error: null };
    if (state === 'waiting') return { meta, snap: null, alerts: [] };
    const bad = state === 'urgent';
    const late = state === 'attention' || bad;
    const snap: Snapshot = {
      v: 1, updatedAt: now - 4 * 6e4, lastLogAt: now - 40 * 6e4, tz: Intl.DateTimeFormat().resolvedOptions().timeZone, unit: 'mgdl',
      meds: {
        adherence: 86,
        today: [
          { id: '0_0', name: 'Metformin', slot: 1, of: 2, time: '08:00', at: now - 9 * H, status: 'taken', doneAt: now - 8.8 * H },
          { id: '1_0', name: 'Amlodipine', slot: 1, of: 1, time: '08:00', at: now - 9 * H, status: 'taken', doneAt: now - 8.8 * H },
          { id: '2_0', name: 'Atorvastatin', slot: 1, of: 1, time: '13:00', at: now - 3 * H, status: late ? 'pending' : 'taken', ...(late ? {} : { doneAt: now - 3 * H }) },
          { id: '0_1', name: 'Metformin', slot: 2, of: 2, time: '20:00', at: now + 5 * H, status: 'pending' },
        ],
      },
      food: { carbs: [64, 88], meals: [
        { t: now - 8 * H, dish: 'Aloo paratha', type: 'Breakfast', c: [35, 45], gi: 'High' },
        { t: now - 2.5 * H, dish: 'Daal with roti', type: 'Lunch', c: [29, 43], gi: 'Medium' },
      ] },
      glucose: {
        latest: { t: now - 40 * 6e4, v: bad ? 312 : 128 }, inRange: 74,
        today: [{ t: now - 9 * H, v: 104, c: 'Fasting' }, { t: now - 6 * H, v: 162 }, { t: now - 3.5 * H, v: 141 }, { t: now - 40 * 6e4, v: bad ? 312 : 128 }],
        log: Array.from({ length: 36 }, (_, i) => {
          const t = now - (i * 19 + 3) * H / 2.2;
          const c = ['Fasting', 'After meal', 'Before meal', 'Bedtime'][i % 4];
          return { t, v: Math.round(118 + 55 * Math.sin(i * 1.3) + (c === 'After meal' ? 28 : 0) - (i === 9 ? 70 : 0)), c };
        }).reverse(),
      },
      ill: null,
    };
    const alerts: CareAlert[] = bad
      ? [{ id: 'g1', kind: 'high', level: 'urgent', title: 'Maryam’s sugar is very high', body: 'Reading of 312 mg/dL. Check they are drinking water and following their doctor’s advice.', t: now - 40 * 6e4 }]
      : [{ id: 'g0', kind: 'low', level: 'attention', title: 'Maryam’s sugar was low', body: 'Reading of 66 mg/dL.', t: now - 30 * H, ack: true, ackBy: 'Bilal' }];
    return { meta, snap, alerts, error: null };
  }, [state]);
  return <FamilyView token="demo" demo={demo} />;
}
