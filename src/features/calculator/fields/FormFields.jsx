import { useState } from 'react';
import { Icon } from '../../../components/Icon.jsx';
import { InfoTooltip } from '../../../components/InfoTooltip.jsx';
import { fieldCopy } from '../copy.mjs';
import { replaceableExpense } from '../roi-illustration.mjs';
import { requiredFields } from '../validation.mjs';

function AppSelectionField({ id, label, help, value, filled, required, onChange, suggestions }) {
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(-1);
  const selected = (Array.isArray(value) ? value : String(value || '').split(/[,;\n]/))
    .map(name => name.trim()).filter(Boolean);
  const matches = suggestions.filter(name => name.toLowerCase().includes(query.trim().toLowerCase())
    && !selected.some(item => item.toLowerCase() === name.toLowerCase())).slice(0, 8);
  const add = (text) => {
    const next = [...selected];
    for (const name of text.split(/[,;\n]/).map(item => item.trim()).filter(Boolean)) {
      if (!next.some(item => item.toLowerCase() === name.toLowerCase())) next.push(name);
    }
    onChange(id, next.join(', '));
    setQuery('');
    setActive(-1);
  };
  const missing = required && !selected.length && !query.trim();
  return (
    <div className={`field ${missing ? 'field--missing-required' : ''}`}>
      <FieldLabel id={id} label={label} filled={filled} required={required} missing={missing} help={help} />
      <div className="app-selection">
        <div className="app-selection-tags" aria-label="Selected apps">
          {selected.map((name, index) => (
            <span className="app-selection-tag" key={`${name}_${index}`}>
              {name}
              <button type="button" aria-label={`Remove ${name}`} onClick={() => onChange(id, selected.filter((_, position) => position !== index).join(', '))}>×</button>
            </span>
          ))}
        </div>
        <input id={`f_${id}`} role="combobox" aria-autocomplete="list"
          aria-expanded={open && matches.length > 0} aria-controls={`${id}_suggestions`}
          aria-activedescendant={open && active >= 0 ? `${id}_option_${active}` : undefined}
          aria-required={required} aria-invalid={missing ? 'true' : undefined}
          aria-describedby={`${id}_help`} autoComplete="off" value={query}
          placeholder={selected.length ? 'Add another app…' : 'Type an app name…'}
          onFocus={() => setOpen(true)}
          onChange={event => { setQuery(event.target.value); setActive(-1); setOpen(true); }}
          onBlur={() => { if (query.trim()) add(query); setOpen(false); }}
          onKeyDown={event => {
            if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
              event.preventDefault(); setOpen(true);
              setActive(index => matches.length ? (index + (event.key === 'ArrowDown' ? 1 : -1) + matches.length) % matches.length : -1);
            } else if (event.key === 'Enter' || event.key === ',' || event.key === ';') {
              event.preventDefault(); add(open && active >= 0 && matches[active] ? matches[active] : query);
            } else if (event.key === 'Escape') { setOpen(false); setActive(-1); }
          }} />
        {open && matches.length > 0 && (
          <ul id={`${id}_suggestions`} role="listbox" className="app-selection-suggestions">
            {matches.map((name, index) => <li key={name} id={`${id}_option_${index}`} role="option"
              aria-selected={active === index} className={active === index ? 'is-active' : ''}
              onMouseDown={event => event.preventDefault()}
              onClick={() => { add(name); setOpen(true); }}>{name}</li>)}
          </ul>
        )}
      </div>
      <p id={`${id}_help`} className="helper">{fieldCopy[id]?.help || help}</p>
    </div>
  );
}

function hasAnswer(value) {
  if (Array.isArray(value)) return value.length > 0;
  return value !== null && value !== undefined && value !== '';
}

function RequiredMark({ id, required }) {
  return required ? <span id={`f_${id}_requirement`} className="required-indicator" aria-label="Required">*</span> : null;
}
function FieldLabel({ id, label, filled, required, help }) {
  const copy=fieldCopy[id];
  const text=copy?.label || label;
  const tooltip=copy ? copy.tooltip : help;
  const keepMarkWithWord = required && ['team_time', 'blended_hourly_cost'].includes(id);
  const lastSpace = text.lastIndexOf(' ');
  return <div className="field-heading"><label htmlFor={`f_${id}`}>{keepMarkWithWord
    ? <>{text.slice(0, lastSpace + 1)}<span className="field-label-tail">{text.slice(lastSpace + 1)}<RequiredMark id={id} required /></span></>
    : <>{text}<RequiredMark id={id} required={required} /></>}
    {filled && filled !== 'example' && <span className="filled">{filled==='profile' ? 'From confirmed profile' : 'From your description'}</span>}
  </label>{!required && <span className="optional-indicator">Optional</span>}{tooltip && <InfoTooltip label={text}>{tooltip}</InfoTooltip>}</div>;
}

export function SelectField({ id, label, options, help = '', value, filled, required, onChange }) {
  const missing = required && !hasAnswer(value);
  const copy=fieldCopy[id];
  const text=copy?.label || label;
  const tooltip=copy ? copy.tooltip : help;
  const choices = options.map(option => Array.isArray(option) ? option : [option, option]);
  const threeColumns = ['rule_count_band', 'cadence', 'consequential', 'approval_depth', 'system_access_review', 'workspace_context', 'data_information_location', 'data_material_conflict', 'data_material_restriction'].includes(id);
  const descriptions = missing ? `f_${id}_requirement` : undefined;
  return (
    <fieldset id={`f_${id}`} tabIndex={-1} className={`field choice-field ${missing ? 'field--missing-required' : ''}`}
      aria-labelledby={`f_${id}_label`} aria-invalid={missing ? 'true' : undefined} aria-describedby={descriptions}>
      <legend><span id={`f_${id}_label`}>{text}<RequiredMark id={id} required={required} />
        {filled && filled !== 'example' && <span className="filled">{filled==='profile' ? 'From confirmed profile' : 'From your description'}</span>}
      </span>{tooltip && <InfoTooltip label={text}>{tooltip}</InfoTooltip>}</legend>
      <div className={`choice-grid${threeColumns ? ' choice-grid--three' : ''}`}>
        {choices.map(([optionValue, optionLabel], index) => {
          const checked = String(value ?? '') === String(optionValue);
          return <div key={String(optionValue)} className="choice-option"><label className={`choice-card${checked ? ' choice-card--selected' : ''}`}>
            <input id={`f_${id}_${index}`} type="radio" name={id} value={String(optionValue)} checked={checked}
              required={required} onChange={event => onChange(id, event.target.value)} />
            <span className="choice-card__indicator" aria-hidden="true">{checked && <Icon name="check" />}</span>
            <span><span className="choice-card__label">{copy?.optionLabels?.[optionValue] || (/^not sure[. ]*(yet)?$/i.test(String(optionLabel)) ? 'Not sure yet' : optionLabel)}</span>
              {copy?.optionDescriptions?.[optionValue] && <small className="choice-card__description">{copy.optionDescriptions[optionValue]}</small>}</span>
          </label>{copy?.optionTooltips?.[optionValue] && <InfoTooltip label={copy.optionLabels[optionValue]}>{copy.optionTooltips[optionValue]}</InfoTooltip>}</div>;
        })}
      </div>
    </fieldset>
  );
}

export function InputField({
  id,
  label,
  help = '',
  type = 'text',
  value,
  filled,
  required,
  onChange,
  list,
  min,
  step,
  suggestions,
  placeholder,
  maxLength,
}) {
  if (suggestions) return <AppSelectionField {...{ id, label, help, value, filled, required, onChange, suggestions }} />;
  const displayValue = Array.isArray(value) ? value.join(', ') : (value ?? '');
  const missing = required && !hasAnswer(value);
  return (
    <div className={`field ${missing ? 'field--missing-required' : ''}`}>
      <FieldLabel id={id} label={label} filled={filled} required={required} missing={missing} help={help} />
      {fieldCopy[id]?.help && <p className="helper field-hint">{fieldCopy[id].help}</p>}
      <div className={type === 'number' && ['blended_hourly_cost','provider_savings_estimate','software_savings_estimate'].includes(id) ? 'currency-input' : 'input-control'}>{type === 'number' && ['blended_hourly_cost','provider_savings_estimate','software_savings_estimate'].includes(id) && <span aria-hidden="true">$</span>}<input
        id={`f_${id}`}
        type={type}
        min={type === 'number' ? (min ?? '0') : undefined}
        step={type === 'number' ? (step ?? 'any') : undefined}
        value={displayValue}
        maxLength={maxLength}
        list={list}
        required={required}
        aria-invalid={missing ? 'true' : undefined}
        aria-describedby={missing ? `f_${id}_requirement` : undefined}
        placeholder={placeholder || (required ? 'Enter an approximate answer' : 'Optional')}
        onChange={(event) => onChange(id, event.target.value)}
      />
      </div>
    </div>
  );
}

export function BankField({ field, value, filled, required, onChange, onRemove }) {
  if (!field) return null;
  const options = String(field.options || '').split(/\s*(?:Â·|·|\/)\s*/).filter(Boolean);
  const missing = required && !hasAnswer(value);
  return (
    <div className={`field ${missing ? 'field--missing-required' : ''}`}>
      <div className="scope-question-heading">
        <FieldLabel
          id={field.id}
          label={fieldCopy[field.id]?.label || field.question}
          filled={filled}
          required={required}
          missing={missing}
        />
        {onRemove && !required && (
          <button type="button" className="remove-question" aria-label={`Remove question: ${field.question}`} onClick={onRemove}>
            Remove
          </button>
        )}
      </div>
      <input
        id={`f_${field.id}`}
        value={value ?? ''}
        list={`list_${field.id}`}
        required={required}
        aria-invalid={missing ? 'true' : undefined}
        aria-describedby={missing ? `f_${field.id}_requirement` : undefined}
        placeholder="Tell us, if relevant."
        onChange={(event) => onChange(field.id, event.target.value)}
      />
      <datalist id={`list_${field.id}`}>
        {options.map((option) => <option key={option} value={option} />)}
      </datalist>

    </div>
  );
}

export function createFieldProps(state, mark) {
  const ruleCount = state.answers.rule_count;
  const count = Number(ruleCount);
  const ruleBand = state.answers.rule_count_band || (ruleCount !== null && ruleCount !== undefined && ruleCount !== '' && Number.isFinite(count)
    ? count <= 10 ? 'up_to_10' : count <= 30 ? '11_30' : count <= 100 ? '31_100' : '101_plus'
    : 'unknown');
  const required = requiredFields(state);
  return {
    expense: (prefix, label) => <InputField key={prefix} id={`${prefix}_savings_estimate`} label={label} type="number"
      value={replaceableExpense(state.answers, prefix) ?? ''} onChange={mark} placeholder="Optional" />,
    answers: state.answers,
    facts: state.facts,
    input: (id, label, help = '', type = 'text', extra = {}) => (
      <InputField
        key={id}
        id={id}
        label={label}
        help={help}
        type={type}
        value={id === 'rule_count_band' ? ruleBand : state.answers[id]}
        filled={state.exampleId ? 'example' : state.profileSources?.[id] ? 'profile' : Boolean(state.facts[id])}
        required={required.has(id)}
        min={['team_time', 'blended_hourly_cost'].includes(id) ? '0.01' : undefined}
        onChange={mark}
        {...extra}
      />
    ),
    select: (id, label, options, help = '') => (
      <SelectField
        key={id}
        id={id}
        label={label}
        options={options}
        help={help}
        value={id === 'rule_count_band' ? ruleBand : state.answers[id]}
        filled={state.exampleId ? 'example' : state.profileSources?.[id] ? 'profile' : Boolean(state.facts[id])}
        required={required.has(id)}
        onChange={mark}
      />
    ),
    bankField: (field, onRemove) => (
      <BankField
        key={field?.id}
        field={field}
        value={state.answers[field?.id]}
        filled={state.exampleId ? 'example' : state.profileSources?.[field?.id] ? 'profile' : Boolean(state.facts[field?.id])}
        required={required.has(field?.id)}
        onChange={mark}
        onRemove={typeof onRemove === 'function' ? onRemove : undefined}
      />
    ),
  };
}
