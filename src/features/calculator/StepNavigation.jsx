import { Icon } from '../../components/Icon.jsx';
import { sectionTitles } from './constants.js';

export function StepNavigation({ currentStep, hasArea, hasDescription, hasEstimate, onNavigate, contentOnly = false, onShowContent, navId = 'sections' }) {
  const unavailable = index => (index > 0 && !hasArea) || (index > 1 && !hasDescription) || (index === 7 && !hasEstimate);
  return (
    <nav id={navId} data-calculator-nav aria-label="Calculator sections">
      <div className="section-picker">
        <label htmlFor={`${navId}-picker`}>{contentOnly ? 'Content Only' : `Section ${currentStep} of ${sectionTitles.length}`}</label>
        <select
          id={`${navId}-picker`}
          value={contentOnly ? 'content-only' : currentStep}
          onChange={(event) => event.target.value === 'content-only' ? onShowContent() : onNavigate(Number(event.target.value))}
        >
          {sectionTitles.map((title, index) => (
            <option key={title} value={index + 1} disabled={unavailable(index)}>
              {index + 1}. {title}
            </option>
          ))}
          <option value="content-only">Content Only</option>
        </select>
      </div>
      {sectionTitles.map((title, index) => {
        const step = index + 1;
        return (
          <button
            key={title}
            type="button"
            className={!contentOnly && currentStep === step ? 'active' : ''}
            disabled={unavailable(index)}
            aria-current={!contentOnly && currentStep === step ? 'step' : undefined}
            onClick={() => onNavigate(step)}
          >
            <span>{step < currentStep ? <Icon name="check" size={16} strokeWidth={3} /> : step}</span>
            <span>{title}</span>
          </button>
        );
      })}
      <div className="content-only-section"><button type="button" className={`content-only-tab ${contentOnly ? 'active' : ''}`} aria-current={contentOnly ? 'page' : undefined} onClick={onShowContent}>
        <span aria-hidden="true"><Icon name="content" size={16} /></span><span>Content Only<small>Saved website copy</small></span>
      </button></div>
    </nav>
  );
}
