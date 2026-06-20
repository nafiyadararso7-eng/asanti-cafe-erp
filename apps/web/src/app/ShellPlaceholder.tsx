import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { motion } from 'framer-motion';
import { Coffee, Languages, CheckCircle2 } from 'lucide-react';
import { Card3D, Button3D, Modal, PinInput } from '@/components';
import { formatETB } from '@/lib/money';
import type { Locale } from '@/i18n';

/**
 * Phase 0 demo shell. Not a real screen — it proves the foundation works end to
 * end: design tokens, 3D components, Framer Motion, i18n (en/am), money
 * formatting. Replaced by the real auth/dashboard flow in later phases.
 */
export function ShellPlaceholder() {
  const { t, i18n } = useTranslation();
  const [pinOpen, setPinOpen] = useState(false);
  const [pinError, setPinError] = useState(false);
  const [resetSignal, setResetSignal] = useState(0);

  const toggleLocale = () => {
    const next: Locale = i18n.language === 'en' ? 'am' : 'en';
    void i18n.changeLanguage(next);
    localStorage.setItem('asanti.locale', next);
  };

  const handlePin = (pin: string) => {
    // Demo only — 1234 is "correct". Real verification is an Edge Function.
    if (pin === '1234') {
      setPinError(false);
      setPinOpen(false);
    } else {
      setPinError(true);
      setResetSignal((n) => n + 1);
      setTimeout(() => setPinError(false), 500);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-b from-cream-100 to-cream-200 px-6 py-10">
      <div className="mx-auto max-w-3xl">
        <header className="mb-8 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-espresso-900 text-gold-400 shadow-card3d">
              <Coffee className="h-6 w-6" />
            </div>
            <div>
              <h1 className="font-display text-xl font-bold text-espresso-900">{t('app.name')}</h1>
              <p className="text-xs text-espresso-500">{t('app.tagline')}</p>
            </div>
          </div>
          <Button3D variant="ghost" size="sm" onClick={toggleLocale}>
            <Languages className="h-4 w-4" />
            {i18n.language === 'en' ? 'አማርኛ' : 'English'}
          </Button3D>
        </header>

        <motion.div
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ type: 'spring', stiffness: 180, damping: 22 }}
        >
          <Card3D padding="lg">
            <div className="flex items-start gap-3">
              <CheckCircle2 className="mt-0.5 h-6 w-6 shrink-0 text-success-500" />
              <div>
                <h2 className="font-display text-lg font-semibold text-espresso-900">
                  {t('phase0.shellTitle')}
                </h2>
                <p className="mt-1 text-sm text-espresso-600">{t('phase0.shellBody')}</p>
              </div>
            </div>

            <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                { label: 'Today', value: formatETB(12450.5) },
                { label: '7 days', value: formatETB(86230.75) },
                { label: 'Food cost', value: formatETB(31200) },
                { label: 'Net profit', value: formatETB(40780.25) },
              ].map((kpi) => (
                <Card3D key={kpi.label} padding="sm" interactive>
                  <p className="text-xs text-espresso-500">{kpi.label}</p>
                  <p className="mt-1 font-mono text-sm font-semibold text-espresso-900">
                    {kpi.value}
                  </p>
                </Card3D>
              ))}
            </div>

            <div className="mt-6 flex flex-wrap gap-2">
              <Button3D onClick={() => setPinOpen(true)}>Demo PIN unlock</Button3D>
              <Button3D variant="secondary">Secondary</Button3D>
              <Button3D variant="danger">Danger</Button3D>
              <Button3D variant="ghost">Ghost</Button3D>
            </div>
          </Card3D>
        </motion.div>
      </div>

      <Modal open={pinOpen} onClose={() => setPinOpen(false)} title="Enter PIN" size="sm">
        <div className="py-4">
          <p className="mb-6 text-center text-sm text-espresso-500">Demo PIN is 1234</p>
          <PinInput onComplete={handlePin} error={pinError} resetSignal={resetSignal} />
        </div>
      </Modal>
    </div>
  );
}
