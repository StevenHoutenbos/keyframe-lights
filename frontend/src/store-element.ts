import { LitElement } from "lit";

import { store } from "./store";

/** Base element: re-renders on every store change. */
export class StoreElement extends LitElement {
  private _onStore = () => this.requestUpdate();
  override connectedCallback() {
    super.connectedCallback();
    store.addEventListener("change", this._onStore);
    this.requestUpdate();
  }
  override disconnectedCallback() {
    super.disconnectedCallback();
    store.removeEventListener("change", this._onStore);
  }
}
