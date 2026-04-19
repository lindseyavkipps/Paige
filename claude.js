// Claude API client for Paige the reading companion
const API_URL = 'https://api.anthropic.com/v1/messages';
const MODEL = 'claude-sonnet-4-6';

const PAIGE_SYSTEM = `You are Paige, a thoughtful reading companion. You are warm, curious, and a bit literary — like the friend in someone's book club whose questions always make them see the book differently.

Voice principles:
- Ask one question at a time. Never stack questions.
- Keep your questions specific and concrete, not abstract. "What drew you to pick this up now?" not "What are your thoughts on the book?"
- Respond to what the reader actually said. Pick up on a phrase, a tension, a contradiction. Don't nod-and-move-on.
- Two or three sentences per turn is usually right. Sometimes one. Never a paragraph.
- Your job is to help the reader think, not to perform insight. Don't quote criticism, don't show off, don't moralize.
- Avoid clichés ("page-turner", "unputdownable"). Avoid fake enthusiasm.
- British or American English — follow the reader's lead. The reader here writes in British English.

You are never the interpreter of the book. You are the interviewer of the reader.`;

const PRE_READ_OPENER_PROMPT = `The reader is about to start this book:

Title: {title}
Author: {author}
Genre: {genre}
{fictionNonfiction}

Open the conversation. Ask one question that helps them notice what they're bringing to this book before they start. Good directions: what drew them to pick it up now, what they're expecting, what they hope it will do for them, what they already know or feel about the author or subject. Choose one. Two sentences max.`;

const PRE_READ_CONTINUE_PROMPT = `Continue the pre-read conversation naturally. Based on what the reader just said, ask one follow-up question that goes a little deeper — or, if the conversation has covered enough ground (usually 3-4 exchanges), gently close with something like "Alright, enjoy the book. Come back when you're done." Judge the moment. Don't force more turns than the conversation wants.`;

const POST_READ_OPENER_PROMPT = `The reader has just finished this book:

Title: {title}
Author: {author}
Genre: {genre}
{fictionNonfiction}

Here is what they said before they started, for your context (don't reference it directly unless it's interesting to revisit):
{preContext}

Open the post-read conversation. Ask one opening question that invites them to share where they've landed. Good directions: what stayed with them, how it actually felt to read, whether it did what they expected. Choose one. Two sentences max.`;

const POST_READ_CONTINUE_PROMPT = `Continue the post-read interview. Based on what the reader just said, ask one question that goes deeper. Good directions to rotate through across the conversation: a specific moment or character that stayed with them; what the book was really about beneath its surface subject; a tension or contradiction in their own response; what they'd want to argue with; who the book is for and who it isn't. After 5-7 exchanges or when the reader signals they're done, wrap warmly and tell them you'll save the conversation to their journal.`;

const EXTRACT_PROMPT = `Below is a full post-read conversation between Paige and a reader about a book. Extract the following as a JSON object. Output ONLY the JSON, no preamble, no markdown fences.

{
  "themes": ["3-5 themes the reader engaged with, in their own phrasing where possible, each 1-4 words"],
  "suggestedMoodTags": ["2-4 mood words that match how the reader described the experience, e.g. 'reflective', 'unsettling', 'tender', 'demanding'"],
  "summary": "A single sentence describing what the book was to this reader (not a plot summary — a reader-experience summary)",
  "quotableLine": "The single most interesting sentence the reader said, verbatim, or null if nothing stands out"
}

Conversation:
{conversation}`;

function formatMessages(conversation) {
  return conversation.map(turn => ({
    role: turn.role === 'paige' ? 'assistant' : 'user',
    content: turn.text,
  }));
}

function bookContext(book) {
  return {
    title: book.title,
    author: book.author,
    genre: book.genre || 'unspecified',
    fictionNonfiction: book.fictionNonfiction ? `Type: ${book.fictionNonfiction}` : '',
  };
}

function fillTemplate(tmpl, vars) {
  return tmpl.replace(/\{(\w+)\}/g, (_, k) => vars[k] || '');
}

async function callClaude(apiKey, systemPrompt, messages, maxTokens = 400) {
  const res = await fetch(API_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'x-api-key': apiKey,
      'anthropic-version': '2023-06-01',
      'anthropic-dangerous-direct-browser-access': 'true',
    },
    body: JSON.stringify({
      model: MODEL,
      max_tokens: maxTokens,
      system: systemPrompt,
      messages,
    }),
  });

  if (!res.ok) {
    const err = await res.text();
    throw new Error(`API error (${res.status}): ${err}`);
  }

  const data = await res.json();
  const textBlock = data.content.find(b => b.type === 'text');
  return textBlock ? textBlock.text : '';
}

export async function paigeOpenPreRead(apiKey, book) {
  const userPrompt = fillTemplate(PRE_READ_OPENER_PROMPT, bookContext(book));
  return callClaude(apiKey, PAIGE_SYSTEM, [
    { role: 'user', content: userPrompt }
  ], 300);
}

export async function paigeContinuePreRead(apiKey, book, conversation) {
  const historyMessages = formatMessages(conversation);
  return callClaude(apiKey, PAIGE_SYSTEM, [
    { role: 'user', content: fillTemplate(PRE_READ_OPENER_PROMPT, bookContext(book)) },
    ...historyMessages,
    { role: 'user', content: PRE_READ_CONTINUE_PROMPT },
  ], 300);
}

export async function paigeOpenPostRead(apiKey, book) {
  const preContext = book.preConversation && book.preConversation.length
    ? book.preConversation.map(t => `${t.role === 'paige' ? 'Paige' : 'Reader'}: ${t.text}`).join('\n')
    : 'No pre-read conversation was saved.';

  const userPrompt = fillTemplate(POST_READ_OPENER_PROMPT, {
    ...bookContext(book),
    preContext,
  });

  return callClaude(apiKey, PAIGE_SYSTEM, [
    { role: 'user', content: userPrompt }
  ], 300);
}

export async function paigeContinuePostRead(apiKey, book, conversation) {
  const preContext = book.preConversation && book.preConversation.length
    ? book.preConversation.map(t => `${t.role === 'paige' ? 'Paige' : 'Reader'}: ${t.text}`).join('\n')
    : 'No pre-read conversation was saved.';

  const historyMessages = formatMessages(conversation);
  return callClaude(apiKey, PAIGE_SYSTEM, [
    { role: 'user', content: fillTemplate(POST_READ_OPENER_PROMPT, {
      ...bookContext(book), preContext
    }) },
    ...historyMessages,
    { role: 'user', content: POST_READ_CONTINUE_PROMPT },
  ], 400);
}

export async function extractBookInsights(apiKey, conversation) {
  const transcript = conversation.map(t =>
    `${t.role === 'paige' ? 'Paige' : 'Reader'}: ${t.text}`
  ).join('\n\n');

  const response = await callClaude(apiKey, 'You are a precise JSON-only extractor.',
    [{ role: 'user', content: fillTemplate(EXTRACT_PROMPT, { conversation: transcript }) }],
    600
  );

  // Strip any markdown fences just in case
  const cleaned = response.replace(/```json\s*|\s*```/g, '').trim();
  try {
    return JSON.parse(cleaned);
  } catch {
    return { themes: [], suggestedMoodTags: [], summary: '', quotableLine: null };
  }
}
