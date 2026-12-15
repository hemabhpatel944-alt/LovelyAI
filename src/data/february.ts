import { topic, type Lesson } from './model'

export const february: Record<number, Lesson> = {
  5: {
    topics: [
      topic(
        'Learning from examples',
        'Features, labels and baselines',
        'Watch',
        'Classification predicts a category. Regression predicts a quantity. For issue routing, use the title as input and bug or feature as the label. Predict the most common training label every time to establish a baseline.',
        ['ml', 'machine'],
        1.5,
      ),
      topic(
        'Training and validation',
        'Splits, pipelines and overfitting',
        'Read',
        'Hold out test issues before building a vocabulary. Fit a text vectorizer and a logistic regression classifier together on training rows. Compare training and validation scores. A widening gap can mean the model memorized training examples.',
        ['machine', 'ml'],
      ),
      topic(
        'Model evaluation',
        'Confusion matrix, precision and recall',
        'Practice',
        'Make a table of actual versus predicted bug labels. Precision asks how many predicted bugs are bugs. Recall asks how many actual bugs you caught. Examine a false negative and decide which error matters more.',
        ['ml', 'machine'],
      ),
    ],
    practice:
      'Create ten labelled examples with only two bugs. Compute accuracy and bug recall for a classifier that always predicts feature. Explain why 80% accuracy can hide poor results.',
    project:
      'Write at least 30 synthetic issue titles across two categories. Split by category proportion and train a text classification pipeline. Compare against the majority baseline on held-out examples, show a confusion matrix and explain two errors.',
    quiz: [
      [
        'Regression predicts a numeric quantity.',
        true,
        'Examples include minutes to resolve an issue.',
      ],
      ['A label is the target to predict.', true, 'Training pairs map features to a label.'],
      [
        'Fit your vocabulary on all test examples first.',
        false,
        'That leaks information from the evaluation set.',
      ],
      [
        'Perfect training accuracy guarantees good predictions.',
        false,
        'An overfit model can memorize the training set.',
      ],
      [
        'Recall counts how many real positives were found.',
        true,
        'Divide true positives by all actual positives.',
      ],
    ],
  },
  6: {
    topics: [
      topic(
        'Tensors',
        'Dimensions, batches and weights',
        'Watch',
        'A tensor is an array with a shape. Make four rows of three numbers in PyTorch. A linear layer with three inputs and two outputs produces two scores per row. Predict the output shape before printing it.',
        ['torch', 'pytorch'],
        1.5,
      ),
      topic(
        'Neural networks',
        'Layers, activations and loss',
        'Read',
        'Pass word counts through a linear layer, ReLU and another linear layer. The nonlinearity lets layers learn more flexible patterns. Compare raw scores to integer class labels with cross-entropy loss.',
        ['pytorch', 'bourke'],
      ),
      topic(
        'Gradient descent',
        'Backpropagation and evaluation',
        'Practice',
        'Clear gradients, compute the forward pass, call backward on the loss and step the optimizer. Track a small validation split in evaluation mode without gradients. Compare two learning rates using the same split.',
        ['torch', 'backprop'],
      ),
    ],
    practice:
      'Train on just four examples until loss falls. Inspect shapes at each layer and record the first and last losses. Explain why this is a debugging check.',
    project:
      'Reuse the issue dataset with a small vocabulary and a two-layer PyTorch network. Save weights and vocabulary, reload them and reproduce one prediction. Compare held-out errors with Chapter 5.',
    quiz: [
      ['A batch of four three-feature rows has shape (4, 3).', true, 'Rows are examples.'],
      [
        'ReLU maps negative inputs to zero.',
        true,
        'Its output is the larger of the input and zero.',
      ],
      [
        'The optimizer calculates labels from filenames.',
        false,
        'The training data supplies labels.',
      ],
      [
        'Calling backward alone updates all weights.',
        false,
        'It calculates gradients. The optimizer takes the step.',
      ],
      [
        'Validation examples should update model weights.',
        false,
        'Use validation to measure generalization.',
      ],
    ],
  },
  7: {
    topics: [
      topic(
        'Tokenization',
        'Subwords and context budgets',
        'Watch',
        'A tokenizer maps text fragments to integer IDs. Encode a sentence and a code sample using one tokenizer. Count IDs, decode them and compare the results with word counts. Reserve space for the model’s reply.',
        ['deep', 'llm'],
        1.5,
      ),
      topic(
        'Transformer blocks',
        'Embeddings, positions and attention',
        'Read',
        'A token starts as a vector. Position information represents order. Attention combines information from earlier tokens using relevance weights. Trace what “it” refers to in two sentences that differ by one noun.',
        ['attention', 'deep'],
      ),
      topic(
        'Inference',
        'Next-token prediction and decoding',
        'Practice',
        'Each step estimates a distribution over possible continuations. Compare choosing the highest probability token with sampling. Generate three short replies to a fixed prompt and note differences in consistency and accuracy.',
        ['llm', 'deep'],
      ),
    ],
    practice:
      'Given a 4096-token window, reserve 512 for output and 256 for instructions. Calculate the remaining input budget, then test a local tokenizer with a paragraph near that limit.',
    project:
      'Build a small tool accepting pasted prose and code. Name the tokenizer, show word and token counts and warn when the selected input plus reserved output exceeds the window. Verify empty input and an exact fit.',
    quiz: [
      [
        'One word always corresponds to one token.',
        false,
        'A word may split into multiple pieces.',
      ],
      [
        'The answer takes part of the context budget.',
        true,
        'Plan space for both input and output.',
      ],
      [
        'Attention can use information from earlier tokens.',
        true,
        'It combines weighted token representations.',
      ],
      ['A fluent response guarantees factual accuracy.', false, 'Likely text can still be wrong.'],
      [
        'Sampling can yield different continuations.',
        true,
        'Several next tokens can have nonzero probabilities.',
      ],
    ],
  },
  8: {
    topics: [
      topic(
        'Model clients',
        'Requests, instructions and timeouts',
        'Watch',
        'Use a local model or a server-side client. Supply a short snippet as data and request a plain-language explanation. Keep credentials outside the browser. Put a time limit on the call and log only its duration and outcome.',
        ['apps', 'agent'],
        1.5,
      ),
      topic(
        'Prompt design',
        'Examples and structured output',
        'Read',
        'Define fields for summary, inputs and caveats. Give the model one worked example and ask it to identify missing context. Validate the returned shape and types before showing a result. Test a response with a missing field.',
        ['structure', 'apps'],
      ),
      topic(
        'Streaming',
        'Partial responses and cancellation',
        'Practice',
        'A streamed reply arrives in pieces. Append chunks to a draft, then validate the final object. Handle interruption by keeping the partial reply clearly labelled. Test cancellation using a mocked stream with a delay.',
        ['streaming', 'apps'],
      ),
    ],
    practice:
      'Compare a vague prompt with a version that specifies audience, input boundaries and output fields. Use the same three snippets and count valid responses.',
    project:
      'Build an explainer that accepts a short code sample and returns a summary, inputs and limitations. Never execute submitted code. Support cancellation, an empty input message and a graceful response to malformed output. Include a fixture to run without a key.',
    quiz: [
      [
        'It is fine to embed private provider keys in frontend code.',
        false,
        'A browser exposes bundled values. Keep private keys on the server.',
      ],
      [
        'A typed schema can catch missing fields.',
        true,
        'A validator checks the required structure.',
      ],
      [
        'Valid JSON guarantees a correct explanation.',
        false,
        'Structure and factual quality require separate checks.',
      ],
      [
        'Streaming shows partial output before completion.',
        true,
        'The interface can update as chunks arrive.',
      ],
      [
        'A timeout limits how long a request waits.',
        true,
        'Give the user a way to retry a timed-out request.',
      ],
    ],
  },
}
