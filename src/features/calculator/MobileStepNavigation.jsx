import { useEffect, useRef } from 'react';
import { StepNavigation } from './StepNavigation.jsx';
import { Icon } from '../../components/Icon.jsx';

export function MobileStepNavigation({ open, onClose, onRestart, onEndSession, canEndSession, productTitle = 'AI Automation Cost Estimator', ...navigation }) {
  const dialogRef = useRef(null);
  const closeRef = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const dialog = dialogRef.current;
    const previousFocus = document.activeElement;
    const overflow = document.body.style.overflow;
    const desktop = window.matchMedia('(min-width: 1024px)');
    const closeOnDesktop = event => { if (event.matches) onClose(); };
    dialog.showModal();
    closeRef.current.focus();
    document.body.style.overflow = 'hidden';
    desktop.addEventListener('change', closeOnDesktop);
    return () => {
      desktop.removeEventListener('change', closeOnDesktop);
      dialog.close();
      document.body.style.overflow = overflow;
      if (previousFocus?.isConnected) previousFocus.focus();
    };
  }, [open, onClose]);
  return <dialog ref={dialogRef} id="mobile-calculator-steps" className="mobile-step-dialog" aria-labelledby="mobile-steps-title"
    onCancel={event => { event.preventDefault(); onClose(); }}>
    <div className="audit-navigation">
      <div className="mobile-step-dialog__header">
        <h2 id="mobile-steps-title">{productTitle}</h2>
        <button ref={closeRef} type="button" aria-label="Close steps" onClick={onClose}><Icon name="close" /></button>
      </div>
      <StepNavigation {...navigation} navId="mobile-sections"
        onNavigate={step => { navigation.onNavigate(step); onClose(); }}
        onShowContent={()=>{ navigation.onShowContent(); onClose(); }} />
      <div className="mobile-step-dialog__actions">
        <button type="button" onClick={()=>{onClose();onRestart();}}>Start over</button>
        {canEndSession && <button type="button" onClick={()=>{onClose();onEndSession();}}>End session</button>}
      </div>
    </div>
  </dialog>;
}
