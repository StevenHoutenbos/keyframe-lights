# HA Light Plugin

A Home Assistant plugin that drives lights through the day using a personalizable, keyframe-based timeline per group of lights, optionally following the sun.

## Language

### Lights

**Light Group**:
A set of lights (typically one room) that share a scene library, a set of Timelines and one dimmer. A light belongs to at most one Light Group.
_Avoid_: Room, zone, area

**Manual Change**:
A change to a light in a Light Group made by something other than the plugin or its Group Light (another app, automation or scene). A light going unavailable (e.g. switched off at the wall) is not a Manual Change; it rejoins the Timeline when it returns. Neither is switching a light on while its Light Group is off (that switches the whole group on, as its Group Light would) or while the Timeline has it on (it is just put at the Timeline's values), nor switching off the last light that was on (that switches the whole group off).
_Avoid_: Override, external change

**Hold Policy**:
A per-Light-Group choice of how to react to a Manual Change: **Enforce** (put the light back on the Timeline), **Hold Light** (put only that light on Manual Hold) or **Hold Group** (put the whole group on Manual Hold). Under Hold Light or Hold Group, the group's **Hold Release** (minutes, 0 = never) can end a Manual Hold by itself.
_Avoid_: Override mode

**Manual Hold**:
The state of a light, or a whole Light Group, that the Timeline has stopped driving because of a Manual Change. Ends at the next Dimmer Reset, any adjustment of the Group Light, the selection of a Timeline (which also does a Dimmer Reset), or a held light being switched on from outside while the Timeline has it on; the Timeline then takes control again. With a Hold Release set, it also ends when its clock runs out: each hold starts its own clock, and activity on the held light (a change that is not the plugin's own, e.g. a dimmer still being turned) starts it again. The released lights crossfade back over 4 s. The clock does not run during a Scene Override, and a hold that comes back after one gets a fresh clock. If the Timeline cannot drive the group when the clock runs out (paused, previewing, off), the hold just ends with nothing sent.
_Avoid_: Override, manual control, pause

**Scene**:
A named preset of values for each light in a Light Group. Scenes belong to one Light Group's scene library and can be used by any number of that group's keyframes. Not the same as a Home Assistant scene, which can only be imported as a one-time copy.
_Avoid_: Preset, state

**Light Setting**:
The values a Scene gives one light: brightness plus either a colour temperature or a colour, limited to what that light supports.
_Avoid_: Light state, light config

**Scene Default**:
A Light Setting in a Scene that applies to all its lights at once; individual Light Settings override it per light.
_Avoid_: Global setting, all-lights value

**Scene Override**:
A named Scene from a Light Group's own library that takes over the group for a set time (`keyframe_lights.apply_scene`), then hands it back. Starting it snapshots the Dimmer Level, every Manual Hold and the held lights' states, ends the holds and does a Dimmer Reset. When the time runs out, or **Reset** is called while it runs, everything is restored: lights that followed the Timeline rejoin it as it is by then, held lights and groups get their saved states back and are held again, the Dimmer Level returns, and a group that was off goes off again. Any other end (Group Light switched off or adjusted, a Timeline selected, a Manual Change) discards the snapshot, and that action wins. Keyframes that arrive meanwhile do not end it and their flags are skipped.
_Avoid_: Boost, temporary scene, timed hold

### Dimmer

**Group Light**:
The single virtual light that represents a Light Group in Home Assistant; switching or dimming it is how people manually adjust the group.
_Avoid_: Master light, proxy light

**Dimmer Level**:
The manual adjustment set through the Group Light, applied on top of what the Timeline produces. Its neutral point is the scene's own brightness, so the Group Light always shows the brightness actually seen; it is remembered as a position relative to the scene, not as an absolute brightness.
_Avoid_: Override, manual brightness

**Dimmer Response**:
A per-light mapping from how far the Dimmer Level is below neutral to how much of its scene brightness that light gets, so lights can drop out at different levels.
_Avoid_: Lightener curve, brightness map

**Boost**:
A Dimmer Level above neutral: every light in the group, including those off in the scene, rises from its scene brightness toward full, keeping the Timeline's colour unless the group is set to boost toward neutral white.
_Avoid_: Override, full light

**Dimmer Reset**:
Returning the Dimmer Level to neutral so the Timeline is followed exactly; happens at keyframes flagged to reset and whenever the Group Light is turned back on. **Reset** (the dashboard card's button and the `keyframe_lights.reset` service) does a Dimmer Reset and ends every Manual Hold at once. While a Scene Override runs, Reset ends it with restore instead.
_Avoid_: Clear override

### Timeline

**Timeline**:
The ordered sequence of keyframes that drives one Light Group through a day. The Yearly Spans of its keyframes never overlap, so their order is the same every day of the year. A Light Group has one or more Timelines, each assigned to days of the week, so that every day is covered by exactly one.
_Avoid_: Schedule, program, profile

**Active Timeline**:
The Timeline driving a Light Group right now: the one assigned to today's weekday (Automatic), unless a Timeline has been selected, by a person or an automation. A selection stays until it is cleared by choosing Automatic again. On selecting a Timeline, the lights crossfade from their current values to its values for the present time. Transitions cross midnight from one day's Timeline into the next.
_Avoid_: Current schedule, mode

**Yearly Span**:
The earliest-to-latest local clock time a keyframe can fall across the year, after Compression and Clamp Window are applied. For a Clock Keyframe it is a single moment.
_Avoid_: Range, drift

**Pinning**:
The emergency fallback when a Timeline's Yearly Spans overlap anyway (e.g. after the home location changed): a Solar Keyframe that would cross a neighbour is held just next to it, so keyframe order is kept until the Timeline is fixed.
_Avoid_: Clamping, collision handling

**Anchor**:
What a keyframe's time is tied to: a clock time (Clock Keyframe) or a Sun Event plus offset (Solar Keyframe). Keyframes in different Light Groups with the same Anchor are *matching*, regardless of their Compression, Clamp Window or Scene.
_Avoid_: Trigger, time slot

**Clock Keyframe**:
A keyframe anchored to a fixed time of day.
_Avoid_: Static keyframe, timed keyframe

**Solar Keyframe**:
A keyframe anchored to a Sun Event, optionally with an offset, whose actual time shifts through the year.
_Avoid_: Circadian keyframe, dynamic keyframe

**Sun Event**:
A daily solar moment a Solar Keyframe can anchor to: dawn, sunrise, solar noon, sunset, dusk, or the sun crossing a chosen elevation (rising or setting). On days an event does not occur (e.g. polar night), the time from the nearest day on which it did occur is used.
_Avoid_: Solar trigger, sun state

**Compression**:
A 0–100% factor on a Solar Keyframe that scales its yearly variation in local clock time around the midpoint of that variation; 100% follows the sun exactly, 0% is a fixed clock time year-round.
_Avoid_: Scaler, range scale

**Clamp Window**:
An optional earliest/latest bound on a Solar Keyframe's time, applied after Compression.
_Avoid_: Range, limits

### Motion

**Transition**:
How lights move from the previous keyframe's scene into a keyframe's scene; owned by the arriving keyframe. Either a Blend or a Fade.
_Avoid_: Interpolation mode

**Blend**:
A Transition that moves continuously across the whole gap between two keyframes.
_Avoid_: Interpolate, linear

**Fade**:
A Transition that holds the previous scene, then changes over a short fixed duration ending at the keyframe.
_Avoid_: Step, switch

**Easing Curve**:
The shape of a Transition over time (linear, ease-in, ease-out, custom bézier), as in animation tools.
_Avoid_: Interpolation curve, ramp

A light that is off in a scene is treated as brightness 0, so a Transition can dim it all the way to off.

### Power

**Auto On**:
A flag on a keyframe that switches its Light Group on when that keyframe (or its Blend) is reached, even if the group was off. Without it, the Timeline only adjusts a group that is already on and never switches it on by itself.
_Avoid_: Wake group, power-on keyframe

**Timeline Pause**:
A per-Light-Group on/off state, exposed to Home Assistant, that stops the Timeline driving the group entirely (e.g. while nobody is home). Distinct from Manual Hold, which is triggered by a Manual Change.
_Avoid_: Disable, vacation mode

### Editing

**Preview**:
A temporary state in which a Light Group's real lights follow the editor's playhead (scrubbed or played at speed) instead of the Active Timeline. Ends when the editor is left or idle, and is never a Manual Change.
_Avoid_: Test mode, simulation
