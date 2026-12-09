import { useState } from 'react';
import { ScreenHeader } from '../components/ScreenHeader';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { Icon } from '../components/Icon';
import { useSettings, type TextSize, type Theme } from '../hooks/useSettings';
import { useProgress } from '../hooks/useProgress';
import { useQuestionBank } from '../hooks/useQuestionBank';
import { useInstallGuide } from '../hooks/useInstallGuide';
import { useInstall } from '../hooks/useInstall';

const THEMES: { value: Theme; label: string }[] = [
  { value: 'system', label: 'System' },
  { value: 'light', label: 'Light' },
  { value: 'dark', label: 'Dark' },
];
const SIZES: { value: TextSize; label: string }[] = [
  { value: 'small', label: 'Small' },
  { value: 'medium', label: 'Medium' },
  { value: 'large', label: 'Large' },
  { value: 'xlarge', label: 'Extra large' },
];

function Segmented<T extends string>({ legend, name, options, value, onChange }: { legend: string; name: string; options: { value: T; label: string }[]; value: T; onChange: (v: T) => void }) {
  return (
    <fieldset className="setting">
      <legend className="setting__label">{legend}</legend>
      <div className="segmented">
        {options.map((o) => (
          <label key={o.value} className="segmented__opt">
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span>{o.label}</span>
          </label>
        ))}
      </div>
    </fieldset>
  );
}

export function SettingsScreen() {
  const { settings, update } = useSettings();
  const { reset } = useProgress();
  const { all } = useQuestionBank();
  const { openGuide } = useInstallGuide();
  const { standalone } = useInstall();
  const [confirm, setConfirm] = useState(false);
  const [done, setDone] = useState(false);
  const commercial = all.filter((q) => !q.onClassFTest).length;

  return (
    <>
      <ScreenHeader title="Settings" back="#/" />
      <main className="screen" id="main">
        <section className="card settings">
          <Segmented legend="Appearance" name="theme" options={THEMES} value={settings.theme} onChange={(theme) => update({ theme })} />
          <Segmented legend="Text size" name="size" options={SIZES} value={settings.textSize} onChange={(textSize) => update({ textSize })} />
          <div className="setting setting--switch">
            <label htmlFor="commercial" className="setting__text">
              <span className="setting__label">Include commercial chapter</span>
              <span className="muted small">Chapter 15 ({commercial} questions) isn’t on the Class F permit test.</span>
            </label>
            <input
              id="commercial"
              type="checkbox"
              role="switch"
              className="switch"
              checked={settings.includeCommercial}
              onChange={(e) => update({ includeCommercial: e.target.checked })}
            />
          </div>
        </section>
        <section className="card settings">
          <button type="button" className="setting-row" onClick={openGuide}>
            <span className="setting-row__icon" aria-hidden="true"><Icon name="phone" size={22} /></span>
            <span className="setting-row__text">
              <span className="setting__label">Install app</span>
              <span className="muted small">{standalone ? 'Installed on this device' : 'Add it to your home screen to study offline'}</span>
            </span>
            <Icon name="next" className="chev" />
          </button>
        </section>
        <section className="card settings">
          <div className="setting">
            <span className="setting__label">Reset progress</span>
            <p className="muted small">Clears your answers, streak and test history on this device. Settings stay.</p>
            <button type="button" className="btn btn--danger-ghost" onClick={() => setConfirm(true)}>
              <Icon name="refresh" size={20} /> Reset progress
            </button>
            {done && <p className="small" role="status">Progress reset.</p>}
          </div>
        </section>
        <a className="btn btn--ghost btn--block" href="#/about"><Icon name="info" size={20} /> About this app</a>
        <ConfirmDialog
          open={confirm}
          title="Reset all progress?"
          body="This deletes your answers, mastered questions, streak and practice test history. It can’t be undone."
          confirmLabel="Yes, reset"
          onCancel={() => setConfirm(false)}
          onConfirm={() => {
            reset();
            setConfirm(false);
            setDone(true);
          }}
        />
      </main>
    </>
  );
}
