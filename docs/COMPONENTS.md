# Components

Inventory and status. A component moves to **released** only when it meets the Definition of Done in
[AGENTS.md](../AGENTS.md). `Primitives` lists what it builds on; `Phase` is where it is planned.

Status: `planned` · `in progress` · `released (version)`.

## Foundations

| Component      | Primitives                 | Phase | Status  |
| -------------- | -------------------------- | ----- | ------- |
| Button         | Slot                       | 1     | planned |
| IconButton     | Button                     | 1     | planned |
| Badge          | Slot                       | 1     | planned |
| Separator      | Primitive                  | 1     | planned |
| Text           | Slot                       | 5     | planned |
| Heading        | Slot                       | 5     | planned |
| Link           | Slot                       | 5     | planned |
| Avatar         | Primitive                  | 5     | planned |
| Spinner        | —                          | 5     | planned |
| Skeleton       | —                          | 5     | planned |
| Kbd            | —                          | 5     | planned |
| VisuallyHidden | VisuallyHidden (re-export) | 1     | planned |

## Forms

| Component     | Primitives                                                      | Phase | Status  |
| ------------- | --------------------------------------------------------------- | ----- | ------- |
| Field / Label | Field                                                           | 1     | planned |
| Input         | Field                                                           | 1     | planned |
| Checkbox      | Field                                                           | 1     | planned |
| Switch        | Field                                                           | 1     | planned |
| Select        | Popper, Portal, DismissableLayer, FocusScope, Collection, Field | 1     | planned |
| Textarea      | Field                                                           | 5     | planned |
| NativeSelect  | Field                                                           | 5     | planned |
| RadioGroup    | RovingFocusGroup, Field                                         | 5     | planned |
| Slider        | Collection, Field                                               | 5     | planned |
| RangeSlider   | Slider                                                          | 5     | planned |
| Combobox      | Popper, Collection, Field                                       | 5     | planned |
| Autocomplete  | Combobox                                                        | 5     | planned |
| MultiSelect   | Combobox                                                        | 5     | planned |
| Calendar      | RovingFocusGroup                                                | 5     | planned |
| DatePicker    | Calendar, Popover                                               | 5     | planned |
| TimePicker    | Field                                                           | 5     | planned |
| OTPInput      | Field                                                           | 5     | planned |
| PasswordInput | Input                                                           | 5     | planned |
| NumberInput   | Field                                                           | 5     | planned |
| FileUpload    | Field                                                           | 5     | planned |
| ColorPicker   | Slider, Popover                                                 | 5     | planned |

## Overlays

| Component      | Primitives                                                 | Phase | Status  |
| -------------- | ---------------------------------------------------------- | ----- | ------- |
| Tooltip        | Popper, Portal, Presence, DismissableLayer                 | 1     | planned |
| Popover        | Popper, Portal, Presence, DismissableLayer, FocusScope     | 1     | planned |
| Dialog         | Portal, Presence, DismissableLayer, FocusScope, ScrollLock | 1     | planned |
| AlertDialog    | Dialog                                                     | 5     | planned |
| Drawer / Sheet | Dialog                                                     | 5     | planned |
| HoverCard      | Popper, Portal, Presence, DismissableLayer                 | 5     | planned |
| DropdownMenu   | Menu (Popper, RovingFocusGroup, Collection)                | 5     | planned |
| ContextMenu    | Menu                                                       | 5     | planned |
| CommandPalette | Dialog, Combobox                                           | 5     | planned |

## Navigation

| Component        | Primitives                 | Phase | Status  |
| ---------------- | -------------------------- | ----- | ------- |
| Tabs             | RovingFocusGroup, Presence | 1     | planned |
| Accordion        | Collapsible, Collection    | 5     | planned |
| Breadcrumb       | —                          | 5     | planned |
| Pagination       | —                          | 5     | planned |
| NavigationMenu   | Popper, RovingFocusGroup   | 5     | planned |
| Sidebar          | Collapsible, Sheet         | 5     | planned |
| Menubar          | Menu                       | 5     | planned |
| Stepper          | RovingFocusGroup           | 5     | planned |
| BottomNavigation | —                          | 5     | planned |

## Data display

Card · Table · DataTable · List · TreeView · Timeline · Carousel · Progress · EmptyState · Stat · Collapsible ·
ScrollArea · AspectRatio — all Phase 5.

## Feedback

Alert · Toast · Notification · LoadingState · ErrorState · SuccessState — all Phase 5.

## Advanced

ResizablePanels · SplitView · VirtualList · Search · FilterPanel · Rating · TagInput · CodeBlock · CopyButton ·
RichTextEditor · Kanban · DragAndDrop · Charts · FileTree — Phase 5, after their primitives are stable.
