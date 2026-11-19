import { KeyframeLightsCard } from "./keyframe-lights-card";
import { KeyframeLightsCardEditor } from "./keyframe-lights-card-editor";

/** customElements.define that tolerates the bundle being loaded twice. */
function define(name: string, ctor: CustomElementConstructor) {
  if (!customElements.get(name)) customElements.define(name, ctor);
}

define("keyframe-lights-card", KeyframeLightsCard);
define("keyframe-lights-card-editor", KeyframeLightsCardEditor);

interface CustomCardEntry {
  type: string;
  name: string;
  description: string;
  preview?: boolean;
  documentationURL?: string;
}

const registry = ((window as unknown as { customCards?: CustomCardEntry[] }).customCards ??= []);
if (!registry.some((card) => card.type === "keyframe-lights-card")) {
  registry.push({
    type: "keyframe-lights-card",
    name: "Keyframe Lights",
    description: "A Light Group: power, brightness, its Timeline, and a Reset back to the Timeline.",
    preview: true,
    documentationURL: "https://github.com/StevenHoutenbos/keyframe-lights",
  });
}
