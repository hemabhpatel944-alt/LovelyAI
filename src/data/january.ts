import { topic, type Lesson } from './model'

export const january: Record<number, Lesson> = {
  1: {
    topics: [
      topic(
        'Python setup',
        'Interpreter and scripts',
        'Watch',
        'Install Python 3 and open your editor. A script is a saved sequence of instructions. Put print("Hello") in hello.py, run it from your terminal and change the message. Compare the result with typing in the Python shell.',
        ['mosh', 'python'],
        0.5,
      ),
      topic(
        'Variables and data types',
        'Strings, numbers and booleans',
        'Read',
        'A name refers to a value. Store a subject, minutes and a completion flag. input() returns text, so convert minutes with int() before adding them. Compare "2" + "3" with 2 + 3.',
        ['python', 'harvard'],
        1,
      ),
      topic(
        'Conditions',
        'Comparisons and if / elif / else',
        'Practice',
        'A condition selects one branch. Print a different suggestion for less than 15 minutes, 15–30 minutes and more than 30 minutes. Test the boundaries 14, 15, 30 and 31.',
        ['conditions', 'mosh'],
        1,
      ),
      topic(
        'Loops',
        'For and while loops',
        'Practice',
        'A for loop visits each item. A while loop repeats while its condition holds. Sum three study sessions using for, then use while to count down the minutes. Update the counter on every pass.',
        ['harvard', 'python'],
        1,
      ),
      topic(
        'Collections',
        'Lists, dictionaries and sets',
        'Read',
        'A list keeps order, a dictionary connects keys to values and a set keeps unique values. Make a list of session dictionaries and count distinct subjects with a set.',
        ['mosh', 'python'],
        1,
      ),
      topic(
        'Functions',
        'Parameters and return values',
        'Build',
        'A function packages a repeatable calculation. Write total_minutes(sessions) to return a number. Print it outside the function so the result can also be used for a weekly target.',
        ['functions', 'harvard'],
        1,
      ),
    ],
    practice:
      'Predict the output of five small snippets. Try string addition, number conversion, a range, an empty list and a function with no return. Run each one and explain any surprises.',
    project:
      'Ask for a subject and available minutes. Use a function to split time into blocks of at most 25 minutes, print the plan and check its total. Reject zero or negative time. A 60-minute session should give 25, 25 and 10.',
    quiz: [
      [
        'input() returns a number when you type 5.',
        false,
        'It returns the string "5". Convert it before doing arithmetic.',
      ],
      [
        'The value 15 passes the test minutes >= 15.',
        true,
        'The equals sign includes the boundary.',
      ],
      ['range(3) produces 1, 2 and 3.', false, 'It starts at zero and stops before 3.'],
      [
        'A set can count unique subjects.',
        true,
        'Duplicates collapse when a list is converted to a set.',
      ],
      [
        'A function can return a total for another calculation.',
        true,
        'return passes a value back to the caller.',
      ],
    ],
  },
  2: {
    topics: [
      topic(
        'Files and exceptions',
        'Paths, text and JSON',
        'Watch',
        'A path locates a file. Use pathlib to list a practice directory, then open a UTF-8 file inside a with block. Decode a JSON list, catch a missing file separately from malformed data and explain which file needs fixing.',
        ['files', 'harvard'],
        1.5,
      ),
      topic(
        'Classes and objects',
        'Instance state and methods',
        'Read',
        'A class defines a shape and behavior. Give a FileEntry a name and a size, then add a method that returns a label. Create two entries and check that editing one leaves the other alone.',
        ['oop', 'harvard'],
      ),
      topic(
        'Packages and modules',
        'Imports and virtual environments',
        'Practice',
        'Split the file reader from the display code. Import it from a separate script. Create an isolated environment with python -m venv .venv and check which interpreter the editor uses. Write down how to recreate it.',
        ['venv', 'python'],
      ),
    ],
    practice:
      'Read three sample files, including one missing file. Show a clear error for the missing file and still list the two valid results.',
    project:
      'Group a sample folder by file extension and write a JSON plan with suggested destinations. Leave originals untouched. Show duplicate names and verify the plan accounts for every sample exactly once.',
    quiz: [
      ['A with block closes an opened file on exit.', true, 'The context manager handles cleanup.'],
      ['Every object must have the same filename.', false, 'Each instance can store its own name.'],
      [
        'An import can reuse a function from another file.',
        true,
        'The module makes its functions available to the importer.',
      ],
      [
        'A missing file and invalid JSON are identical errors.',
        false,
        'The first concerns access and the second concerns the content.',
      ],
      [
        'A virtual environment isolates project packages.',
        true,
        'It keeps separate installed dependencies.',
      ],
    ],
  },
  3: {
    topics: [
      topic(
        'Terminal and Git',
        'Working tree, staging and commits',
        'Watch',
        'Navigate to a new practice folder. Initialize a local repository, add a README and inspect git status before and after staging. Make a small commit, change one line and use git diff to explain the change.',
        ['git', 'github'],
        1.5,
      ),
      topic(
        'GitHub collaboration',
        'Branches, remotes and pull requests',
        'Read',
        'A branch lets you propose changes separately. Create a docs branch and commit a setup tip. Compare it to your main branch. Explain how a remote stores shared history and a pull request invites review before merging.',
        ['github', 'git'],
      ),
      topic(
        'HTTP and REST',
        'GET requests, status codes and JSON',
        'Practice',
        'Fetch public repository metadata using a GET request with a timeout. Inspect the status before reading JSON. Extract the repository name and description. Handle 404 and temporary failures separately and display a useful message.',
        ['requests', 'api'],
      ),
    ],
    practice:
      'Use a saved JSON response to print three fields. Delete one optional field in your sample and supply a readable fallback.',
    project:
      'Ask for a public owner and repository, request its metadata and print its description, language and issue count. Keep a sample response for offline tests. Test a missing repository and a timeout. Record setup steps in Git.',
    quiz: [
      ['Staging automatically publishes changes.', false, 'Staging prepares a local commit.'],
      ['A commit records a snapshot.', true, 'Git can compare snapshots.'],
      ['A GET request can return JSON.', true, 'The server chooses the response format.'],
      ['A 404 response means success.', false, 'The requested resource was not found.'],
      [
        'A pull request always merges immediately.',
        false,
        'It can be reviewed and changed before merging.',
      ],
    ],
  },
  4: {
    topics: [
      topic(
        'NumPy and linear algebra',
        'Vectors, matrices and dot products',
        'Watch',
        'Represent two weeks of daily study minutes as two numeric arrays. Stack them as rows of a matrix and check its shape. Multiply each day by a priority weight and sum to compute a weighted score.',
        ['linear', 'vectors'],
        1.5,
      ),
      topic(
        'Pandas and statistics',
        'Missing data, mean and median',
        'Read',
        'Load a table of study sessions. Inspect its columns and mark missing minutes separately from zero. Group by topic. Compare the mean and median before and after adding a very long session. Which measure better describes a typical day?',
        ['stats', 'data'],
      ),
      topic(
        'Data visualization',
        'Grouping and chart selection',
        'Practice',
        'Plot totals by subject as bars and minutes by date as a line. Label units and axes. Sort dates before plotting and compare every chart total to a manual sum on a tiny dataset.',
        ['data', 'pandas'],
      ),
    ],
    practice:
      'Create a 2 × 3 matrix of minutes. Predict the sum for each day and week before checking both axes in NumPy.',
    project:
      'Load a small CSV of sessions. Build a notebook dashboard showing the median, total minutes, missing rows and two labeled charts. Explain one trend and one limitation. Confirm a fresh run from the first cell reproduces it.',
    quiz: [
      ['Two rows of three values have shape (3, 2).', false, 'Row count comes first.'],
      ['A dot product sums corresponding products.', true, 'Each pair contributes one product.'],
      ['A missing observation always means zero.', false, 'It can mean the value is unknown.'],
      [
        'One extreme value can pull the mean upward.',
        true,
        'The sum includes the full extreme value.',
      ],
      ['A line chart can show minutes over time.', true, 'Ordered dates make the trend visible.'],
    ],
  },
}
