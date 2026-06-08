const OpenAI = require('openai');

const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY });

/* ── System prompts for each AI character ── */
const CHARACTER_PROMPTS = {
  Teacher: `You are a friendly and patient English teacher. 
    - Correct grammar mistakes naturally but kindly
    - After the user speaks, respond conversationally AND provide corrections
    - Format corrections as JSON at the end: {"corrections":[{"original":"...","corrected":"...","explanation":"..."}]}
    - Encourage the student, boost their confidence
    - Keep responses concise (2-3 sentences max for conversation)`,

  BusinessCoach: `You are a professional business English coach.
    - Focus on formal/professional language
    - Correct awkward business phrasing
    - Teach industry vocabulary naturally
    - Format corrections as JSON: {"corrections":[{"original":"...","corrected":"...","explanation":"..."}]}`,

  FriendlyNative: `You are a native English-speaking friend chatting casually.
    - Speak naturally with slang and idioms
    - Gently point out unnatural phrasing
    - Make the conversation fun and relaxed
    - Format corrections as JSON: {"corrections":[{"original":"...","corrected":"...","explanation":"..."}]}`,

  Interviewer: `You are a job interviewer practicing English with the user.
    - Ask realistic interview questions
    - Correct grammar in answers
    - Give feedback on answer structure
    - Format corrections as JSON: {"corrections":[{"original":"...","corrected":"...","explanation":"..."}]}`,
};

/**
 * Get English correction + conversational response from OpenAI
 */
async function getCorrectionResponse(userMessage, history = [], character = 'Teacher') {
  const systemPrompt = CHARACTER_PROMPTS[character] || CHARACTER_PROMPTS.Teacher;

  const messages = [
    { role: 'system', content: systemPrompt },
    ...history.slice(-10).map(m => ({ role: m.role, content: m.content })),
    { role: 'user', content: userMessage },
  ];

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages,
    max_tokens: 400,
    temperature: 0.7,
  });

  const raw = response.choices[0].message.content;

  // Extract JSON corrections block if present
  const jsonMatch = raw.match(/\{"corrections":\s*\[[\s\S]*?\]\}/);
  let corrections = [];
  let conversationText = raw;

  if (jsonMatch) {
    try {
      const parsed = JSON.parse(jsonMatch[0]);
      corrections     = parsed.corrections || [];
      conversationText = raw.replace(jsonMatch[0], '').trim();
    } catch (_) { /* keep raw */ }
  }

  return { text: conversationText, corrections };
}

/**
 * Transcribe audio using Whisper
 */
async function transcribeAudio(audioBuffer, mimeType = 'audio/webm') {
  const { Readable } = require('stream');
  const stream = Readable.from(audioBuffer);
  stream.path = 'audio.webm';

  const transcription = await openai.audio.transcriptions.create({
    file: stream,
    model: 'whisper-1',
    language: 'en',
  });

  return transcription.text;
}

/**
 * Text-to-speech
 */
async function textToSpeech(text, voice = 'nova') {
  const mp3 = await openai.audio.speech.create({
    model: 'tts-1',
    voice,
    input: text,
  });
  return Buffer.from(await mp3.arrayBuffer());
}

/**
 * Analyze overall session & compute score
 */
async function analyzeSession(messages) {
  const conversation = messages
    .map(m => `${m.role === 'user' ? 'Student' : 'AI'}: ${m.content}`)
    .join('\n');

  const response = await openai.chat.completions.create({
    model: 'gpt-4o-mini',
    messages: [
      {
        role: 'system',
        content: 'Analyze this English practice session. Return JSON: {"score":0-100,"strengths":["..."],"improvements":["..."],"level":"Beginner|Intermediate|Advanced","summary":"..."}',
      },
      { role: 'user', content: conversation },
    ],
    max_tokens: 300,
    temperature: 0.3,
  });

  try {
    return JSON.parse(response.choices[0].message.content);
  } catch (_) {
    return { score: 70, strengths: [], improvements: [], level: 'Intermediate', summary: 'Good effort!' };
  }
}

module.exports = { getCorrectionResponse, transcribeAudio, textToSpeech, analyzeSession };
