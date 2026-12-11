# AI interface components: scope

- **Task:** UIL-149, which follows §8 of [anti-slop-references.md](./anti-slop-references.md) (UIL-140).
- **Status:** scope and decisions. No code. The components are built in UIL-161 and its sub-tasks (§6).
- **Accessed:** 2026-12-11.
- **Sources:**
  - The ten UIL-140 references.
  - The agent UI kits that ship these components today: Vercel AI Elements (Apache-2.0), assistant-ui (MIT), beUI's
    "AI Agents" category (MIT free tier) and BoardUI's agent components.
  - The WAI-ARIA APG Feed, Meter and Disclosure patterns, and the ARIA live region roles.

## 1. Decisions

1. **The components go in `ui`, not in a separate package.** They join a new `ai` category with
   `meta.status: 'experimental'` (ADR-020), are exported from `.` like every other component and add no runtime
   dependency (ADR-005). §5 gives the trade-offs.
2. **They are presentational.** They take plain props (text, status, label, input, output) and know no message model,
   no transport and no SDK types. The mapping from an SDK's message parts is one file in the chat block, which the
   user owns once it is copied.
3. **The transcript is never a live region.** One shared announcer speaks completed blocks and state changes, politely
   and throttled. Reasoning, tool input and output, and individual tokens are never announced. §3 sets the policy.
4. **Focus never follows content.** New messages, tool calls and approvals never take focus. The only time focus moves
   is when the element that held it disappears (§4).
5. **Markdown and syntax highlighting are injected.** `StreamingText` takes `render` and `CodeBlock` takes
   `highlight`. The markdown library comes with the chat block (copied source), never in the npm package.
6. **Four generic pieces come first**, because the AI components need them and other parts of the library will use
   them too: a shared live announcer, Meter, a Feed primitive and CodeBlock.

## 2. Candidates and their patterns

What the kits ship, grouped. "Kits" means AI Elements, assistant-ui, beUI and BoardUI. "APG" is the WAI-ARIA Authoring
Practices pattern the part follows.

| Candidate                        | Seen in                                                                     | Pattern and roles                                                                                                 | Live region                                                       | Built on                                    | Where                      |
| -------------------------------- | --------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------- | ------------------------------------------- | -------------------------- |
| **StreamingText**                | AI Elements (Message, Shimmer), beUI Streaming Response, assistant-ui       | Plain text or markdown. `aria-busy` while streaming; caret `aria-hidden`                                          | **None.** It reports completed blocks (`onBlock`) to Conversation | —                                           | `ui`, UIL-166              |
| **Conversation** and ChatMessage | All four kits (Conversation, Thread, Message Scroller, Message Bubble)      | **APG Feed**: `role="feed"`, `article` per message with `aria-posinset` and `aria-setsize`, Page Up and Page Down | **None** on the transcript; it drives the announcer (§3)          | Feed, announcer, CopyButton                 | `ui`, UIL-172              |
| **ThinkingIndicator**            | AI Elements Shimmer, beUI Agent Loading States, BoardUI Agent thinking      | Text label; animation `aria-hidden`                                                                               | None; Conversation says "Thinking" after 1 s                      | —                                           | `ui`, UIL-167              |
| **Reasoning**                    | AI Elements Reasoning and Chain of Thought, assistant-ui Reasoning          | **APG Disclosure**: `button` with `aria-expanded` and `aria-controls`                                             | **Never announced**                                               | Collapsible (UIL-84), StreamingText         | `ui`, UIL-167              |
| **ToolCall**                     | AI Elements Tool, assistant-ui Tool fallback and group, beUI Tool Result    | `ul` of cards; status in text and an icon; input and output behind a **Disclosure**                               | State changes only, through Conversation: "Running X", "X failed" | Collapsible, CodeBlock                      | `ui`, UIL-168              |
| **ToolApproval**                 | AI Elements Confirmation, assistant-ui and beUI Approval Card               | Inline `role="group"`, labelled by its question and described by the action; **not** a dialog                     | "Approval needed: X" (polite)                                     | ToolCall; UIL-148 or AlertDialog when risky | `ui`, UIL-173              |
| **Citation** and SourceList      | AI Elements Inline Citation and Sources, beUI Citations, BoardUI Web search | Marker is a `button` opening a non-modal **Popover**, named "Source 2: title"; `ol` of sources with back-links    | None                                                              | Popover                                     | `ui`, UIL-169              |
| **ContextMeter**                 | AI Elements Context, beUI Context Meter, BoardUI Agent limits, Bencho       | **APG Meter**: `role="meter"` with `aria-valuetext`; breakdown in a Popover                                       | Only when crossing a threshold, once                              | Meter                                       | `ui`, UIL-170              |
| **PromptInput**                  | All four kits (Prompt Input, Composer, attachments)                         | `form` + labelled `textarea`; Enter or Mod+Enter, ignored during IME; one Send/Stop button                        | "Stopped"                                                         | Textarea (UIL-82), UIL-40                   | `ui`, UIL-171              |
| Message actions                  | AI Elements Actions, assistant-ui                                           | Labelled `group` of IconButtons; feedback toggles use `aria-pressed`; branches "2 of 3"                           | Copy says "Copied" (CopyButton)                                   | CopyButton (UIL-145)                        | Part of UIL-172            |
| Plan and todo list               | AI Elements Plan, Queue and Task; beUI Todo List; BoardUI Agent progress    | Ordered list; each step's state in text                                                                           | None; the run block announces steps                               | Steps (UIL-46)                              | Agent run block, UIL-175   |
| Suggestions                      | AI Elements Suggestion, assistant-ui Follow-up suggestions                  | A list of Buttons                                                                                                 | None                                                              | Button                                      | Chat block, UIL-174        |
| Code block                       | All four kits                                                               | `pre`; when scrollable, a focusable `region`                                                                      | None                                                              | CopyButton                                  | `ui` (generic), UIL-165    |
| Model selector                   | AI Elements Model Selector                                                  | Select or Combobox                                                                                                | —                                                                 | Select, Combobox                            | No component; a block slot |
| Error, rate limit, retry         | All kits                                                                    | Alert (UIL-44) with a retry action                                                                                | "Response failed" (polite)                                        | Alert                                       | Chat block                 |

Generic pieces this needs, in `ui`: the **shared live announcer** (UIL-162, split from UIL-41), **Meter** (UIL-163),
the **Feed** primitive (UIL-164) and **CodeBlock** (UIL-165). The notification center and usage blocks (UIL-150) use
Feed and Meter as well.

## 3. Announcement policy

Streaming text must not flood screen readers. This section is the contract; UIL-172 implements it and exports it as
`useConversationAnnouncer`, so an app with its own transcript keeps the same behaviour.

### 3.1 Rejected approaches

- **`role="log"` on the transcript.** It is the role ARIA gives a chat log, but a log is an implicit polite live
  region. Every streamed append is announced, and each screen reader coalesces fast mutations differently. The
  library cannot throttle what the screen reader reads out, nor stop it when the user starts typing.
- **`aria-live` on the streaming message.** The same flood, plus reading half-sentences and unclosed markdown.
- **`aria-busy` alone,** in the hope that the screen reader waits for the end. Support differs between screen
  readers, and a long answer stays silent until it ends. `aria-busy` is still set, as a hint.
- **Moving focus to the new message.** This breaks WCAG 3.2.2 and pulls the user out of the composer while they type.

### 3.2 The mechanism

- One announcer per document (UIL-162): two visually hidden regions, polite and assertive, that exist before any
  message is set.
  - A queue: messages are spoken in order, at most one per second.
  - Coalescing by id: "Running 2 tools" replaces "Running 1 tool" if it has not been spoken yet.
  - Clear then set, so a repeated message is spoken again.
- **The AI components use the polite region only.** Nothing an agent does is worth interrupting what the user is
  reading or typing; errors are also shown in an Alert.
- Under VoiceOver and NVDA, typing usually stops the polite speech that is playing. The user then reads the rest in the
  Feed (Page Up and Page Down). This is intended.

### 3.3 What is announced

| Event                                        | Announcement                                                    | Rule                                      |
| -------------------------------------------- | --------------------------------------------------------------- | ----------------------------------------- |
| Message sent                                 | Nothing                                                         | The user knows                            |
| No text 1 s after sending                    | "Thinking"                                                      | Once per response; never for fast replies |
| Reasoning tokens                             | Nothing                                                         | Never                                     |
| A completed block of the answer (`"blocks"`) | The block in plain text; a code block as "Code block, 12 lines" | Default mode                              |
| Answer finished (`"complete"`)               | The whole answer in plain text                                  | Opt-in                                    |
| Answer finished (`"status"`)                 | "Response ready"                                                | Opt-in, for long-form tools               |
| Tool call starts                             | "Running search the web", coalesced: "Running 3 tools"          | Coalesced by id                           |
| Tool call fails                              | "Search the web failed"                                         | —                                         |
| Tool input and output                        | Nothing                                                         | They are behind a Disclosure              |
| Approval needed                              | "Approval needed: delete 3 files"                               | Focus is not moved (§4)                   |
| User stops the response                      | "Stopped"                                                       | —                                         |
| Response fails                               | "Response failed", with an Alert in the transcript              | Polite, not assertive                     |
| Context crosses 80% or 95%                   | "Context 80% full"                                              | Once per upward crossing                  |
| New message while scrolled up                | "New message below", with a visible "Jump to latest" button     | —                                         |

**Why `"blocks"` is the default.** With `"complete"`, the user hears nothing during a 30-second answer and then a long
text all at once. With tokens, the speech is chopped into fragments. A completed paragraph or list item is the
smallest unit that reads well, and the queue throttles it. The choice is checked with the manual protocol in §7.

## 4. Focus, keyboard and scrolling

- **Never move focus to new content**: messages, tool cards and approvals all appear without taking focus.
- **When the focused element disappears, focus moves to what replaces it.**
  - When an approval is decided, its buttons are replaced by the outcome text ("Approved by you, 14:02",
    `tabindex="-1"`), and focus moves there.
  - Send and Stop are one button with a changing name, so focus stays where it is.
- **The transcript keys come from the APG Feed pattern:**
  - Page Down and Page Up move between messages.
  - Ctrl+End leaves the feed forwards and Ctrl+Home leaves it backwards.
  - Messages are `article`s with an author in text ("You", "Assistant"), never conveyed only by side or colour.
- **Scrolling:**
  - The view sticks to the bottom only while the user is already at the bottom.
  - Otherwise, a "Jump to latest" button appears.
  - Scrolling is instant under reduced motion, and `overflow-anchor` keeps the text in place while content above it
    grows.
- **Composer:**
  - The textarea stays editable during a response.
  - Enter submits and Shift+Enter adds a new line, except during IME composition (UIL-40).
  - The keys are written in the textarea's description.
- **Disclosures** (Reasoning, ToolCall details, long code) follow APG Disclosure. Content that opens or closes on its
  own never moves focus, and never closes while focus is inside it.

## 5. Where they live: `ui` or a separate package

**Decision: `ui`, `ai` category, experimental.** No satellite package now.

| Criterion                   | In `ui` (chosen)                                                                                   | Separate `@getnothing/ai`                                                                 |
| --------------------------- | -------------------------------------------------------------------------------------------------- | ----------------------------------------------------------------------------------------- |
| Runtime dependencies        | None needed once markdown and highlighting are injected. ADR-005 holds                             | Could take a markdown library and SDK types, which is the main reason to split            |
| Contract churn              | `experimental` status (ADR-020 §2) lets these break in any minor while the rest of `ui` stabilises | Own 0.x line                                                                              |
| Registry, CLI, MCP, docs    | Work as they are: `nothing add tool-call`, `llms.txt` and the MCP server read the same `meta.ts`   | Needs a multi-package catalogue (UIL-102 and more), a repository, CI, releases and a site |
| Themes, tokens, tests       | Reused as they are: three themes, `contrast.test.ts`, keyboard story tests                         | Rebuilt or imported across repositories; a change to one primitive is two PRs (ADR-017)   |
| Versioning                  | Each component is a minor of `ui` (ADR-008), like every other component                            | Independent                                                                               |
| CSS weight for non-AI users | Removed by per-component CSS (UIL-120); JS is tree-shaken                                          | None                                                                                      |

The only real reason to split is a runtime dependency, and these components do not need one. The charts package
(UIL-147) splits because a chart engine is unavoidable; nothing here is.

**When to revisit.** Move to a satellite package, following the pattern the UIL-147 ADR sets for charts, if one of
these becomes true:

- a component cannot work without a third-party runtime library;
- the experimental churn starts to block `ui` 1.0;
- or users ask for SDK-bound components (for example, a `useChat`-aware Conversation).

Until then, SDK coupling lives in copied block files that the user owns.

**Out of scope:** none of the following is planned, in `ui` or anywhere else.

- Voice: mic selector, transcription, voice orb or persona. This is a different interaction model and needs its own
  scope.
- Workflow canvas: nodes, edges.
- Generative UI, JSX preview, web preview and sandbox. They run model output as code or HTML, which is a security
  boundary that a component library should not own.
- Image generation, file diff, terminal and stack trace. Each waits for demand.
- Agent-state orbs, border beams, glow and sound. See anti-slop §3.2 and §8.

## 6. Tasks and blocks

All the tasks are on the board, and the AI ones are under the epic **UIL-161**.

| Task        | What                                                       | Blocked by                                        |
| ----------- | ---------------------------------------------------------- | ------------------------------------------------- |
| **UIL-162** | Shared live announcer (sub-task of UIL-41)                 | —                                                 |
| **UIL-163** | Meter component (APG meter), under UIL-68                  | —                                                 |
| **UIL-164** | Feed primitive (APG feed), under UIL-68                    | —                                                 |
| **UIL-165** | CodeBlock component (highlighter injected), under UIL-68   | UIL-145 (CopyButton)                              |
| **UIL-166** | StreamingText and the `ai` category                        | —                                                 |
| **UIL-167** | ThinkingIndicator and Reasoning                            | UIL-84 (Collapsible), UIL-166                     |
| **UIL-168** | ToolCall card                                              | UIL-84, UIL-165, UIL-166                          |
| **UIL-169** | Citation and SourceList                                    | UIL-166                                           |
| **UIL-170** | ContextMeter                                               | UIL-163, UIL-162, UIL-166                         |
| **UIL-171** | PromptInput (composer)                                     | UIL-82 (Textarea), UIL-40 (IME), UIL-166          |
| **UIL-172** | Conversation and ChatMessage, with the announcement policy | UIL-164, UIL-162, UIL-166, UIL-145                |
| **UIL-173** | ToolApproval card                                          | UIL-168                                           |
| **UIL-174** | Block: assistant chat panel                                | UIL-96 (block format), UIL-167 to UIL-173         |
| **UIL-175** | Block: agent run (activity and approvals)                  | UIL-96, UIL-170, UIL-172, UIL-173, UIL-46 (Steps) |

UIL-162 to UIL-166 can start in parallel today.

**Blocks** (format of UIL-96: `block:<slug>`, copied as source, data in props, no network):

- `block:assistant-chat` (UIL-174) uses every component above. It works as a full page and as a side panel.
  - One file maps Vercel AI SDK `UIMessage` parts to the components.
  - One file wraps a streaming-safe markdown library, chosen and licence-checked in that task.
  - Both files are the user's once copied, which is how SDK churn stays out of `ui`.
- `block:agent-run` (UIL-175) is an autonomous agent's run rather than a chat: the plan in Steps, an activity Feed of
  ToolCalls, pending approvals pinned with a count, and the ContextMeter.
- The usage and billing block (UIL-150) can reuse Meter (UIL-163) and ContextMeter.

## 7. To verify before any of these is marked stable

The jsdom tests check the DOM and the order of announcements. Only a manual run checks what is actually spoken. Each
announcer and Conversation PR writes down its result for these four checks:

1. **VoiceOver + Safari (macOS) and NVDA + Firefox (Windows).**
   - Send a prompt that produces a 6-paragraph answer with a code block and two tool calls.
   - Expected: "Thinking", the tool lines, then the paragraphs one by one, then "Code block, N lines". No fragments
     and no repeats.
2. **The same run while the user is typing in the composer.** Typing interrupts the speech, nothing is queued for
   minutes, and the text can be read in the Feed.
3. **Feed reading mode.** Page Up and Page Down move between messages in both screen readers. APG calls these keys
   recommended rather than an established convention, so the result is recorded either way.
4. **Approval.** "Approval needed" is announced. After Approve, focus lands on the outcome text and never on `body`.

## 8. Visual rules from UIL-140

- **Surfaces.**
  - Tool cards and approvals use the ring tier (UIL-142), with no shadow.
  - Recommendation: assistant messages have no bubble, and only the user's messages sit on a surface, so the answer
    reads as a document rather than a chat bubble.
- **Status is text first.**
  - Every state (running, failed, waiting, approved) has a word and an icon, and colour is a third cue.
  - Durations and token counts use `tabular-nums` (UIL-143).
- **Motion.**
  - Allowed: the thinking shimmer on the label only, a 2px blur swap on status changes (UIL-141), and Disclosure
    height.
  - Not allowed: per-token fades, typewriter effects, pulsing orbs or looping decoration on finished content.
  - Under reduced motion, everything stays functional and nothing moves.
- **No AI clichés.** No sparkles icon, no purple-to-pink gradient, no glow and no glass, following beUI's brand rules
  and DESIGN.md.

## 9. Sources

- WAI-ARIA APG: [Feed](https://www.w3.org/WAI/ARIA/apg/patterns/feed/),
  [Meter](https://www.w3.org/WAI/ARIA/apg/patterns/meter/),
  [Disclosure](https://www.w3.org/WAI/ARIA/apg/patterns/disclosure/). Read on 2026-12-11.
- Vercel AI Elements, [elements.ai-sdk.dev](https://elements.ai-sdk.dev/), Apache-2.0
  ([LICENSE](https://github.com/vercel/ai-elements/blob/main/LICENSE)). The site says the project moves to shadcn/ui
  and is deprecated at the end of November 2026. Its component list is used here as an inventory only.
- assistant-ui, [assistant-ui.com/components](https://www.assistant-ui.com/components), MIT.
- beUI, [beui.dev/components/agents](https://beui.dev/components/agents): 20 "AI Agents" components; free tier MIT
  (see anti-slop §2).
- BoardUI, [boardui.com](https://www.boardui.com): agent components named on the homepage; the free and Pro terms
  are in anti-slop §2.
- No code was read or ported for this scope. Porting rules are in anti-slop §9.
