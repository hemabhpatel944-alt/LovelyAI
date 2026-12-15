// Each example includes a small input, the reasoning and an expected result.
export const examples: Record<number, [title: string, body: string, explanation: string]> = {
  1: [
    'Split a study session',
    'def split_minutes(minutes):\n    blocks = []\n    while minutes > 0:\n        size = min(25, minutes)\n        blocks.append(size)\n        minutes -= size\n    return blocks\n\nprint(split_minutes(60))',
    'The first two passes each take 25 minutes. The last takes 10. The loop stops when there are zero minutes left, so the output is [25, 25, 10]. Try predicting the result for 26.',
  ],
  2: [
    'Inspect a folder without moving files',
    'from pathlib import Path\n\nfor file in Path("samples").iterdir():\n    if file.is_file():\n        group = file.suffix.lower() or "other"\n        print(file.name, group)',
    'Create a samples folder with notes.TXT and README. The first belongs to .txt and the second to other. A directory is skipped.',
  ],
  3: [
    'Read a saved response',
    'repo = {"name": "sample", "description": None}\nprint(repo["name"])\nprint(repo.get("description") or "No description")',
    'A field can be present with a null value. The fallback handles both a missing field and an empty description. Test both before making a network request.',
  ],
  4: [
    'Spot an outlier',
    'Minutes     20   25   30   35   190\nMean        300 / 5 = 60\nMedian      30',
    'Four sessions lasted less than the mean. The median describes a typical session better here. Compare the two measures after replacing 190 with 40.',
  ],
  5: [
    'Measure bug detection',
    'Actual bugs       10\nFlagged as bugs    8\nCorrect flags      6\nPrecision       6/8 = 75%\nRecall         6/10 = 60%',
    'Two flagged issues are false alarms and four real bugs were missed. Raising the decision threshold may reduce false alarms at the expense of more misses.',
  ],
  6: [
    'Trace a batch through a layer',
    'import torch\n\nx = torch.zeros(4, 3)\nlayer = torch.nn.Linear(3, 2)\nprint(layer(x).shape)',
    'Each of four examples supplies three features. Each produces two scores, giving torch.Size([4, 2]). Changing only the batch size affects the first dimension.',
  ],
  7: [
    'Budget a prompt',
    'Context limit        4,096 tokens\nInstructions          −256 tokens\nReserved response     −512 tokens\nAvailable for input  3,328 tokens',
    'A 3,400-token input exceeds this plan by 72 tokens. Shorten the context or reprioritize passages before generating. Account for any extra message formatting.',
  ],
  8: [
    'Check the response shape',
    '{"summary":"Adds two inputs","inputs":["a","b"],"caveats":["Types unknown"]}',
    'Check that summary is text and both other fields are lists of strings. With a + b, two strings can concatenate. Use cases with numbers and text to check the explanation.',
  ],
  9: [
    'Compare directions',
    'Query     [1, 0]\nPassage A [2, 0]   cosine = 2 / (1 × 2) = 1\nPassage B [0, 1]   cosine = 0 / (1 × 1) = 0',
    'The first vector points in the same direction as the query. A zero vector has no direction, so handle it before dividing.',
  ],
  10: [
    'Check a citation',
    'S1 · README → Setup     “Run npm ci first.”\nS2 · README → Testing   “Run npm test.”\nQuestion                How do I run the tests?\nAnswer                  Run npm test. [S2]',
    'S2 contains the required instruction. If the question asks for a supported Node version, neither source answers it. Ask for the version requirements.',
  ],
  11: [
    'Trace a bounded workflow',
    '1. Read the question.\n2. Look up a permitted documentation ID.\n3. Return the cited answer or stop with a reason.',
    'A missing section ends the workflow with a clear message. A repeated request for the same missing section should not start an endless loop.',
  ],
  12: [
    'Read an evaluation run',
    'Expected source in top 3     8 of 10\nSupported responses         7 of 10\nCorrect refusals             2 of 2 unknowns',
    'Retrieval succeeds 80% of the time on answerable questions. Review a case where retrieval worked but generation failed before tuning the index.',
  ],
  13: [
    'Draft an API contract',
    'POST /projects/p1/questions\n{"question":"How do I start?"}\n\n200 OK\n{"answer":"Run npm start.", "sources":["s1"]}',
    'Make a mock handler return this fixture. Render one source link, then return an empty source list and check that the interface explains the gap.',
  ],
  14: [
    'Keep the index current',
    'Import 1     A:v1   B:v1\nImport 2     A:v1   B:v2\nWork         reuse A, replace B, remove stale B:v1',
    'Scope identifiers to one project and record the document revision. Repeating the second import should leave two searchable sections.',
  ],
  15: [
    'Check account boundaries',
    'Project owner         200, expected project data\nSigned out            401, no project content\nUnrelated account     403 or 404, no project content',
    'Run the same access checks on question, source, export and history endpoints. Verify that error messages contain no document text.',
  ],
  16: [
    'Rehearse a release',
    'Deploy v2 to staging → smoke test fails\nRestore v1 → check a saved conversation\nVerify a cited answer → record recovery time',
    'Keep a compatible database migration plan. A working homepage alone cannot confirm that indexing, saved conversations and source links survived the change.',
  ],
}
