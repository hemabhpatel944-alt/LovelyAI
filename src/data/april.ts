import { topic, type Lesson } from './model'

export const april: Record<number, Lesson> = {
  13: {
    topics: [
      topic(
        'Product scope',
        'Developer journey and acceptance criteria',
        'Watch',
        'Pick one openly licensed documentation set. Write the tasks a new developer needs to finish. Sketch an import screen, question form and answer with citations. Include empty, loading, unavailable and insufficient-evidence states.',
        ['design', 'product'],
        1.5,
      ),
      topic(
        'API contract',
        'React, FastAPI and JSON',
        'Read',
        'Agree on endpoints for project creation, document import, questions and feedback. Draft request and response objects with IDs, answer text and a list of citations. Render a fixture in React, then swap it for a FastAPI handler.',
        ['tim', 'fast'],
      ),
      topic(
        'Database design',
        'PostgreSQL relations and ownership',
        'Practice',
        'Model projects, memberships, documents, sections, conversations and messages. Tie every document and conversation to a project. Add unique constraints for external document IDs and a migration that starts an empty local database.',
        ['fast', 'corey'],
      ),
    ],
    practice:
      'Write three acceptance checks. One developer can import a README, another can verify a citation, and an unanswered question gets an honest explanation. Draw the request path through each layer.',
    project:
      'Scaffold a typed React form, a FastAPI question route and a PostgreSQL project table. Save a sample project, show a fixture answer and confirm it survives restart. Commit setup instructions and sample environment variable names with no secrets.',
    quiz: [
      [
        'An acceptance test describes visible behavior.',
        true,
        'A developer can verify the outcome.',
      ],
      ['A fixture requires a live model.', false, 'Fixtures are saved example responses.'],
      [
        'A foreign key can connect documents to projects.',
        true,
        'It references a row in the related table.',
      ],
      ['Database migrations help reproduce a schema.', true, 'They capture changes in order.'],
      [
        'An empty state only matters after deployment.',
        false,
        'Design for a new user with no indexed documents.',
      ],
    ],
  },
  14: {
    topics: [
      topic(
        'Documentation import',
        'GitHub Markdown and indexing jobs',
        'Watch',
        'Accept a public repository owner and name. Fetch permitted Markdown from a fixed GitHub API host, limit file size and retain source commit, path and heading. Track job status. Skip unchanged content and remove deleted sections.',
        ['api', 'integration'],
        1.5,
      ),
      topic(
        'Vector retrieval',
        'PostgreSQL and pgvector',
        'Read',
        'Reuse March’s chunker and save embeddings with the model version. Filter by authorized project before ranking candidates. Check that two projects with the same headings never share search results. Benchmark the query against a tiny manual ranking.',
        ['pg', 'production'],
      ),
      topic(
        'Answer delivery',
        'Citations, history and feedback',
        'Practice',
        'Connect retrieval to the model. Stream the draft, then validate every citation and link to the exact revision. Save the final message and source IDs together. Add a helpfulness button tied to the message. Show a fallback when evidence is missing.',
        ['production', 'tim'],
      ),
    ],
    practice:
      'Import a sample twice and compare section counts. Change a heading, reimport and confirm that old results disappear. Test a question with no supporting section.',
    project:
      'Connect the importer, pgvector search and grounded answer route. Confirm a user can reopen a conversation, follow a citation and record feedback. Run the March evaluation set against the real service and record misses.',
    quiz: [
      [
        'Repeated imports should duplicate every section.',
        false,
        'Stable identifiers allow safe updates.',
      ],
      [
        'A commit ID helps locate an exact document revision.',
        true,
        'A branch can move after indexing.',
      ],
      [
        'Filtering after sharing search results is adequate.',
        false,
        'Scope access before retrieving user-visible results.',
      ],
      [
        'A citation should point to retrieved evidence.',
        true,
        'A developer needs to verify the answer.',
      ],
      [
        'Feedback is more useful when linked to the reply.',
        true,
        'You can inspect the underlying evidence.',
      ],
    ],
  },
  15: {
    topics: [
      topic(
        'Identity and access',
        'Sessions and project permissions',
        'Watch',
        'Connect a trusted identity provider and validate sessions in the backend. Check membership on each project operation. Test two separate accounts with different projects. Keep model credentials server-side and never expose secrets in logs or errors.',
        ['fast', 'corey'],
        1.5,
      ),
      topic(
        'Failure handling',
        'Validation, quotas and retries',
        'Read',
        'Bound input lengths and model budgets per project. Apply rate limits. Set explicit timeouts and retry only transient, safe requests with bounded delay. Test a slow model, repeated import and quota exhaustion. Explain recovery in the UI.',
        ['design', 'integration'],
      ),
      topic(
        'Release testing',
        'Pytest, browser workflows and monitoring',
        'Practice',
        'Test the APIs using a temporary database and mocked model. Exercise import, answer, history and feedback in a browser. Trace errors with request IDs, alert on elevated latency and compare quality against the previous release.',
        ['fast', 'observe'],
      ),
    ],
    practice:
      'Write integration tests for anonymous access, a permitted project and a different account’s private project. Check that the denied response contains no document text.',
    project:
      'Prepare a release candidate. Run automated checks and at least ten labelled evaluation cases. Record quality thresholds, request limits, p95 latency and estimated cost per answer. Fix any access or unsupported-citation failures before release.',
    quiz: [
      [
        'Frontend hiding is sufficient authorization.',
        false,
        'Every protected request needs a server-side check.',
      ],
      [
        'Timeouts protect against indefinite waiting.',
        true,
        'Bound the duration of external calls.',
      ],
      [
        'A rate limit can help control usage.',
        true,
        'It caps how frequently a client can request work.',
      ],
      [
        'All errors should be retried forever.',
        false,
        'Avoid repeated failures and duplicate actions.',
      ],
      [
        'A passing UI test proves every answer is accurate.',
        false,
        'Evaluate answer quality separately.',
      ],
    ],
  },
  16: {
    topics: [
      topic(
        'Containers',
        'Docker images and configuration',
        'Watch',
        'Build the frontend and package the API in a reproducible image. Pin dependencies and run the service without administrator privileges. Inject settings at runtime. Check the health endpoint and persistent database from a clean environment.',
        ['docker', 'containers'],
        1.5,
      ),
      topic(
        'Continuous delivery',
        'CI checks, staging and rollback',
        'Read',
        'Use GitHub Actions to run type checks, tests, migrations on a test database and evaluation fixtures. Build an image tagged with the commit. Promote a passing image to staging and rehearse reverting to the prior release.',
        ['ci', 'fast'],
      ),
      topic(
        'Launch',
        'Deployment and handover',
        'Practice',
        'Choose hosting with HTTPS and persistent PostgreSQL with pgvector. Configure private settings, backup and restore, cost alerts and logging. Smoke-test a single sample project. Publish setup, usage, known limitations and a rollback guide.',
        ['docker', 'design'],
      ),
    ],
    practice:
      'Simulate a broken staging release. Record which health check detects it, roll back and verify an earlier conversation still opens. Restore a backup into a separate test database.',
    project:
      'Deploy RepoGuide and verify the live URL in a clean session. Ask a supported and unsupported question, check the citation and review logs. Add the demo URL, evaluation report and recovery steps to your README. Finish the Capstone checklist.',
    quiz: [
      ['Container images should include live API keys.', false, 'Supply secrets at runtime.'],
      ['A failed required test should block deployment.', true, 'Release only verified artifacts.'],
      ['A healthy server guarantees correct answers.', false, 'Run a separate quality suite.'],
      ['A rollback should be rehearsed.', true, 'A rehearsal checks the recovery procedure.'],
      [
        'Restoring a backup verifies it can be used.',
        true,
        'Testing a restore exposes incomplete backups.',
      ],
    ],
  },
}
