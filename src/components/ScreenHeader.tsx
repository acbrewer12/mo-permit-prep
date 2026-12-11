import type { ReactNode } from 'react';
import { Icon } from './Icon';

interface Props {
  title: string;
  subtitle?: ReactNode;
  /** Shows a back button that goes to this hash, or history back. */
  back?: string | true;
  /** Runs instead of the default back action, e.g. to confirm before leaving. */
  onBack?: () => void;
  right?: ReactNode;
  big?: boolean;
}

export function ScreenHeader({ title, subtitle, back, onBack, right, big }: Props) {
  const goBack = () => {
    if (onBack) onBack();
    else if (back === true) window.history.back();
    else if (back) window.location.hash = back;
  };
  return (
    <header className={`screen-header${big ? ' screen-header--big' : ''}`}>
      <div className="screen-header__inner">
        <div className="screen-header__row">
          {back ? (
            <button type="button" className="icon-btn icon-btn--on-primary" onClick={goBack} aria-label="Back">
              <Icon name="back" />
            </button>
          ) : (
            <span className="brand">
              <Icon name="car" size={24} />
              {/* Tab screens (no back button) show their own title, so only Home spells out the app name. */}
              {big && <span>MO Permit Prep</span>}
            </span>
          )}
          {!big && <h1 className="screen-header__title">{title}</h1>}
          <div className="screen-header__right">{right}</div>
        </div>
        {big && <h1 className="screen-header__big-title">{title}</h1>}
        {subtitle && <div className="screen-header__subtitle">{subtitle}</div>}
      </div>
    </header>
  );
}
