export const months = [
  {
    name: 'January',
    title: 'Programming foundations',
    land: 'Foundation Garden',
    outcome: 'Build a Python app that processes data and communicates with an API.',
  },
  {
    name: 'February',
    title: 'Machine learning & LLMs',
    land: 'Neural Mountains',
    outcome: 'Train a small classifier and connect a language model to an app.',
  },
  {
    name: 'March',
    title: 'Advanced AI engineering',
    land: 'AI Laboratory',
    outcome: 'Build an assistant that retrieves evidence, uses tools and measures answer quality.',
  },
  {
    name: 'April',
    title: 'Production capstone',
    land: 'Launch Station',
    outcome: 'Test and deploy RepoGuide, your AI documentation assistant for developers.',
  },
]
const syllabus = [
  [
    'Python Fundamentals',
    'Write your first Python programs with variables, loops and functions.',
    'Study planner',
  ],
  [
    'Practical Python',
    'Organize a Python app into modules that read and write files safely.',
    'File organizer',
  ],
  [
    'Developer Tools',
    'Use Git to track a program that reads repository metadata from a web API.',
    'GitHub repository explorer',
  ],
  [
    'Data and Mathematics',
    'Use vectors and descriptive statistics to explain patterns in a dataset.',
    'Data analysis dashboard',
  ],
  [
    'Machine Learning',
    'Train a model to predict the category of a new developer issue.',
    'Issue category predictor',
  ],
  [
    'Deep Learning',
    'Train a small neural network to classify text using PyTorch.',
    'Text classifier',
  ],
  [
    'Large Language Models',
    'Explain how an input becomes tokens, context and a generated response.',
    'Token usage explorer',
  ],
  [
    'LLM Application Development',
    'Turn a model call into a reliable interactive code explanation.',
    'AI code explainer',
  ],
  [
    'Embeddings and Vector Search',
    'Find relevant documents by comparing the meanings of their text.',
    'Semantic document search',
  ],
  [
    'Retrieval-Augmented Generation',
    'Ground answers in retrieved sources and include checkable citations.',
    'Documentation chatbot',
  ],
  [
    'AI Agents and Tools',
    'Build a bounded workflow that safely calls a developer tool.',
    'Developer workflow assistant',
  ],
  [
    'Reliable AI Systems',
    'Measure answer quality, cost and latency on a repeatable test set.',
    'AI evaluation dashboard',
  ],
  [
    'Product and Architecture',
    'Define RepoGuide’s first release and connect the UI, API and database.',
    'RepoGuide foundation',
  ],
  [
    'AI Development',
    'Ingest documentation and return answers with evidence from the right project.',
    'RepoGuide AI backend',
  ],
  [
    'Production Engineering',
    'Protect user data and verify reliability before release.',
    'Release candidate',
  ],
  [
    'Deployment and Launch',
    'Ship a monitored release with a tested recovery plan.',
    'Live RepoGuide app',
  ],
]
export const chapters = syllabus.map(([title, goal, project], index) => ({
  id: index + 1,
  month: Math.floor(index / 4),
  week: (index % 4) + 1,
  title,
  goal,
  project,
}))
export type Chapter = (typeof chapters)[number]
export const chapterPath = (id: number) => '/roadmap/chapter/' + id
export const monthPath = (month: number) => '/roadmap/month/' + (month + 1)
