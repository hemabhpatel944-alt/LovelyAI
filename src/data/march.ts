import { topic, type Lesson } from './model'

export const march: Record<number, Lesson> = {
  9: {
    topics: [
      topic(
        'Embeddings',
        'Meaning as coordinates',
        'Watch',
        'An embedding model turns text into a fixed-length vector. Embed two paraphrases and an unrelated sentence with the same model. Check their dimensions and predict which pair will be closest.',
        ['vec', 'production'],
        1.5,
      ),
      topic(
        'Similarity search',
        'Cosine similarity and top k',
        'Read',
        'Cosine similarity compares directions by dividing a dot product by both vector lengths. Rank three nonzero sample vectors by hand. Compare those rankings with a local index and decide what to do with an empty query.',
        ['vec', 'vectors'],
      ),
      topic(
        'Document indexing',
        'Chunks, metadata and updates',
        'Practice',
        'Split Markdown at headings, then split long sections into smaller passages. Store a stable ID, path, heading and content hash beside each vector. Update just one section and verify stale vectors disappear.',
        ['production', 'vec'],
      ),
    ],
    practice:
      'Create five short help pages. Try exact keyword search and vector search on three rephrased questions. Record which method places the right page first.',
    project:
      'Build a search box over ten Markdown sections. Return the three closest passages with scores and paths. Keep queries and documents in the same embedding space. Evaluate five questions against expected source IDs and display the number of hits.',
    quiz: [
      [
        'Embeddings for one index need compatible dimensions.',
        true,
        'Every comparison must use a compatible vector space.',
      ],
      [
        'Cosine similarity uses vector direction.',
        true,
        'Normalizing the dot product removes scale.',
      ],
      [
        'A high similarity score proves factual truth.',
        false,
        'It indicates related representations.',
      ],
      [
        'Storing headings helps later citations.',
        true,
        'A heading connects a passage to its origin.',
      ],
      [
        'A deleted section should remain searchable.',
        false,
        'Remove obsolete vectors during updates.',
      ],
    ],
  },
  10: {
    topics: [
      topic(
        'Retrieval',
        'Candidate selection and reranking',
        'Watch',
        'Fetch a broad candidate set, then rerank it for the question. Compare the top three with the originals. Measure whether the expected document appears and keep the best nonduplicate sections.',
        ['production', 'vec'],
        1.5,
      ),
      topic(
        'Grounded generation',
        'Context construction and citations',
        'Read',
        'Retrieval-augmented generation gives a model relevant source text before it writes. Assign an ID to each passage, budget tokens, and request a source ID per factual claim. Check each ID against retrieved passages.',
        ['production', 'deep'],
      ),
      topic(
        'Abstention',
        'Unsupported questions and evaluation',
        'Practice',
        'Include questions with no answer in the documents. Ask the assistant to state what is missing. Inspect whether each cited passage actually supports the claim. Separate retrieval misses from unsupported generation.',
        ['production', 'evaluation'],
      ),
    ],
    practice:
      'Write three answerable questions and two unsupported ones for yesterday’s index. List the exact source lines needed for each supported answer.',
    project:
      'Connect the index to your explainer. Render the reply beside clickable source headings. Reject nonexistent citation IDs, show an evidence-missing message and compare outputs on the five questions. Save your question set for Chapter 12.',
    quiz: [
      [
        'Retrieval happens before grounded generation.',
        true,
        'Relevant text is supplied to the model.',
      ],
      ['Reranking changes model weights.', false, 'It changes the order of candidates.'],
      ['Every document needs to fit in one prompt.', false, 'Select passages that fit the budget.'],
      [
        'A real citation can still fail to support a claim.',
        true,
        'Review what the source actually says.',
      ],
      ['An evidence gap is a valid reason to abstain.', true, 'Make uncertainty explicit.'],
    ],
  },
  11: {
    topics: [
      topic(
        'Tools as functions',
        'Schemas and permissions',
        'Watch',
        'Define a read-only lookup accepting a document ID and returning a short result. Give it a name and input schema. Validate arguments and check the selected project in application code before executing.',
        ['structure', 'agent'],
        1.5,
      ),
      topic(
        'Workflows',
        'State and bounded steps',
        'Read',
        'Sketch the transitions from question to lookup to final answer. Store the step count, most recent result and errors. Stop after three lookups even if the model requests another. Use a fixed workflow for predictable steps.',
        ['agent', 'jsagent'],
      ),
      topic(
        'Control and feedback',
        'Approvals and error recovery',
        'Practice',
        'Create a mock issue draft tool that only previews a title and body. Keep confirmation separate from model output. Simulate a timeout, surface the failure and let the person edit or cancel the draft.',
        ['agent', 'loop'],
      ),
    ],
    practice:
      'Write table-driven checks for a valid lookup, a missing ID and an unknown tool. Verify only the valid lookup reaches your mock function.',
    project:
      'Build a documentation assistant that can look up a section and prepare an issue draft. Show a step history and stop within three calls. Keep drafts local. Test an unsupported question, an invalid argument and cancellation.',
    quiz: [
      [
        'A tool schema describes supported arguments.',
        true,
        'The application still validates actual values.',
      ],
      ['A model request grants permission.', false, 'Enforce authorization in application code.'],
      ['Workflow state can hold prior tool responses.', true, 'It gives later steps context.'],
      ['An agent should retry forever.', false, 'Set a step and time limit.'],
      [
        'A draft can be reviewed before approval.',
        true,
        'Preview and execution can be separate actions.',
      ],
    ],
  },
  12: {
    topics: [
      topic(
        'Evaluation sets',
        'Quality metrics and regression tests',
        'Watch',
        'Expand your questions to include paraphrases, unknowns and ambiguous requests. Record expected source IDs and a rubric for supported claims. Compare runs on identical rows and inspect failures alongside averages.',
        ['evaluation', 'loop'],
        1.5,
      ),
      topic(
        'Reliability',
        'Guardrails and caching',
        'Read',
        'Validate outputs and trace failures back to retrieval, generation or display. Cache only reusable results with project, permission scope, document version and model version in the key. Change a document and test invalidation.',
        ['production', 'observe'],
      ),
      topic(
        'Observability',
        'Latency, cost and traces',
        'Practice',
        'Track retrieval time, model time, token counts and error class under one request ID. Keep raw documents and private prompts out of logs. Sort response times and inspect the 95th percentile as well as the median.',
        ['observe', 'evaluation'],
      ),
    ],
    practice:
      'Manually mark five answers as supported, unsupported or correctly declined. Explain one disagreement between a simple text match and your judgment.',
    project:
      'Display results for at least ten labelled questions across two configurations. Report source hit rate, correct refusals, median latency and estimated usage. Include a trace for one failure and write a release rule you can check in April.',
    quiz: [
      ['A benchmark should include unknown questions.', true, 'These test abstention.'],
      ['One average shows every slow response.', false, 'Averages hide the slow tail.'],
      [
        'Reusing cached answers across private projects is safe.',
        false,
        'Results must respect permissions and project scope.',
      ],
      ['Traces can identify a slow retrieval step.', true, 'Each step can have its own duration.'],
      [
        'Regression tests compare behavior across changes.',
        true,
        'Keep questions and criteria fixed for comparison.',
      ],
    ],
  },
}
