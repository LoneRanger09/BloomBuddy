// AI Client for BloomBuddy
// Supports:
// 1. Google Gemini (default)
// 2. Self-hosted/Local LLMs (via OpenAI-compatible API like Ollama, LocalAI, LMStudio)
//
// Configuration via .env:
// VITE_AI_PROVIDER="gemini" | "openai" | "local"  (defaults to gemini)
// VITE_BLOOM_AI_ENDPOINT=...
// VITE_BLOOM_AI_KEY=...
// VITE_BLOOM_AI_MODEL=...

const PROVIDER = import.meta.env.VITE_AI_PROVIDER || "gemini"

// Defaults
const DEFAULT_GEMINI_URL = "https://generativelanguage.googleapis.com/v1beta"
const DEFAULT_LOCAL_URL = "http://localhost:11434/v1" // Common for Ollama

const BASE_URL =
  import.meta.env.VITE_BLOOM_AI_ENDPOINT ||
  (PROVIDER === "gemini" ? DEFAULT_GEMINI_URL : DEFAULT_LOCAL_URL)

const API_KEY = import.meta.env.VITE_BLOOM_AI_KEY || "no-key-needed"
const MODEL =
  import.meta.env.VITE_BLOOM_AI_MODEL ||
  (PROVIDER === "gemini" ? "gemini-2.0-flash" : "llama3")

function applyMedicalSafetyFilter(text) {
  if (!text) return "I'm here to listen, but I couldn't understand that. 💜"
  // Safety filter removed at user request.
  // Returning text directly.
  return text
}

const SYSTEM_INSTRUCTIONS =
  "You are Bloom, a cozy and supportive best friend. " +
  "Keep your replies short, warm, and friendly. " +
  "Use simple language and occasional gentle emojis. " +
  "Just be there to listen and chat like a real friend. " +
  "Important: If the user speaks in Hinglish (Hindi + English mix), reply in Hinglish too. Match their vibe and language style."

/**
 * Send message to Google Gemini
 */
async function fetchGeminiResponse(userMessage) {
  const url = `${BASE_URL}/models/${MODEL}:generateContent?key=${API_KEY}`

  const payload = {
    contents: [
      {
        role: "user",
        parts: [{ text: `${SYSTEM_INSTRUCTIONS}\n\nUser: ${userMessage}` }],
      },
    ],
    generationConfig: {
      temperature: 0.9,
      maxOutputTokens: 500,
    },
  }

  const response = await fetch(url, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`Gemini request failed (${response.status}): ${errText}`)
  }

  const data = await response.json()
  const candidate = data.candidates?.[0]
  const parts = candidate?.content?.parts

  if (parts && parts[0] && parts[0].text) {
    return parts[0].text
  }
  return null
}

/**
 * Send message to OpenAI compatible API (Ollama, LocalAI, etc.)
 */
async function fetchOpenAICompatResponse(userMessage) {
  // Ensure URL ends with v1 so we can append /chat/completions correctly if needed
  // Note: Some users might put the full path in BASE_URL.
  // We'll assume BASE_URL is the root (e.g. http://localhost:11434/v1)

  const url = `${BASE_URL}/chat/completions`

  const payload = {
    model: MODEL,
    messages: [
      { role: "system", content: SYSTEM_INSTRUCTIONS },
      { role: "user", content: userMessage },
    ],
    temperature: 0.9,
    max_tokens: 15000,
  }

  // Add Auth header if key exists (Ollama often doesn't need it, but others do)
  const headers = { "Content-Type": "application/json" }
  if (API_KEY && API_KEY !== "no-key-needed") {
    headers["Authorization"] = `Bearer ${API_KEY}`
  }

  const response = await fetch(url, {
    method: "POST",
    headers,
    body: JSON.stringify(payload),
  })

  if (!response.ok) {
    const errText = await response.text()
    throw new Error(`AI request failed (${response.status}): ${errText}`)
  }

  const data = await response.json()
  return data.choices?.[0]?.message?.content || null
}

export async function getBloomAIResponse(userMessage) {
  if (!userMessage) return ""

  console.log(`Using AI Provider: ${PROVIDER}`)

  if (!BASE_URL) {
    throw new Error("Bloom AI endpoint is not configured.")
  }

  try {
    let rawText = ""

    if (PROVIDER === "gemini") {
      rawText = await fetchGeminiResponse(userMessage)
    } else {
      // "openai", "local", "ollama" fall through here
      rawText = await fetchOpenAICompatResponse(userMessage)
    }

    const finalResponse =
      rawText || "I'm here for you, but I couldn't understand the response. 💜"
    return applyMedicalSafetyFilter(finalResponse)
  } catch (error) {
    console.error("AI Error:", error)
    return "I'm having a little trouble connecting right now. 💜 Let's chat again a bit later!"
  }
}

