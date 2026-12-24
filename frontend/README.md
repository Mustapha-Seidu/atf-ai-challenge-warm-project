# Frontend

See [the project README](../README.md) for installation, API configuration, verification and deployment. The browser accesses the API through the `/backend` proxy; do not place secrets in frontend environment variables.

## Loading and rendering errors

- `components/loading-spinner.tsx` supplies the Tailwind spinner with a screen-reader label and reduced-motion support. Use `PageLoader` for page-sized loading states and the spinner directly in pending action buttons.
- Every UI page has `loading.tsx` and `error.tsx` coverage, including login, signup and each dashboard parallel slot. Dashboard slot errors use their own fallbacks so other panels can continue rendering.
- `components/route-error.tsx` provides a generic error message, Next.js `retry()` recovery and a full-navigation home button. Error contents are never displayed to users. Dashboard boundaries also refresh client-owned workspace data before retrying the segment.
- `app/global-error.tsx` handles root layout/provider failures. It defines its own HTML document and imports its styles because the normal layout is replaced.
- Expected API and form errors remain inline. Next.js rendering boundaries do not catch event-handler or asynchronous request errors, so retain the existing request `try/catch` handling. JSON route handlers have their own error responses.
