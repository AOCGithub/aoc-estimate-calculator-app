import { useEffect, useId, useLayoutEffect, useRef, useState } from 'react';
import { Icon } from './Icon.jsx';

export function InfoTooltip({ label, children }) {
  const id = useId();
  const ref = useRef(null);
  const trigger = useRef(null);
  const bubble = useRef(null);
  const [open, setOpen] = useState(false);
  useLayoutEffect(() => {
    if (!open) return;
    const anchor = trigger.current.getBoundingClientRect();
    const box = bubble.current.getBoundingClientRect();
    const left = Math.max(16, Math.min(anchor.left, window.innerWidth - box.width - 16));
    const top = anchor.bottom + box.height + 24 > window.innerHeight
      ? Math.max(16, anchor.top - box.height - 8) : anchor.bottom + 8;
    bubble.current.style.left = `${left}px`;
    bubble.current.style.top = `${top}px`;
  }, [open]);
  useEffect(() => {
    if (!open) return undefined;
    const outside = event => { if (!ref.current?.contains(event.target)) setOpen(false); };
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', close);
    window.addEventListener('scroll', close, true);
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', close);
      window.removeEventListener('scroll', close, true);
    };
  }, [open]);
  return <span className="info-tooltip" ref={ref} onKeyDown={event=>{if(event.key==='Escape'){event.stopPropagation();setOpen(false);}}}
    onBlur={event=>{if(!event.currentTarget.contains(event.relatedTarget))setOpen(false);}}>
    <button ref={trigger} type="button" className="info-tooltip__trigger" aria-label={`Help: ${label}`} aria-expanded={open}
      aria-controls={id} aria-describedby={open ? id : undefined} onClick={()=>setOpen(value=>!value)}><Icon name="info" /></button>
    {open && <span ref={bubble} role="tooltip" id={id} className="info-tooltip__body">{children}</span>}
  </span>;
}
