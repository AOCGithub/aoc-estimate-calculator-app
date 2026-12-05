import { estimatorBank } from '../../../lib/domain.js';

export function DataSection({ answers, fields }) {
  const coreField = estimatorBank.dataFields.find((field) => field.id === 'documentation_readiness');
  const preparationField = estimatorBank.dataFields.find((field) => field.id === 'data_preparation_level');
  const locationField = estimatorBank.dataFields.find((field) => field.id === 'data_information_location');
  const ownerField = estimatorBank.dataFields.find((field) => field.id === 'data_preparation_owner');
  const optionalFields = estimatorBank.dataFields.filter(field => ['data_material_volume','data_material_format'].includes(field.id));
  const riskFields = estimatorBank.dataFields.filter(field => ['data_material_conflict','data_material_restriction'].includes(field.id));
  return (
    <>
      <h2>Your documents and data.</h2>
      <p>
        Tell us what information is available and how much preparation it may need. Approximate answers are fine.
      </p>
      {fields.select(coreField.id, coreField.question, coreField.options.split(' / '))}
      {fields.select(locationField.id, locationField.question, locationField.options.split(' / '))}
      {fields.select(
        preparationField.id,
        'How ready are the instructions and data for this process?',
        [
          ['clean', 'Ready to use: both instructions and data are complete, organized, current, consistent, and need no preparation.'],
          ['existing', 'Instructions or data exist, but review, organizing, or source preparation is needed.'],
          ['partial', 'Some gaps, missing exceptions, or staff-held knowledge remain.'],
          ['limited', 'Most of the process knowledge is held by staff.'],
          ['unknown', 'Not sure.'],
        ],
        'If you are unsure, we include a reasonable preparation allowance and confirm it during discovery.',
      )}
      {fields.select(ownerField.id, ownerField.question, ownerField.options.split(' / '))}
      <p className="helper">Who prepares missing information helps us plan responsibilities. This answer does not add a separate fee.</p>
      <h3>Anything that could prevent the process from working?</h3>
      <p className="helper">Optional. Flag conflicting instructions or information we may not be able to access. We review these before confirming feasibility.</p>
      {riskFields.map(fields.bankField)}
      <details className="field-bank compact-details">
        <summary>
          <span>Extra file preparation</span>
          <span className="disclosure-meta">Optional</span>
        </summary>
        <p>Optional context for discovery: tell us about historical files, scans or handwriting that may need preparation. These details do not add a separate charge in this estimate.</p>
        {optionalFields.map(fields.bankField)}
        <p className="helper">Detailed inspection and account setup are confirmed during paid discovery.</p>
      </details>
    </>
  );
}
