# FITHUB ARENA UI motion notes

## Research findings

- Apple's Human Interface Guidelines say motion should support feedback and orientation, stay brief and precise, remain optional, and avoid making people wait for a repeated interaction.
- WCAG 2.2 Success Criterion 2.3.3 (Level AAA) recommends that non-essential motion triggered by interaction can be disabled. The W3C explanation notes that motion can cause distraction or discomfort for some people.
- Godot's Tween documentation recommends Tweens for lightweight, code-driven property changes and says to kill an existing Tween when restarting an animation of the same property.
- Microsoft's Windows animation guidance describes hover feedback as a way to make controls feel responsive and advises keeping it fast. This supports small state feedback instead of large decorative movement.

## Applied in the lobby

- Buttons give a small scale response to hover, keyboard focus, and press. The gold focus outline makes keyboard focus visible even when reduced motion is on.
- Modal panels use the existing short fade and scale transition, while progress changes ease to their new values.
- The Inventory header includes **UI MOTION: FULL / UI MOTION: REDUCED**. Reduced mode removes the UI's scale, fade, and camera transition movement for the current run; the same information and controls remain available. It does not pause the character's idle animation or ambient arena lighting.
- Toast messages fade briefly in full-motion mode. A newer toast cancels the previous message's hide timer so fast actions do not cause feedback to disappear early.
- Inventory uses clear rarity color, selected state, category filters, and plain descriptions so information is not communicated through motion alone.
- Inventory entries and equip state are demonstration data held in memory. There are no paid assets, network calls, purchases, rewards, or changes to the character meshes.
- Lucky Spin uses one short, eased wheel turn sequence, disables spin/close controls while it runs, and skips the rotation when reduced UI motion is active. The wheel sectors are sized from the same weights used by the local reward picker, so the visual odds match the selection odds.
- Season Pass progress and tier selection animate briefly and share the same reduced-motion behavior. Its reward cards are previews, so browsing them has no irreversible effect.
- Pass claims are limited to one per unlocked tier for the current run. The demo XP control advances only session XP in explicit 100 XP steps, so level thresholds can be explored without relying on random rewards.

The hover and panel durations are implementation choices for this prototype, not universal standards. They should be reviewed against the actual game window and input devices.

## Sources

- [Apple Human Interface Guidelines: Motion](https://developer.apple.com/design/human-interface-guidelines/motion)
- [W3C WCAG 2.2: Understanding Animation from Interactions](https://www.w3.org/WAI/WCAG22/Understanding/animation-from-interactions.html)
- [Godot 4.8: Tween class](https://docs.godotengine.org/en/4.8/classes/class_tween.html)
- [Microsoft Learn: Animations and transitions](https://learn.microsoft.com/en-us/windows/win32/uxguide/vis-animations)
