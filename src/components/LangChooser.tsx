'use client';
import { useEffect, useState } from 'react';
import { deviceLang, savedLang, setLang, type Lang } from '@/lib/i18n/lang';

/** Shown once, the first time the app opens: pick English or اردو. Both labels are always shown in their own script. */
export default function LangChooser() {
  const [show, setShow] = useState(false);
  const [pre, setPre] = useState<Lang>('en');
  useEffect(() => {
    if (savedLang() === null) {
      setPre(deviceLang());
      setShow(true);
    }
  }, []);
  if (!show) return null;
  const btn = (l: Lang, label: string) => (
    <button type="button" className={`btn full langpick-btn${pre === l ? ' pre' : ''}`} lang={l} dir={l === 'ur' ? 'rtl' : 'ltr'} onClick={() => setLang(l)} autoFocus={pre === l}>
      {label}
    </button>
  );
  return (
    <div className="langpick" role="dialog" aria-modal="true" aria-label="Choose language · زبان منتخب کریں" translate="no">
      <div className="langpick-in">
        <img src="/icon.svg" alt="" width={64} height={64} />
        <h1>Choose your language</h1>
        <h1 lang="ur" dir="rtl" className="langpick-ur">اپنی زبان منتخب کریں</h1>
        {btn('ur', 'اردو')}
        {btn('en', 'English')}
        <p className="langpick-note">
          You can change this later in Profile.
          <br />
          <span lang="ur" dir="rtl">آپ اسے بعد میں پروفائل میں تبدیل کر سکتے ہیں۔</span>
        </p>
      </div>
    </div>
  );
}
