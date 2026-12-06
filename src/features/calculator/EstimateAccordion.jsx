import { Icon } from '../../components/Icon.jsx';
// Native disclosures support keyboard, touch and multiple open sections.
export function EstimateAccordion({ id, title, preview, initiallyOpen = false, children }) {
  return <details id={id} className="estimate-accordion" open={initiallyOpen || undefined}>
    <summary>
      <span className="estimate-accordion__heading"><span className="estimate-accordion__title">{title}</span>
      {preview && <span className="estimate-accordion__preview">{preview}</span>}</span>
      <span className="estimate-accordion__chevron" aria-hidden="true"><Icon name="chevron-down" size={16} strokeWidth={2} /></span>
    </summary>
    <div className="estimate-accordion__body">{children}</div>
  </details>;
}
