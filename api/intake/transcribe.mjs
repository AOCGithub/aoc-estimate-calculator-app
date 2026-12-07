import { handleIntakeTranscription } from '../../server/api-handlers.mjs';

export default { fetch: request => handleIntakeTranscription(request) };
