# CodeLens frontend

React + Vite application for the CodeLens workspace. Run `npm ci` and `npm run dev` for local development, or `npm run build` for a static deployment.

By default the hosted build runs a bundled, offline sample with lexical source retrieval, not live Gemini. Configure `VITE_API_BASE_URL` to the Django API base (including `/api/`) to enable authenticated live repository import and AI answers.
