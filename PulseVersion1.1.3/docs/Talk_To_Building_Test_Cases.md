# Pulse v1.1.2 — Talk to Building (Smart Building Agent) · Manual Test Cases

- **Module:** Talk to Building — Smart Building Agent
- **URL:** `https://test.alt-pulse.com/ai-chat`
- **Title:** `Pulse | Smart Building Agent` · **Heading:** `PULSE AI Chatbot`
- **Also available as:** the floating "Talk to My Building" launcher on other pages
- **Role used:** Organization Admin (`orgadmintest@alt-pulse.com`)
- **Automated coverage:** `tests/ai-chat-deep.spec.ts`

> Legend — **P** Positive · **N** Negative · **E** Edge. "Auto" = also automated.
> Answers are streamed by an external n8n AI agent (non-deterministic content/latency).

---

## 1. Page load

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| CHAT-01 | P | Open `/ai-chat` | "PULSE AI Chatbot", greeting "Welcome back, Organization Admin!", Total Energy summary | ✅ |
| CHAT-02 | P | Observe the composer | Textarea "Ask me anything about your building…" + send button | ✅ |
| CHAT-03 | P | Observe quick prompts | Building Overview · Energy Summary · Active Alerts · IEQ Status · Quick Report | ✅ |
| CHAT-04 | E | Reload | Chat page persists | ✅ |

## 2. Sending messages

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| CHAT-05 | P | Type a question + Send | Message appears as a user bubble; textarea clears | ✅ |
| CHAT-06 | P | Wait for the agent | Assistant streams a response ("✨ Analyzing…" then an answer with building data) | ✅ |
| CHAT-07 | P | Press Enter to send | Message is sent (Enter submits) | Manual |
| CHAT-08 | P | Ask about energy ("current energy consumption") | Agent resolves the ALEC org entity and returns the energy figure | Manual |
| CHAT-09 | P | Ask a follow-up | Conversation context is maintained | Manual |
| CHAT-10 | N | Click Send with an empty composer | Nothing is sent (no new message) | ✅ |
| CHAT-11 | N | Send only whitespace | No message sent | Manual |
| CHAT-12 | E | Send a very long message | Composer handles it; message sent; textarea clears | ✅ |
| CHAT-13 | E | Send special characters / emoji | Rendered correctly | Manual |

## 3. Quick prompts

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| CHAT-14 | P | Click **Building Overview** | Sends the prompt; agent responds with an overview | Manual |
| CHAT-15 | P | Click **Energy Summary** | Agent returns the energy summary | Manual |
| CHAT-16 | P | Click **Active Alerts** | Agent returns active alerts | Manual |
| CHAT-17 | P | Click **IEQ Status** | Prompt sent as a user message; agent responds | ✅ |
| CHAT-18 | P | Click **Quick Report** | Agent returns a quick report | Manual |

## 4. Chat window controls (floating launcher)

| ID | Type | Steps | Expected result | Auto |
|----|------|-------|-----------------|:---:|
| CHAT-19 | P | Click "Talk to My Building" on another page | Chat window opens (n8n widget) | ✅ (Home spec) |
| CHAT-20 | P | Expand / fullscreen the chat | Chat enlarges | Manual |
| CHAT-21 | P | Close (✕) the chat | Chat window closes | Manual |
| CHAT-22 | P | Scroll the message history | Older messages load / scroll works | Manual |

## Findings (Talk to Building)

1. The agent is a real n8n workflow that resolves org/site/building entities and returns live building data — responses are streamed and may take several seconds.
2. Deterministic UI behaviours (echoing the user message, clearing the composer, quick-prompt sending, empty-message guard) are automated; AI answer content is verified manually due to non-determinism.
3. The same chat is available via the floating "Talk to My Building" launcher across the app.
