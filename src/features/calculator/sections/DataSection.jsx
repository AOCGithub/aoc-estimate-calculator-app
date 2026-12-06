import { estimatorBank } from '../../../lib/domain.js';

export function DataSection({ answers, fields }) {
  const coreField = estimatorBank.dataFields.find((field) => field.id === 'documentation_readiness');
  const preparationField = estimatorBank.dataFields.find((field) => field.id === 'data_preparation_level');
  const locationField = estimatorBank.dataFields.find((field) => field.id === 'data_information_location');
  const ownerField = estimatorBank.dataFields.find((field) => field.id === 'data_preparation_owner');
  const riskFields = estimatorBank.dataFields.filter(field => ['data_material_conflict','data_material_restriction'].includes(field.id));
  return (
    <>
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

      <h3>Anything that could prevent the process from working?</h3>
      <p className="helper">Optional: flag anything we may need to resolve.</p>
      {riskFields.map(fields.bankField)}

    </>
  );
}
