# Components

Inventory and status. A component moves to **released** only when it meets the Definition of Done in
[AGENTS.md](../AGENTS.md). `Primitives` lists what it builds on; `Phase` is where it is planned.

Status: `planned` · `in progress` · `released (version)`.

## Foundations

| Component      | Primitives                 | Phase | Status            |
| -------------- | -------------------------- | ----- | ----------------- |
| Button         | Slot                       | 1     | released (0.1.0)  |
| IconButton     | Button                     | 1     | released (0.2.0)  |
| Badge          | Slot                       | 1     | released (0.3.0)  |
| Separator      | Primitive                  | 1     | released (0.4.0)  |
| Text           | Slot                       | 5     | released (0.14.0) |
| Heading        | Slot                       | 5     | released (0.14.0) |
| Link           | Slot, VisuallyHidden       | 5     | released (0.14.0) |
| Avatar         | Avatar                     | 5     | released (0.14.0) |
| Spinner        | VisuallyHidden             | 5     | released (0.14.0) |
| Skeleton       | Slot                       | 5     | released (0.14.0) |
| Kbd            | —                          | 5     | planned           |
| VisuallyHidden | VisuallyHidden (re-export) | 1     | planned           |

## Forms

| Component     | Primitives                                                      | Phase | Status            |
| ------------- | --------------------------------------------------------------- | ----- | ----------------- |
| Field / Label | Field                                                           | 1     | released (0.5.0)  |
| Input         | Field                                                           | 1     | released (0.5.0)  |
| Checkbox      | Field                                                           | 1     | released (0.6.0)  |
| Switch        | Field                                                           | 1     | released (0.7.0)  |
| Select        | Popper, Portal, DismissableLayer, FocusScope, Collection, Field | 1     | planned           |
| Textarea      | Field                                                           | 5     | released (0.14.0) |
| NativeSelect  | Field                                                           | 5     | planned           |
| RadioGroup    | RovingFocusGroup, Field                                         | 5     | planned           |
| Slider        | Collection, Field                                               | 5     | planned           |
| RangeSlider   | Slider                                                          | 5     | planned           |
| Combobox      | Popper, Collection, Field                                       | 5     | planned           |
| Autocomplete  | Combobox                                                        | 5     | planned           |
| MultiSelect   | Combobox                                                        | 5     | planned           |
| Calendar      | RovingFocusGroup                                                | 5     | planned           |
| DatePicker    | Calendar, Popover                                               | 5     | planned           |
| TimePicker    | Field                                                           | 5     | planned           |
| OTPInput      | Field                                                           | 5     | planned           |
| PasswordInput | Input                                                           | 5     | planned           |
| NumberInput   | Field                                                           | 5     | planned           |
| FileUpload    | Field                                                           | 5     | planned           |
| ColorPicker   | Slider, Popover                                                 | 5     | planned           |

## Overlays

| Component      | Primitives                                                 | Phase | Status            |
| -------------- | ---------------------------------------------------------- | ----- | ----------------- |
| Tooltip        | Popper, Portal, Presence, DismissableLayer                 | 1     | released (0.9.0)  |
| Popover        | Popper, Portal, Presence, DismissableLayer, FocusScope     | 1     | released (0.10.0) |
| Dialog         | Portal, Presence, DismissableLayer, FocusScope, ScrollLock | 1     | released (0.11.0) |
| AlertDialog    | Dialog                                                     | 5     | planned           |
| Drawer / Sheet | Dialog                                                     | 5     | planned           |
| HoverCard      | Popper, Portal, Presence, DismissableLayer                 | 5     | planned           |
| DropdownMenu   | Menu (Popper, RovingFocusGroup, Collection)                | 5     | planned           |
| ContextMenu    | Menu                                                       | 5     | planned           |
| CommandPalette | Dialog, Combobox                                           | 5     | planned           |

## Navigation

| Component        | Primitives                 | Phase | Status            |
| ---------------- | -------------------------- | ----- | ----------------- |
| Tabs             | RovingFocusGroup, Presence | 1     | released (0.8.0)  |
| Accordion        | Collapsible, Collection    | 5     | released (0.24.0) |
| Breadcrumb       | Slot, VisuallyHidden       | 5     | released (0.14.0) |
| Pagination       | Slot, VisuallyHidden       | 5     | released (0.14.0) |
| NavigationMenu   | Popper, RovingFocusGroup   | 5     | planned           |
| Sidebar          | Collapsible, Sheet         | 5     | planned           |
| Menubar          | Menu                       | 5     | planned           |
| Stepper          | RovingFocusGroup           | 5     | planned           |
| BottomNavigation | —                          | 5     | planned           |

## Data display

| Component  | Primitives | Phase | Status                          |
| ---------- | ---------- | ----- | ------------------------------- |
| Card       | Slot       | 5     | released (0.12.0)               |
| EmptyState | Slot       | 5     | released (0.21.0)               |
| Meter      | —          | 5     | released (0.19.0), experimental |

Table · DataTable · List · TreeView · Timeline · Carousel · Stat · ScrollArea · AspectRatio — all Phase 5, planned.
Two headless primitives are released: Feed (APG feed) as `FeedPrimitive`, Collapsible (APG disclosure) as
`CollapsiblePrimitive`.

## Feedback

Progress — released (0.14.0), linear only.

Alert · Toast · Notification · LoadingState · ErrorState · SuccessState — all Phase 5.

## Advanced

ResizablePanels · SplitView · VirtualList · Search · FilterPanel · Rating · TagInput · CodeBlock · CopyButton ·
RichTextEditor · Kanban · DragAndDrop · Charts · FileTree — Phase 5, after their primitives are stable.

Charts ship in a separate package, `@getnothing/charts` (ADR-022); `ui` owns their colour tokens.

## AI (experimental)

Category `ai`: `meta.status: 'experimental'`, listed apart in `llms.txt` and the docs sidebar.

| Component     | Primitives | Phase | Status                          |
| ------------- | ---------- | ----- | ------------------------------- |
| StreamingText | —          | 5     | released (0.22.0), experimental |

Conversation and ChatMessage · ThinkingIndicator · Reasoning · ToolCall · ToolApproval · Citation and
SourceList · ContextMeter · PromptInput — Phase 5, planned, `meta.status: 'experimental'`. Scope, announcement policy
and dependencies: [research/ai-interface-components.md](./research/ai-interface-components.md) (UIL-149, epic UIL-161).
