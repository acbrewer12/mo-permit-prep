import { useEffect, useRef, useState, type ReactNode } from 'react';
import { Icon, type IconName } from './Icon';
import { useInstall } from '../hooks/useInstall';
import { promptInstall } from '../lib/install';

export type SheetClose = 'got-it' | 'never';

interface Props {
  open: boolean;
  /** 'auto' = shown on its own to a first-time visitor; 'manual' = opened from Settings. */
  mode: 'auto' | 'manual';
  onClose: (choice: SheetClose) => void;
}

function Step({ n, icon, children }: { n: number; icon: IconName; children: ReactNode }) {
  return (
    <li className="install-step">
      <span className="install-step__icon" aria-hidden="true"><Icon name={icon} size={22} /></span>
      <span><span className="visually-hidden">Step {n}: </span>{children}</span>
    </li>
  );
}

function CopyLink() {
  const [copied, setCopied] = useState(false);
  const url = window.location.href.split('#')[0];
  const copy = async () => {
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      setCopied(false);
    }
  };
  return (
    <div className="copy-link">
      <code className="copy-link__url">{url}</code>
      <button type="button" className="btn btn--ghost" onClick={copy}>
        {copied ? <><Icon name="check" size={18} /> Copied</> : 'Copy link'}
      </button>
    </div>
  );
}

export function InstallSheet({ open, mode, onClose }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const { platform, standalone, canPrompt, installed } = useInstall();

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      // Focus the sheet itself, so no button looks pre-selected on a phone; Tab still reaches every button.
      d.focus();
    }
    if (!open && d.open) d.close();
  }, [open]);

  // Close by itself once the app is installed.
  useEffect(() => {
    if (open && installed && mode === 'auto') onClose('got-it');
  }, [open, installed, mode, onClose]);

  let body: ReactNode;
  if (standalone || installed) {
    body = <p>You’re all set. MO Permit Prep is installed, and it works offline.</p>;
  } else if (platform === 'ios-safari') {
    body = (
      <>
        <p className="muted">Add it to your Home Screen to study anytime, even offline.</p>
        <ol className="install-steps">
          <Step n={1} icon="share">Tap the <strong>Share</strong> button in Safari’s toolbar.</Step>
          <Step n={2} icon="plusSquare">Scroll down and tap <strong>Add to Home Screen</strong>.</Step>
          <Step n={3} icon="check">Tap <strong>Add</strong> in the top corner.</Step>
        </ol>
      </>
    );
  } else if (platform === 'ios-other') {
    body = (
      <>
        <p>
          On iPhone and iPad, only <strong>Safari</strong> can install this app. Open this link in Safari, then tap{' '}
          <strong>Share</strong> → <strong>Add to Home Screen</strong>.
        </p>
        <CopyLink />
      </>
    );
  } else if (platform === 'android') {
    body = canPrompt ? (
      <>
        <p className="muted">Add it to your home screen to study anytime, even offline.</p>
        <button type="button" className="btn btn--primary btn--block" onClick={() => promptInstall()}>
          <Icon name="download" size={20} /> Install
        </button>
      </>
    ) : (
      <>
        <p className="muted">Add it to your home screen to study anytime, even offline.</p>
        <ol className="install-steps">
          <Step n={1} icon="dots">Tap your browser’s <strong>menu</strong> (⋮).</Step>
          <Step n={2} icon="download">Tap <strong>Install app</strong> or <strong>Add to Home screen</strong>.</Step>
        </ol>
      </>
    );
  } else {
    body = (
      <>
        <p>
          This app is made for your phone. Open this page on your phone to add it to your home screen.
          {canPrompt ? ' You can also install it on this computer.' : ''}
        </p>
        {canPrompt && (
          <button type="button" className="btn btn--primary btn--block" onClick={() => promptInstall()}>
            <Icon name="download" size={20} /> Install on this computer
          </button>
        )}
      </>
    );
  }

  return (
    <dialog ref={ref} className="sheet" tabIndex={-1} aria-labelledby="install-h" onCancel={(e) => { e.preventDefault(); onClose('got-it'); }}
      onClick={(e) => { if (e.target === e.currentTarget) onClose('got-it'); }}>
      <div className="sheet__body">
        <span className="sheet__handle" aria-hidden="true" />
        <div className="sheet__head">
          <span className="sheet__app-icon" aria-hidden="true"><Icon name="car" size={26} /></span>
          <h2 id="install-h" className="card__title">{standalone || installed ? 'App installed' : 'Install MO Permit Prep'}</h2>
        </div>
        {body}
        <div className="sheet__actions">
          {mode === 'auto' && !(standalone || installed) && (
            <button type="button" className="btn btn--ghost" onClick={() => onClose('never')}>Don’t show again</button>
          )}
          <button type="button" className={`btn ${platform === 'android' && canPrompt ? 'btn--ghost' : 'btn--primary'}`} onClick={() => onClose('got-it')}>
            Got it
          </button>
        </div>
      </div>
    </dialog>
  );
}
