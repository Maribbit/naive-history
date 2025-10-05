Created 3 todos

Read [](file:///c%3A/Users/admin/Desktop/git/naive-history/src/stores/eventStore.ts)

Read [](file:///c%3A/Users/admin/Desktop/git/naive-history/src/stores/railStore.ts)

Completed (1/3) *Review current store architecture*

Starting (2/3) *Assess requirements for quiz game modal*

Completed (2/3) *Assess requirements for quiz game modal*

Taking a close look at the existing Pinia stores and the new quiz modal idea, I’ll map the current responsibilities, clarify what the game feature needs, and finish with a suggested architecture that keeps it decoupled.

## Store observations

- `useEventStore` is a pure data provider: it loads and exposes `RuntimeEvent` data, tracks loading/error state, and offers a lookup helper. It’s agnostic about UI concerns.
- `useRailStore` owns the user’s rail layout: the ordered list of `EventRail` definitions, persistence to local storage, and interactions (add/move/remove/update). Rails are a lightweight view model composed of tags and a relation flag; they don’t hold actual events.
- Auxiliary stores (`tagStore`, `dragTagStore`, device/theme stores, etc.) each handle a focused slice (tag dictionary, drag state, responsive behavior). They’re not tightly coupled to events beyond lookup/interaction.

This separation already favors plugging in new features if they can consume the data read-only.

## Game feature needs

- Trigger context: the game opens from a specific rail, but once started it should work off a snapshot of that rail’s filtered events so gameplay isn’t affected by live rail mutations.
- Modal flow: manage open/close state, current round, selected subset of events per round, player inputs (drag order), results, and scoring summaries. That’s distinct from rails/events state.
- Random sampling & validation: requires derived data (shuffled selections, correct chronological order) but not mutation of `eventStore` or `railStore`.
- Persistence (optional): track past results or settings (difficulty, number of events per round) possibly in session/local storage, yet should not leak into existing stores unless explicitly integrated.
- Internationalization: reuse `useI18n` strings for UI, but not embed translation logic in stores.

## Recommended architecture

- Create a dedicated Pinia store (e.g., `useEventQuizStore`) that receives an immutable payload when a game session begins: the calling component passes the rail ID plus its filtered `RuntimeEvent[]`. The store keeps its own reactive copy (`sessionEvents`) along with derived structures (`rounds`, `currentRoundIndex`, `playerOrder`, `validationState`).
- The existing `railStore` remains unchanged. Components like `EventList` or `EventsView` can provide a “Play” button that computes the filtered events (they already have `getRailRelatedEvents`) and hands them to the quiz store; this keeps filtering logic near the UI while game state stays self-contained.
- For modal orchestration, introduce a small UI-oriented store or composable (e.g., `useModalStore` or `useQuizModal`) that toggles visibility and wires the quiz store into the modal component. This keeps modal state separate from gameplay logic.
- Encapsulate game mechanics (shuffle, scoring) in plain utility modules (`utils/quiz.ts`) so they’re testable and reusable; the quiz store just orchestrates them.
- Optional persistence (high scores, preferred round size) can live in the quiz store with its own local-storage key, mirroring the pattern already used by `railStore`, ensuring no cross-contamination.
- Communication back to rails should be event-based (emit events or provide callbacks) rather than direct store mutation, so the game remains orthogonal: the only required input is the event list, and the only optional output is (for example) an emit to show “review rail” after finishing.

## Notes

No code or commands were run for this analysis.

### Requirements coverage
- Assess store structure suitability: **Done**
- Recommend architectural approach for decoupled quiz modal: **Done**