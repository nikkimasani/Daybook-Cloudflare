// Cloudflare: the pages come from public/, and this answers the calendar request.
import agenda from './api/agenda.js';
export default {
  fetch(request, env) {
    return new URL(request.url).pathname === '/api/agenda' ? agenda(request) : env.ASSETS.fetch(request);
  },
};
