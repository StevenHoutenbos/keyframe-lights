const D=globalThis,q=D.ShadowRoot&&(D.ShadyCSS===void 0||D.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Z=Symbol(),nt=new WeakMap;let rt=class{constructor(e,t,i){if(this._$cssResult$=!0,i!==Z)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=e,this.t=t}get styleSheet(){let e=this.o;const t=this.t;if(q&&e===void 0){const i=t!==void 0&&t.length===1;i&&(e=nt.get(t)),e===void 0&&((this.o=e=new CSSStyleSheet).replaceSync(this.cssText),i&&nt.set(t,e))}return e}toString(){return this.cssText}};const Mt=e=>new rt(typeof e=="string"?e:e+"",void 0,Z),Ht=(e,...t)=>{const i=e.length===1?e[0]:t.reduce((s,n,r)=>s+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+e[r+1],e[0]);return new rt(i,e,Z)},Ut=(e,t)=>{if(q)e.adoptedStyleSheets=t.map(i=>i instanceof CSSStyleSheet?i:i.styleSheet);else for(const i of t){const s=document.createElement("style"),n=D.litNonce;n!==void 0&&s.setAttribute("nonce",n),s.textContent=i.cssText,e.appendChild(s)}},ot=q?e=>e:e=>e instanceof CSSStyleSheet?(t=>{let i="";for(const s of t.cssRules)i+=s.cssText;return Mt(i)})(e):e,{is:Ot,defineProperty:Lt,getOwnPropertyDescriptor:Nt,getOwnPropertyNames:Rt,getOwnPropertySymbols:Dt,getPrototypeOf:zt}=Object,z=globalThis,at=z.trustedTypes,It=at?at.emptyScript:"",jt=z.reactiveElementPolyfillSupport,M=(e,t)=>e,I={toAttribute(e,t){switch(t){case Boolean:e=e?It:null;break;case Object:case Array:e=e==null?e:JSON.stringify(e)}return e},fromAttribute(e,t){let i=e;switch(t){case Boolean:i=e!==null;break;case Number:i=e===null?null:Number(e);break;case Object:case Array:try{i=JSON.parse(e)}catch{i=null}}return i}},G=(e,t)=>!Ot(e,t),lt={attribute:!0,type:String,converter:I,reflect:!1,useDefault:!1,hasChanged:G};Symbol.metadata??=Symbol("metadata"),z.litPropertyMetadata??=new WeakMap;let k=class extends HTMLElement{static addInitializer(e){this._$Ei(),(this.l??=[]).push(e)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(e,t=lt){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(e)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(e,t),!t.noAccessor){const i=Symbol(),s=this.getPropertyDescriptor(e,i,t);s!==void 0&&Lt(this.prototype,e,s)}}static getPropertyDescriptor(e,t,i){const{get:s,set:n}=Nt(this.prototype,e)??{get(){return this[t]},set(r){this[t]=r}};return{get:s,set(r){const o=s?.call(this);n?.call(this,r),this.requestUpdate(e,o,i)},configurable:!0,enumerable:!0}}static getPropertyOptions(e){return this.elementProperties.get(e)??lt}static _$Ei(){if(this.hasOwnProperty(M("elementProperties")))return;const e=zt(this);e.finalize(),e.l!==void 0&&(this.l=[...e.l]),this.elementProperties=new Map(e.elementProperties)}static finalize(){if(this.hasOwnProperty(M("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(M("properties"))){const t=this.properties,i=[...Rt(t),...Dt(t)];for(const s of i)this.createProperty(s,t[s])}const e=this[Symbol.metadata];if(e!==null){const t=litPropertyMetadata.get(e);if(t!==void 0)for(const[i,s]of t)this.elementProperties.set(i,s)}this._$Eh=new Map;for(const[t,i]of this.elementProperties){const s=this._$Eu(t,i);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(e){const t=[];if(Array.isArray(e)){const i=new Set(e.flat(1/0).reverse());for(const s of i)t.unshift(ot(s))}else e!==void 0&&t.push(ot(e));return t}static _$Eu(e,t){const i=t.attribute;return i===!1?void 0:typeof i=="string"?i:typeof e=="string"?e.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(e=>this.enableUpdating=e),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(e=>e(this))}addController(e){(this._$EO??=new Set).add(e),this.renderRoot!==void 0&&this.isConnected&&e.hostConnected?.()}removeController(e){this._$EO?.delete(e)}_$E_(){const e=new Map,t=this.constructor.elementProperties;for(const i of t.keys())this.hasOwnProperty(i)&&(e.set(i,this[i]),delete this[i]);e.size>0&&(this._$Ep=e)}createRenderRoot(){const e=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Ut(e,this.constructor.elementStyles),e}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(e=>e.hostConnected?.())}enableUpdating(e){}disconnectedCallback(){this._$EO?.forEach(e=>e.hostDisconnected?.())}attributeChangedCallback(e,t,i){this._$AK(e,i)}_$ET(e,t){const i=this.constructor.elementProperties.get(e),s=this.constructor._$Eu(e,i);if(s!==void 0&&i.reflect===!0){const n=(i.converter?.toAttribute!==void 0?i.converter:I).toAttribute(t,i.type);this._$Em=e,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(e,t){const i=this.constructor,s=i._$Eh.get(e);if(s!==void 0&&this._$Em!==s){const n=i.getPropertyOptions(s),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:I;this._$Em=s;const o=r.fromAttribute(t,n.type);this[s]=o??this._$Ej?.get(s)??o,this._$Em=null}}requestUpdate(e,t,i,s=!1,n){if(e!==void 0){const r=this.constructor;if(s===!1&&(n=this[e]),i??=r.getPropertyOptions(e),!((i.hasChanged??G)(n,t)||i.useDefault&&i.reflect&&n===this._$Ej?.get(e)&&!this.hasAttribute(r._$Eu(e,i))))return;this.C(e,t,i)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(e,t,{useDefault:i,reflect:s,wrapped:n},r){i&&!(this._$Ej??=new Map).has(e)&&(this._$Ej.set(e,r??t??this[e]),n!==!0||r!==void 0)||(this._$AL.has(e)||(this.hasUpdated||i||(t=void 0),this._$AL.set(e,t)),s===!0&&this._$Em!==e&&(this._$Eq??=new Set).add(e))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const e=this.scheduleUpdate();return e!=null&&await e,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}const i=this.constructor.elementProperties;if(i.size>0)for(const[s,n]of i){const{wrapped:r}=n,o=this[s];r!==!0||this._$AL.has(s)||o===void 0||this.C(s,void 0,n,o)}}let e=!1;const t=this._$AL;try{e=this.shouldUpdate(t),e?(this.willUpdate(t),this._$EO?.forEach(i=>i.hostUpdate?.()),this.update(t)):this._$EM()}catch(i){throw e=!1,this._$EM(),i}e&&this._$AE(t)}willUpdate(e){}_$AE(e){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(e)),this.updated(e)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(e){return!0}update(e){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(e){}firstUpdated(e){}};k.elementStyles=[],k.shadowRootOptions={mode:"open"},k[M("elementProperties")]=new Map,k[M("finalized")]=new Map,jt?.({ReactiveElement:k}),(z.reactiveElementVersions??=[]).push("2.1.2");const K=globalThis,ht=e=>e,j=K.trustedTypes,ct=j?j.createPolicy("lit-html",{createHTML:e=>e}):void 0,dt="$lit$",v=`lit$${Math.random().toFixed(9).slice(2)}$`,pt="?"+v,Vt=`<${pt}>`,b=document,H=()=>b.createComment(""),U=e=>e===null||typeof e!="object"&&typeof e!="function",F=Array.isArray,Bt=e=>F(e)||typeof e?.[Symbol.iterator]=="function",J=`[ 	
\f\r]`,O=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,ut=/-->/g,mt=/>/g,w=RegExp(`>|${J}(?:([^\\s"'>=/]+)(${J}*=${J}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),gt=/'/g,ft=/"/g,_t=/^(?:script|style|textarea|title)$/i,Wt=e=>(t,...i)=>({_$litType$:e,strings:t,values:i}),u=Wt(1),E=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),$t=new WeakMap,A=b.createTreeWalker(b,129);function yt(e,t){if(!F(e)||!e.hasOwnProperty("raw"))throw Error("invalid template strings array");return ct!==void 0?ct.createHTML(t):t}const qt=(e,t)=>{const i=e.length-1,s=[];let n,r=t===2?"<svg>":t===3?"<math>":"",o=O;for(let l=0;l<i;l++){const a=e[l];let d,p,h=-1,m=0;for(;m<a.length&&(o.lastIndex=m,p=o.exec(a),p!==null);)m=o.lastIndex,o===O?p[1]==="!--"?o=ut:p[1]!==void 0?o=mt:p[2]!==void 0?(_t.test(p[2])&&(n=RegExp("</"+p[2],"g")),o=w):p[3]!==void 0&&(o=w):o===w?p[0]===">"?(o=n??O,h=-1):p[1]===void 0?h=-2:(h=o.lastIndex-p[2].length,d=p[1],o=p[3]===void 0?w:p[3]==='"'?ft:gt):o===ft||o===gt?o=w:o===ut||o===mt?o=O:(o=w,n=void 0);const g=o===w&&e[l+1].startsWith("/>")?" ":"";r+=o===O?a+Vt:h>=0?(s.push(d),a.slice(0,h)+dt+a.slice(h)+v+g):a+v+(h===-2?l:g)}return[yt(e,r+(e[i]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]};class L{constructor({strings:t,_$litType$:i},s){let n;this.parts=[];let r=0,o=0;const l=t.length-1,a=this.parts,[d,p]=qt(t,i);if(this.el=L.createElement(d,s),A.currentNode=this.el.content,i===2||i===3){const h=this.el.content.firstChild;h.replaceWith(...h.childNodes)}for(;(n=A.nextNode())!==null&&a.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(const h of n.getAttributeNames())if(h.endsWith(dt)){const m=p[o++],g=n.getAttribute(h).split(v),f=/([.?@])?(.*)/.exec(m);a.push({type:1,index:r,name:f[2],strings:g,ctor:f[1]==="."?Gt:f[1]==="?"?Kt:f[1]==="@"?Ft:V}),n.removeAttribute(h)}else h.startsWith(v)&&(a.push({type:6,index:r}),n.removeAttribute(h));if(_t.test(n.tagName)){const h=n.textContent.split(v),m=h.length-1;if(m>0){n.textContent=j?j.emptyScript:"";for(let g=0;g<m;g++)n.append(h[g],H()),A.nextNode(),a.push({type:2,index:++r});n.append(h[m],H())}}}else if(n.nodeType===8)if(n.data===pt)a.push({type:2,index:r});else{let h=-1;for(;(h=n.data.indexOf(v,h+1))!==-1;)a.push({type:7,index:r}),h+=v.length-1}r++}}static createElement(t,i){const s=b.createElement("template");return s.innerHTML=t,s}}function S(e,t,i=e,s){if(t===E)return t;let n=s!==void 0?i._$Co?.[s]:i._$Cl;const r=U(t)?void 0:t._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(e),n._$AT(e,i,s)),s!==void 0?(i._$Co??=[])[s]=n:i._$Cl=n),n!==void 0&&(t=S(e,n._$AS(e,t.values),n,s)),t}class Zt{constructor(t,i){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=i}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:i},parts:s}=this._$AD,n=(t?.creationScope??b).importNode(i,!0);A.currentNode=n;let r=A.nextNode(),o=0,l=0,a=s[0];for(;a!==void 0;){if(o===a.index){let d;a.type===2?d=new N(r,r.nextSibling,this,t):a.type===1?d=new a.ctor(r,a.name,a.strings,this,t):a.type===6&&(d=new Jt(r,this,t)),this._$AV.push(d),a=s[++l]}o!==a?.index&&(r=A.nextNode(),o++)}return A.currentNode=b,n}p(t){let i=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,i),i+=s.strings.length-2):s._$AI(t[i])),i++}}class N{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,i,s,n){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=t,this._$AB=i,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const i=this._$AM;return i!==void 0&&t?.nodeType===11&&(t=i.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,i=this){t=S(this,t,i),U(t)?t===c||t==null||t===""?(this._$AH!==c&&this._$AR(),this._$AH=c):t!==this._$AH&&t!==E&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Bt(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==c&&U(this._$AH)?this._$AA.nextSibling.data=t:this.T(b.createTextNode(t)),this._$AH=t}$(t){const{values:i,_$litType$:s}=t,n=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=L.createElement(yt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(i);else{const r=new Zt(n,this),o=r.u(this.options);r.p(i),this.T(o),this._$AH=r}}_$AC(t){let i=$t.get(t.strings);return i===void 0&&$t.set(t.strings,i=new L(t)),i}k(t){F(this._$AH)||(this._$AH=[],this._$AR());const i=this._$AH;let s,n=0;for(const r of t)n===i.length?i.push(s=new N(this.O(H()),this.O(H()),this,this.options)):s=i[n],s._$AI(r),n++;n<i.length&&(this._$AR(s&&s._$AB.nextSibling,n),i.length=n)}_$AR(t=this._$AA.nextSibling,i){for(this._$AP?.(!1,!0,i);t!==this._$AB;){const s=ht(t).nextSibling;ht(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class V{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,i,s,n,r){this.type=1,this._$AH=c,this._$AN=void 0,this.element=t,this.name=i,this._$AM=n,this.options=r,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(t,i=this,s,n){const r=this.strings;let o=!1;if(r===void 0)t=S(this,t,i,0),o=!U(t)||t!==this._$AH&&t!==E,o&&(this._$AH=t);else{const l=t;let a,d;for(t=r[0],a=0;a<r.length-1;a++)d=S(this,l[s+a],i,a),d===E&&(d=this._$AH[a]),o||=!U(d)||d!==this._$AH[a],d===c?t=c:t!==c&&(t+=(d??"")+r[a+1]),this._$AH[a]=d}o&&!n&&this.j(t)}j(t){t===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class Gt extends V{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===c?void 0:t}}class Kt extends V{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==c)}}class Ft extends V{constructor(t,i,s,n,r){super(t,i,s,n,r),this.type=5}_$AI(t,i=this){if((t=S(this,t,i,0)??c)===E)return;const s=this._$AH,n=t===c&&s!==c||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,r=t!==c&&(s===c||n);n&&this.element.removeEventListener(this.name,this,s),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Jt{constructor(t,i,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=i,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){S(this,t)}}const Xt=K.litHtmlPolyfillSupport;Xt?.(L,N),(K.litHtmlVersions??=[]).push("3.3.3");const Yt=(e,t,i)=>{const s=i?.renderBefore??t;let n=s._$litPart$;if(n===void 0){const r=i?.renderBefore??null;s._$litPart$=n=new N(t.insertBefore(H(),r),r,void 0,i??{})}return n._$AI(e),n},X=globalThis;class C extends k{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const i=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Yt(i,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return E}}C._$litElement$=!0,C.finalized=!0,X.litElementHydrateSupport?.({LitElement:C});const Qt=X.litElementPolyfillSupport;Qt?.({LitElement:C}),(X.litElementVersions??=[]).push("4.2.2");const te={attribute:!0,type:String,converter:I,reflect:!1,hasChanged:G},ee=(e=te,t,i)=>{const{kind:s,metadata:n}=i;let r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),s==="setter"&&((e=Object.create(e)).wrapped=!0),r.set(i.name,e),s==="accessor"){const{name:o}=i;return{set(l){const a=t.get.call(this);t.set.call(this,l),this.requestUpdate(o,a,e,!0,l)},init(l){return l!==void 0&&this.C(o,void 0,e,l),l}}}if(s==="setter"){const{name:o}=i;return function(l){const a=this[o];t.call(this,l),this.requestUpdate(o,a,e,!0,l)}}throw Error("Unsupported decorator location: "+s)};function Y(e){return(t,i)=>typeof i=="object"?ee(e,t,i):((s,n,r)=>{const o=n.hasOwnProperty(r);return n.constructor.createProperty(r,s),o?Object.getOwnPropertyDescriptor(n,r):void 0})(e,t,i)}function Q(e){return Y({...e,state:!0,attribute:!1})}const ie="M18,18H6V6H18V18Z",se="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",ne="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";function P(e,t=24){return u`<svg class="icon" viewBox="0 0 24 24" width=${t} height=${t} aria-hidden="true" focusable="false"><path fill="currentColor" d=${e}></path></svg>`}const re="M16.56,5.44L15.11,6.89C16.84,7.94 18,9.83 18,12A6,6 0 0,1 12,18A6,6 0 0,1 6,12C6,9.83 7.16,7.94 8.88,6.88L7.44,5.44C5.36,6.88 4,9.28 4,12A8,8 0 0,0 12,20A8,8 0 0,0 20,12C20,9.28 18.64,6.88 16.56,5.44M13,3H11V13H13",oe="M13,3A9,9 0 0,0 4,12H1L4.89,15.89L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3M12,8V13L16.28,15.54L17,14.33L13.5,12.25V8H12Z",ae="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",vt="Automatic",le=.01,tt=6e4;function bt(e,t){const i=Date.parse(e)-t;return Number.isNaN(i)?null:i<tt?"< 1 min":`${Math.ceil(i/tt)} min`}function he(e,t){const i=_(e.scene_override),s=_(e.scene_override_until);if(!i||!s)return null;const n=Date.parse(s)-t;return Number.isNaN(n)||n<=0?null:{scene:i,timeLeft:`${bt(s,t)} left`,endingSoon:n<tt}}function wt(e,t){if(t.timeline_entity)return t.timeline_entity;const i=e.entities?.[t.entity]?.device_id;if(i&&e.entities){const n=Object.values(e.entities).find(r=>r?.device_id===i&&r.platform==="keyframe_lights"&&r.entity_id.startsWith("select.")&&(r.translation_key===void 0||r.translation_key==="timeline_selection"));if(n)return n.entity_id}const s=`select.${t.entity.split(".")[1]}_timeline_selection`;return e.states[s]?s:void 0}function At(e,t){const i=new Date(e);if(Number.isNaN(i.getTime()))return"";const s=t.locale?.time_format,n=s==="12"?!0:s==="24"?!1:void 0;return new Intl.DateTimeFormat(t.locale?.language??t.language,{hour:n===!1?"2-digit":"numeric",minute:"2-digit",timeZone:t.config?.time_zone,hour12:n}).format(i)}const _=e=>typeof e=="string"&&e?e:void 0;function ce(e,t){switch(e){case"user":return`Held by ${t??"a user"}`;case"automation":return"Held by automation";case"script":return"Held by script";case"service":return"Held by service call";default:return"Held by device"}}function de(e,t,i=Date.now()){const s=e.states[t.entity];if(!s)return null;const n=s.attributes,r=t.name??_(n.friendly_name)??t.entity,o=s.state!=="unavailable"&&s.state!=="unknown",l=s.state==="on",a=typeof n.brightness=="number"?n.brightness:null,d=l&&a!==null?Math.max(1,Math.min(100,Math.round(a/255*100))):0,p=typeof n.dimmer_position=="number"?n.dimmer_position:0,h=Array.isArray(n.held_lights)?n.held_lights.length:0,m=n.manual_hold===!0||h>0,g=Math.abs(p)>le,f=o&&l?he(n,i):null,Pt=l&&(m||g||f!==null),$=[];if(!o)$.push({text:"Unavailable",tone:"muted"});else if(!l)$.push({text:"Off",tone:"muted"});else if($.push({text:`${d}%`,tone:"muted"}),f)$.push({text:f.scene,tone:"hold",truncate:!0},{text:f.timeLeft,tone:"hold"});else if(m){const x=ce(_(n.manual_hold_source),_(n.manual_hold_source_name)),T=bt(_(n.manual_hold_until)??"",i),st=_(n.manual_hold_at);T?$.push({text:`${x} \xB7 back in ${T}`,tone:"hold"}):$.push({text:st?`${x} \xB7 ${At(st,e)}`:x,tone:"hold"})}else if(g)$.push({text:p<0?"Dimmed":"Boosted",tone:"hold"});else if(n.paused===!0)$.push({text:"Timeline paused",tone:"muted"});else{const x=_(n.next_keyframe_at);if(x){const T=_(n.next_keyframe_scene);$.push({text:`Next ${At(x,e)}${T?` ${T}`:""}`,tone:"muted"})}}const R=wt(e,t),y=R?e.states[R]:void 0,W=Array.isArray(y?.attributes.options)?y.attributes.options:[],Tt=y&&R&&W.length>0?{entityId:R,label:_(n.active_timeline_name)??(y.state!==vt?y.state:"Timeline"),selected:y.state!==vt&&W.includes(y.state),options:W,current:y.state}:null;return{name:r,available:o,on:l,percent:d,away:Pt,override:f,status:$,holdDetail:m&&!f?_(n.manual_hold_cause):void 0,timeline:Tt}}function pe(e,t,i){return i<=0?1:Math.max(1,Math.min(100,Math.round((e-t)/i*100)))}var ue=Object.defineProperty,et=(e,t,i,s)=>{for(var n=void 0,r=e.length-1,o;r>=0;r--)(o=e[r])&&(n=o(t,i,n)||n);return n&&ue(t,i,n),n};const xt=5,me=300,ge=1e3,kt=class extends C{constructor(){super(...arguments),this._pending=null,this._countingDown=!1,this._dragging=!1,this._toggle=()=>this._call("light","toggle",{entity_id:this._config.entity}),this._reset=()=>this._call("keyframe_lights","reset",{entity_id:this._config.entity}),this._moreInfo=()=>this.dispatchEvent(new CustomEvent("hass-more-info",{detail:{entityId:this._config.entity},bubbles:!0,composed:!0}))}static getConfigElement(){return document.createElement("keyframe-lights-card-editor")}static getStubConfig(t){return{entity:Object.values(t.entities??{}).find(i=>i?.platform==="keyframe_lights"&&i.entity_id.startsWith("light."))?.entity_id??""}}setConfig(t){if(!t?.entity||!t.entity.startsWith("light."))throw new Error("Choose the Group Light (a light.* entity) of a Light Group.");this._config=t}getCardSize(){return 3}getGridOptions(){return{columns:6,rows:"auto",min_columns:4}}shouldUpdate(t){if(!this._config||!this.hass)return!0;const i=t.get("hass");return t.size!==1||!t.has("hass")||!i?!0:[this._config.entity,this._config.timeline_entity??wt(this.hass,this._config)].some(s=>s&&i.states[s]!==this.hass.states[s])}connectedCallback(){super.connectedCallback(),this._countdown=window.setInterval(()=>{this._countingDown&&this.requestUpdate()},ge)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._countdown),this._countdown=void 0,window.clearTimeout(this._sendTimer),this._sendTimer=void 0}_call(t,i,s){this.hass?.callService(t,i,s)}_selectTimeline(t,i){const s=i.target.value;t.timeline&&s!==t.timeline.current&&this._call("select","select_option",{entity_id:t.timeline.entityId,option:s})}_send(t){window.clearTimeout(this._sendTimer),this._sendTimer=window.setTimeout(()=>{this._sendTimer=void 0,this._call("light","turn_on",{entity_id:this._config.entity,brightness_pct:t})},me)}_drag(t,i){const s=t.currentTarget,n=s.getBoundingClientRect();this._pending=pe(t.clientX,n.left,n.width),i&&(this._dragging=!1,this._send(this._pending),s.releasePointerCapture?.(t.pointerId))}_sliderDown(t){t.currentTarget.setPointerCapture?.(t.pointerId),this._dragging=!0,this._drag(t,!1)}_sliderMove(t){this._dragging&&this._drag(t,!1)}_sliderUp(t){this._dragging&&this._drag(t,!0)}_sliderKey(t,i){const s=t.key==="ArrowRight"||t.key==="ArrowUp"?xt:t.key==="ArrowLeft"||t.key==="ArrowDown"?-xt:0,n=t.key==="Home"?1:t.key==="End"?100:i+s;!s&&t.key!=="Home"&&t.key!=="End"||(t.preventDefault(),this._pending=Math.max(1,Math.min(100,n)),this._send(this._pending))}willUpdate(t){t.has("hass")&&this._pending!==null&&!this._dragging&&this._sendTimer===void 0&&(this._pending=null)}_statusLine(t){const i=t.status,s=i.findIndex(l=>l.truncate),n=l=>l.map((a,d)=>u`${d?" \xB7 ":c}<span class=${a.tone==="hold"?"hold":""}>${a.text}</span>`);if(s<0)return n(i);const r=i[s],o=i[s+1];return u`${n(i.slice(0,s))}${s?" \xB7 ":c}<span class="run"
        ><span class="scene hold">${r.text}</span
        ><span class="rest"> · <span class="hold">${o?.text??""}</span></span></span>`}render(){if(!this._config||!this.hass)return c;const t=de(this.hass,this._config);if(!t)return u`<ha-card><div class="missing">Entity not found: ${this._config.entity}</div></ha-card>`;const i=this._pending??t.percent,s=t.on,n=!t.available;this._countingDown=t.override!==null;const r=t.override?"End":"Reset";return u`<ha-card class=${t.on?"on":"off"}>
      <div class="row head">
        <button class="shape" ?disabled=${n} @click=${this._toggle} aria-label="Toggle ${t.name}">${P(se,24)}</button>
        <button class="text" @click=${this._moreInfo} title=${t.override?`Scene override: ${t.override.scene}`:t.holdDetail??""}>
          <span class="primary">${t.name}</span>
          <span class="secondary">${this._statusLine(t)}</span>
        </button>
        <button class="ctl power" ?disabled=${n} aria-pressed=${t.on} aria-label="Power ${t.name}" @click=${this._toggle}>
          ${P(re,24)}
        </button>
      </div>
      ${s?u`<div
            class="slider"
            role="slider"
            tabindex=${n?-1:0}
            aria-label="Brightness ${t.name}"
            aria-valuemin="1"
            aria-valuemax="100"
            aria-valuenow=${i}
            aria-valuetext="${i}%"
            aria-disabled=${n}
            @pointerdown=${this._sliderDown}
            @pointermove=${this._sliderMove}
            @pointerup=${this._sliderUp}
            @keydown=${o=>this._sliderKey(o,i)}
          >
            <div class="fill" style="width:${i}%"></div>
            <div class="handle" style="left:${i}%"></div>
          </div>`:c}
      ${t.timeline||t.away?u`<div class="foot">
            ${t.timeline?u`<div class="tl">
                  <span class="fbtn" aria-hidden="true">
                    ${P(ne,18)}<span class="t">${t.timeline.label}</span>${t.timeline.selected?u`<span class="pin" title="Selected"></span>`:c}${P(ae,16)}
                  </span>
                  <select
                    aria-label="Timeline for ${t.name}"
                    @change=${o=>this._selectTimeline(t,o)}
                  >
                    ${t.timeline.options.map(o=>u`<option value=${o} ?selected=${o===t.timeline.current}>${o}</option>`)}
                  </select>
                </div>`:u`<span></span>`}
            ${t.away?t.override?u`<button class="fbtn back" @click=${this._reset} title="End the Scene override: the group goes back to how it was" aria-label="End the Scene override on ${t.name}">
                    ${P(ie,18)}${r}
                  </button>`:u`<button class="fbtn back" @click=${this._reset} title="Back to the Timeline: ends the hold and resets the dimmer" aria-label="Reset ${t.name} to the Timeline">
                    ${P(oe,18)}${r}
                  </button>`:c}
          </div>`:c}
    </ha-card>`}};kt.styles=Ht`
    :host {
      /* A long Scene name must not widen a grid column: the card shrinks and the name is cut. */
      min-width: 0;
      --kl-accent: var(--state-light-active-color, #ffa528);
      --kl-hold: var(--warning-color, #ff9800);
      --kl-follow: var(--primary-color, #03a9f4);
      --kl-ctl-bg: color-mix(in srgb, var(--disabled-color, #bdbdbd) 20%, transparent);
      --kl-size: var(--mush-control-height, 42px);
      --kl-radius: var(--mush-control-border-radius, 12px);
      --kl-gap: 12px;
    }
    * {
      box-sizing: border-box;
    }
    ha-card {
      display: flex;
      flex-direction: column;
      gap: var(--kl-gap);
      padding: var(--kl-gap);
      height: 100%;
    }
    button {
      font: inherit;
      color: inherit;
      border: 0;
      background: none;
      padding: 0;
      margin: 0;
      cursor: pointer;
      -webkit-tap-highlight-color: transparent;
    }
    button:disabled {
      cursor: default;
    }
    button:focus-visible,
    .slider:focus-visible {
      outline: 2px solid var(--primary-color);
      outline-offset: 2px;
    }
    .missing {
      padding: 4px;
      color: var(--error-color, #db4437);
    }
    .row {
      display: flex;
      align-items: center;
      gap: var(--kl-gap);
      min-width: 0;
    }
    .shape {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      flex: none;
      display: grid;
      place-items: center;
      color: var(--secondary-text-color);
      background: color-mix(in srgb, var(--secondary-text-color) 20%, transparent);
    }
    .on .shape {
      color: var(--kl-accent);
      background: color-mix(in srgb, var(--kl-accent) 20%, transparent);
    }
    .text {
      flex: 1;
      min-width: 0;
      text-align: left;
      display: flex;
      flex-direction: column;
    }
    .primary {
      font-size: 14px;
      font-weight: 500;
      line-height: 20px;
      color: var(--primary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* Two lines at most: "5% · Held by Dev · 22:50" does not fit in a narrow section. */
    .secondary {
      font-size: 12px;
      line-height: 16px;
      color: var(--secondary-text-color);
      overflow: hidden;
      display: -webkit-box;
      -webkit-line-clamp: 2;
      -webkit-box-orient: vertical;
    }
    .secondary .hold {
      color: var(--kl-hold);
      font-weight: 500;
    }
    /* A long Scene name is cut with an ellipsis; the time left after it never wraps away. */
    .secondary .run {
      display: inline-flex;
      align-items: baseline;
      max-width: 100%;
      min-width: 0;
      vertical-align: bottom;
    }
    .secondary .scene {
      min-width: 0;
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    /* pre keeps the space before the dot: a flex item would otherwise lose its leading space. */
    .secondary .rest {
      flex: none;
      white-space: pre;
    }
    .ctl {
      width: var(--kl-size);
      height: var(--kl-size);
      border-radius: var(--kl-radius);
      flex: none;
      display: grid;
      place-items: center;
      background: var(--kl-ctl-bg);
      color: var(--secondary-text-color);
    }
    .on .ctl.power {
      background: color-mix(in srgb, var(--kl-accent) 20%, transparent);
      color: var(--kl-accent);
    }
    .ctl:disabled {
      opacity: 0.4;
    }
    .slider {
      position: relative;
      height: var(--kl-size);
      border-radius: var(--kl-radius);
      background: var(--kl-ctl-bg);
      overflow: hidden;
      cursor: pointer;
      touch-action: pan-y;
      user-select: none;
    }
    .slider[aria-disabled="true"] {
      opacity: 0.5;
      pointer-events: none;
    }
    .fill {
      position: absolute;
      inset: 0 auto 0 0;
      background: var(--kl-accent);
    }
    .handle {
      position: absolute;
      top: 0;
      bottom: 0;
      width: 4px;
      margin-left: -10px;
      border-radius: 2px;
      background: #fff;
      transform: scaleY(0.4);
      box-shadow: 0 0 2px rgba(0, 0, 0, 0.4);
    }
    .foot {
      display: flex;
      align-items: center;
      justify-content: space-between;
      gap: 8px;
      min-height: 36px;
    }
    .fbtn {
      height: 36px;
      display: inline-flex;
      align-items: center;
      gap: 6px;
      font-size: 13px;
      font-weight: 500;
      color: var(--secondary-text-color);
      min-width: 0;
      border-radius: 8px;
    }
    .fbtn svg {
      flex: none;
    }
    .fbtn .t {
      color: var(--primary-text-color);
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
    .fbtn .pin {
      width: 6px;
      height: 6px;
      border-radius: 50%;
      background: var(--kl-follow);
      flex: none;
    }
    .fbtn.back {
      padding: 0 12px 0 10px;
      border-radius: 10px;
      color: var(--kl-hold);
      background: color-mix(in srgb, var(--kl-hold) 14%, transparent);
    }
    .fbtn.back:hover {
      background: color-mix(in srgb, var(--kl-hold) 24%, transparent);
    }
    /* The picker is the browser's own select laid invisibly over the label: native menu, keyboard and mobile sheet. */
    .tl {
      position: relative;
      min-width: 0;
      padding-right: 4px;
    }
    .tl:hover .t {
      text-decoration: underline;
      text-underline-offset: 3px;
    }
    .tl:focus-within {
      outline: 2px solid var(--primary-color);
      outline-offset: 4px;
      border-radius: 8px;
    }
    .tl select {
      position: absolute;
      inset: 0;
      width: 100%;
      height: 100%;
      opacity: 0;
      cursor: pointer;
      font: inherit;
    }
  `;let B=kt;et([Y({attribute:!1})],B.prototype,"hass"),et([Q()],B.prototype,"_config"),et([Q()],B.prototype,"_pending");var fe=Object.defineProperty,Et=(e,t,i,s)=>{for(var n=void 0,r=e.length-1,o;r>=0;r--)(o=e[r])&&(n=o(t,i,n)||n);return n&&fe(t,i,n),n};const _e=[{name:"entity",required:!0,selector:{entity:{domain:"light",integration:"keyframe_lights"}}},{name:"name",selector:{text:{}}},{name:"timeline_entity",selector:{entity:{domain:"select",integration:"keyframe_lights"}}}],$e={entity:"Light Group (Group Light)",name:"Name",timeline_entity:"Timeline selection (found automatically when empty)"};class it extends C{setConfig(t){this._config=t}_changed(t){t.stopPropagation();const i={...t.detail.value};for(const s of["name","timeline_entity"])i[s]||delete i[s];this.dispatchEvent(new CustomEvent("config-changed",{detail:{config:i},bubbles:!0,composed:!0}))}render(){return!this.hass||!this._config?c:u`<ha-form
      .hass=${this.hass}
      .data=${this._config}
      .schema=${_e}
      .computeLabel=${t=>$e[t.name]??t.name}
      @value-changed=${this._changed}
    ></ha-form>`}}Et([Y({attribute:!1})],it.prototype,"hass"),Et([Q()],it.prototype,"_config");function St(e,t){customElements.get(e)||customElements.define(e,t)}St("keyframe-lights-card",B),St("keyframe-lights-card-editor",it);const Ct=window.customCards??=[];Ct.some(e=>e.type==="keyframe-lights-card")||Ct.push({type:"keyframe-lights-card",name:"Keyframe Lights",description:"A Light Group: power, brightness, its Timeline, and a Reset back to the Timeline.",preview:!0,documentationURL:"https://github.com/StevenHoutenbos/keyframe-lights"});
