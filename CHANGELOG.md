# Changelog

## [0.1.0] - Release candidate

- Update Next.js and its lint configuration to 16.4.6 and semver 7 to 7.8.6. Patch Vite to 8.1.7 and refresh the affected build dependencies.
- Keep the contributor greeting limited to issues and preserve the ordinary pull request checks.
- Check the PostgreSQL adapter with an isolated pool substitute and handle malformed connection settings inside the request boundary.
- Use the repository's local Wrangler configuration for development. The hosted build uses Next.js and PostgreSQL.

- Combine the authenticated learner and staff workspace with the installable Bridge5 web app.
- Preserve baseline completion, practical review, assessor assignments, cohort reporting, and versioned drafts.
- Keep workspace pages and learner responses out of service worker storage.
- Add a PostgreSQL path for Vercel, database readiness reporting, and build checks for the integration and preview branches.
- Include a local synthetic webhook exercise for lecturer feedback. The exercise runs outside hosted deployments.
- Update the framework and indirect dependencies to address high- and critical-severity advisories.
