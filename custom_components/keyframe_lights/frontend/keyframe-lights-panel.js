const Ie=globalThis,Ge=Ie.ShadowRoot&&(Ie.ShadyCSS===void 0||Ie.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,qe=Symbol(),ht=new WeakMap;let pt=class{constructor(n,e,t){if(this._$cssResult$=!0,t!==qe)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=n,this.t=e}get styleSheet(){let n=this.o;const e=this.t;if(Ge&&n===void 0){const t=e!==void 0&&e.length===1;t&&(n=ht.get(e)),n===void 0&&((this.o=n=new CSSStyleSheet).replaceSync(this.cssText),t&&ht.set(e,n))}return n}toString(){return this.cssText}};const $s=n=>new pt(typeof n=="string"?n:n+"",void 0,qe),I=(n,...e)=>{const t=n.length===1?n[0]:e.reduce((s,i,a)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(i)+n[a+1],n[0]);return new pt(t,n,qe)},ks=(n,e)=>{if(Ge)n.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const t of e){const s=document.createElement("style"),i=Ie.litNonce;i!==void 0&&s.setAttribute("nonce",i),s.textContent=t.cssText,n.appendChild(s)}},ut=Ge?n=>n:n=>n instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return $s(t)})(n):n,{is:xs,defineProperty:ws,getOwnPropertyDescriptor:Ss,getOwnPropertyNames:Ms,getOwnPropertySymbols:Cs,getPrototypeOf:As}=Object,He=globalThis,gt=He.trustedTypes,Ls=gt?gt.emptyScript:"",Ts=He.reactiveElementPolyfillSupport,me=(n,e)=>n,Oe={toAttribute(n,e){switch(e){case Boolean:n=n?Ls:null;break;case Object:case Array:n=n==null?n:JSON.stringify(n)}return n},fromAttribute(n,e){let t=n;switch(e){case Boolean:t=n!==null;break;case Number:t=n===null?null:Number(n);break;case Object:case Array:try{t=JSON.parse(n)}catch{t=null}}return t}},Ze=(n,e)=>!xs(n,e),mt={attribute:!0,type:String,converter:Oe,reflect:!1,useDefault:!1,hasChanged:Ze};Symbol.metadata??=Symbol("metadata"),He.litPropertyMetadata??=new WeakMap;let re=class extends HTMLElement{static addInitializer(n){this._$Ei(),(this.l??=[]).push(n)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(n,e=mt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(n)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(n,e),!e.noAccessor){const t=Symbol(),s=this.getPropertyDescriptor(n,t,e);s!==void 0&&ws(this.prototype,n,s)}}static getPropertyDescriptor(n,e,t){const{get:s,set:i}=Ss(this.prototype,n)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){const r=s?.call(this);i?.call(this,a),this.requestUpdate(n,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(n){return this.elementProperties.get(n)??mt}static _$Ei(){if(this.hasOwnProperty(me("elementProperties")))return;const n=As(this);n.finalize(),n.l!==void 0&&(this.l=[...n.l]),this.elementProperties=new Map(n.elementProperties)}static finalize(){if(this.hasOwnProperty(me("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(me("properties"))){const e=this.properties,t=[...Ms(e),...Cs(e)];for(const s of t)this.createProperty(s,e[s])}const n=this[Symbol.metadata];if(n!==null){const e=litPropertyMetadata.get(n);if(e!==void 0)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(n){const e=[];if(Array.isArray(n)){const t=new Set(n.flat(1/0).reverse());for(const s of t)e.unshift(ut(s))}else n!==void 0&&e.push(ut(n));return e}static _$Eu(n,e){const t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof n=="string"?n.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(n=>this.enableUpdating=n),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(n=>n(this))}addController(n){(this._$EO??=new Set).add(n),this.renderRoot!==void 0&&this.isConnected&&n.hostConnected?.()}removeController(n){this._$EO?.delete(n)}_$E_(){const n=new Map,e=this.constructor.elementProperties;for(const t of e.keys())this.hasOwnProperty(t)&&(n.set(t,this[t]),delete this[t]);n.size>0&&(this._$Ep=n)}createRenderRoot(){const n=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return ks(n,this.constructor.elementStyles),n}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(n=>n.hostConnected?.())}enableUpdating(n){}disconnectedCallback(){this._$EO?.forEach(n=>n.hostDisconnected?.())}attributeChangedCallback(n,e,t){this._$AK(n,t)}_$ET(n,e){const t=this.constructor.elementProperties.get(n),s=this.constructor._$Eu(n,t);if(s!==void 0&&t.reflect===!0){const i=(t.converter?.toAttribute!==void 0?t.converter:Oe).toAttribute(e,t.type);this._$Em=n,i==null?this.removeAttribute(s):this.setAttribute(s,i),this._$Em=null}}_$AK(n,e){const t=this.constructor,s=t._$Eh.get(n);if(s!==void 0&&this._$Em!==s){const i=t.getPropertyOptions(s),a=typeof i.converter=="function"?{fromAttribute:i.converter}:i.converter?.fromAttribute!==void 0?i.converter:Oe;this._$Em=s;const r=a.fromAttribute(e,i.type);this[s]=r??this._$Ej?.get(s)??r,this._$Em=null}}requestUpdate(n,e,t,s=!1,i){if(n!==void 0){const a=this.constructor;if(s===!1&&(i=this[n]),t??=a.getPropertyOptions(n),!((t.hasChanged??Ze)(i,e)||t.useDefault&&t.reflect&&i===this._$Ej?.get(n)&&!this.hasAttribute(a._$Eu(n,t))))return;this.C(n,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(n,e,{useDefault:t,reflect:s,wrapped:i},a){t&&!(this._$Ej??=new Map).has(n)&&(this._$Ej.set(n,a??e??this[n]),i!==!0||a!==void 0)||(this._$AL.has(n)||(this.hasUpdated||t||(e=void 0),this._$AL.set(n,e)),s===!0&&this._$Em!==n&&(this._$Eq??=new Set).add(n))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const n=this.scheduleUpdate();return n!=null&&await n,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[s,i]of this._$Ep)this[s]=i;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[s,i]of t){const{wrapped:a}=i,r=this[s];a!==!0||this._$AL.has(s)||r===void 0||this.C(s,void 0,i,r)}}let n=!1;const e=this._$AL;try{n=this.shouldUpdate(e),n?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw n=!1,this._$EM(),t}n&&this._$AE(e)}willUpdate(n){}_$AE(n){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(n)),this.updated(n)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(n){return!0}update(n){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(n){}firstUpdated(n){}};re.elementStyles=[],re.shadowRootOptions={mode:"open"},re[me("elementProperties")]=new Map,re[me("finalized")]=new Map,Ts?.({ReactiveElement:re}),(He.reactiveElementVersions??=[]).push("2.1.2");const Be=globalThis,_t=n=>n,Ee=Be.trustedTypes,ft=Ee?Ee.createPolicy("lit-html",{createHTML:n=>n}):void 0,vt="$lit$",B=`lit$${Math.random().toFixed(9).slice(2)}$`,bt="?"+B,Is=`<${bt}>`,Y=document,_e=()=>Y.createComment(""),fe=n=>n===null||typeof n!="object"&&typeof n!="function",Fe=Array.isArray,Hs=n=>Fe(n)||typeof n?.[Symbol.iterator]=="function",We=`[ 	
\f\r]`,ve=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,yt=/-->/g,$t=/>/g,Q=RegExp(`>|${We}(?:([^\\s"'>=/]+)(${We}*=${We}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),kt=/'/g,xt=/"/g,wt=/^(?:script|style|textarea|title)$/i,Os=n=>(e,...t)=>({_$litType$:n,strings:e,values:t}),o=Os(1),oe=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),St=new WeakMap,ee=Y.createTreeWalker(Y,129);function Mt(n,e){if(!Fe(n)||!n.hasOwnProperty("raw"))throw Error("invalid template strings array");return ft!==void 0?ft.createHTML(e):e}const Es=(n,e)=>{const t=n.length-1,s=[];let i,a=e===2?"<svg>":e===3?"<math>":"",r=ve;for(let l=0;l<t;l++){const c=n[l];let h,u,g=-1,b=0;for(;b<c.length&&(r.lastIndex=b,u=r.exec(c),u!==null);)b=r.lastIndex,r===ve?u[1]==="!--"?r=yt:u[1]!==void 0?r=$t:u[2]!==void 0?(wt.test(u[2])&&(i=RegExp("</"+u[2],"g")),r=Q):u[3]!==void 0&&(r=Q):r===Q?u[0]===">"?(r=i??ve,g=-1):u[1]===void 0?g=-2:(g=r.lastIndex-u[2].length,h=u[1],r=u[3]===void 0?Q:u[3]==='"'?xt:kt):r===xt||r===kt?r=Q:r===yt||r===$t?r=ve:(r=Q,i=void 0);const _=r===Q&&n[l+1].startsWith("/>")?" ":"";a+=r===ve?c+Is:g>=0?(s.push(h),c.slice(0,g)+vt+c.slice(g)+B+_):c+B+(g===-2?l:_)}return[Mt(n,a+(n[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]};class Le{constructor({strings:e,_$litType$:t},s){let i;this.parts=[];let a=0,r=0;const l=e.length-1,c=this.parts,[h,u]=Es(e,t);if(this.el=Le.createElement(h,s),ee.currentNode=this.el.content,t===2||t===3){const g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(i=ee.nextNode())!==null&&c.length<l;){if(i.nodeType===1){if(i.hasAttributes())for(const g of i.getAttributeNames())if(g.endsWith(vt)){const b=u[r++],_=i.getAttribute(g).split(B),z=/([.?@])?(.*)/.exec(b);c.push({type:1,index:a,name:z[2],strings:_,ctor:z[1]==="."?Ds:z[1]==="?"?Ps:z[1]==="@"?js:Ne}),i.removeAttribute(g)}else g.startsWith(B)&&(c.push({type:6,index:a}),i.removeAttribute(g));if(wt.test(i.tagName)){const g=i.textContent.split(B),b=g.length-1;if(b>0){i.textContent=Ee?Ee.emptyScript:"";for(let _=0;_<b;_++)i.append(g[_],_e()),ee.nextNode(),c.push({type:2,index:++a});i.append(g[b],_e())}}}else if(i.nodeType===8)if(i.data===bt)c.push({type:2,index:a});else{let g=-1;for(;(g=i.data.indexOf(B,g+1))!==-1;)c.push({type:7,index:a}),g+=B.length-1}a++}}static createElement(e,t){const s=Y.createElement("template");return s.innerHTML=e,s}}function le(n,e,t=n,s){if(e===oe)return e;let i=s!==void 0?t._$Co?.[s]:t._$Cl;const a=fe(e)?void 0:e._$litDirective$;return i?.constructor!==a&&(i?._$AO?.(!1),a===void 0?i=void 0:(i=new a(n),i._$AT(n,t,s)),s!==void 0?(t._$Co??=[])[s]=i:t._$Cl=i),i!==void 0&&(e=le(n,i._$AS(n,e.values),i,s)),e}class Ns{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,i=(e?.creationScope??Y).importNode(t,!0);ee.currentNode=i;let a=ee.nextNode(),r=0,l=0,c=s[0];for(;c!==void 0;){if(r===c.index){let h;c.type===2?h=new Te(a,a.nextSibling,this,e):c.type===1?h=new c.ctor(a,c.name,c.strings,this,e):c.type===6&&(h=new zs(a,this,e)),this._$AV.push(h),c=s[++l]}r!==c?.index&&(a=ee.nextNode(),r++)}return ee.currentNode=Y,i}p(e){let t=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class Te{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,i){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=i,this._$Cv=i?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=le(this,e,t),fe(e)?e===d||e==null||e===""?(this._$AH!==d&&this._$AR(),this._$AH=d):e!==this._$AH&&e!==oe&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):Hs(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==d&&fe(this._$AH)?this._$AA.nextSibling.data=e:this.T(Y.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,i=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=Le.createElement(Mt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===i)this._$AH.p(t);else{const a=new Ns(i,this),r=a.u(this.options);a.p(t),this.T(r),this._$AH=a}}_$AC(e){let t=St.get(e.strings);return t===void 0&&St.set(e.strings,t=new Le(e)),t}k(e){Fe(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,i=0;for(const a of e)i===t.length?t.push(s=new Te(this.O(_e()),this.O(_e()),this,this.options)):s=t[i],s._$AI(a),i++;i<t.length&&(this._$AR(s&&s._$AB.nextSibling,i),t.length=i)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const s=_t(e).nextSibling;_t(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}}class Ne{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,i,a){this.type=1,this._$AH=d,this._$AN=void 0,this.element=e,this.name=t,this._$AM=i,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(e,t=this,s,i){const a=this.strings;let r=!1;if(a===void 0)e=le(this,e,t,0),r=!fe(e)||e!==this._$AH&&e!==oe,r&&(this._$AH=e);else{const l=e;let c,h;for(e=a[0],c=0;c<a.length-1;c++)h=le(this,l[s+c],t,c),h===oe&&(h=this._$AH[c]),r||=!fe(h)||h!==this._$AH[c],h===d?e=d:e!==d&&(e+=(h??"")+a[c+1]),this._$AH[c]=h}r&&!i&&this.j(e)}j(e){e===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Ds extends Ne{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===d?void 0:e}}class Ps extends Ne{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==d)}}class js extends Ne{constructor(e,t,s,i,a){super(e,t,s,i,a),this.type=5}_$AI(e,t=this){if((e=le(this,e,t,0)??d)===oe)return;const s=this._$AH,i=e===d&&s!==d||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,a=e!==d&&(s===d||i);i&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class zs{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){le(this,e)}}const Ks=Be.litHtmlPolyfillSupport;Ks?.(Le,Te),(Be.litHtmlVersions??=[]).push("3.3.3");const Us=(n,e,t)=>{const s=t?.renderBefore??e;let i=s._$litPart$;if(i===void 0){const a=t?.renderBefore??null;s._$litPart$=i=new Te(e.insertBefore(_e(),a),a,void 0,t??{})}return i._$AI(n),i},Je=globalThis;class A extends re{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Us(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return oe}}A._$litElement$=!0,A.finalized=!0,Je.litElementHydrateSupport?.({LitElement:A});const Vs=Je.litElementPolyfillSupport;Vs?.({LitElement:A}),(Je.litElementVersions??=[]).push("4.2.2");const Rs={attribute:!0,type:String,converter:Oe,reflect:!1,hasChanged:Ze},Gs=(n=Rs,e,t)=>{const{kind:s,metadata:i}=t;let a=globalThis.litPropertyMetadata.get(i);if(a===void 0&&globalThis.litPropertyMetadata.set(i,a=new Map),s==="setter"&&((n=Object.create(n)).wrapped=!0),a.set(t.name,n),s==="accessor"){const{name:r}=t;return{set(l){const c=e.get.call(this);e.set.call(this,l),this.requestUpdate(r,c,n,!0,l)},init(l){return l!==void 0&&this.C(r,void 0,n,l),l}}}if(s==="setter"){const{name:r}=t;return function(l){const c=this[r];e.call(this,l),this.requestUpdate(r,c,n,!0,l)}}throw Error("Unsupported decorator location: "+s)};function p(n){return(e,t)=>typeof t=="object"?Gs(n,e,t):((s,i,a)=>{const r=i.hasOwnProperty(a);return i.constructor.createProperty(a,s),r?Object.getOwnPropertyDescriptor(i,a):void 0})(n,e,t)}function m(n){return p({...n,state:!0,attribute:!1})}const E="keyframe_lights",qs=n=>n.connection.sendMessagePromise({type:`${E}/config`}),Zs=n=>n.connection.sendMessagePromise({type:`${E}/lights`}),Ct=(n,e)=>n.connection.sendMessagePromise({type:`${E}/validate`,group:e}),At=(n,e)=>n.connection.sendMessagePromise({type:`${E}/group/save`,group:e}),Bs=(n,e)=>n.connection.sendMessagePromise({type:`${E}/group/delete`,group_id:e}),Lt=(n,e,t,s,i=5)=>n.connection.sendMessagePromise({type:`${E}/evaluate`,group:e,timeline_id:t,date:s,step_minutes:i}),Fs=(n,e)=>n.connection.sendMessagePromise({type:`${E}/capture`,entity_ids:e}),Ws=(n,e)=>n.connection.subscribeMessage(e,{type:`${E}/status/subscribe`}),Js=(n,e,t,s,i,a=240,r=60)=>n.connection.subscribeMessage(i,{type:`${E}/preview/play`,group:e,timeline_id:t,date:s,start_minute:a,duration_s:r}),Xs=(n,e,t)=>n.connection.sendMessagePromise({type:`${E}/preview/scene`,group:e,scene:t}),Tt=(n,e)=>n.connection.sendMessagePromise({type:`${E}/preview/stop`,group_id:e}),Ys=(n,e,t)=>n.connection.sendMessagePromise({type:`${E}/hold/release`,group_id:e,...t?{entity_id:t}:{}});function Xe(n){if(n&&typeof n=="object"&&"code"in n){const e=n.code;return typeof e=="string"?e:e!=null?String(e):void 0}}function j(n){return n&&typeof n=="object"&&"message"in n&&typeof n.message=="string"?n.message:typeof n=="string"?n:"Unknown error"}function K(){const n=new Uint8Array(10);(globalThis.crypto??window.crypto).getRandomValues(n);const e="abcdefghijklmnopqrstuvwxyz0123456789";let t=e[n[0]%26];for(let s=1;s<n.length;s++)t+=e[n[s]%e.length];return t}const De=n=>structuredClone(n);function Pe(n,e){const t=De(n);return e(t),t}function be(n,e){let t;const s=(...i)=>{window.clearTimeout(t),t=window.setTimeout(()=>n(...i),e)};return s.cancel=()=>window.clearTimeout(t),s}function v(n,e,t){n.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}const $=1440;function H(n){if(!n)return null;const e=/^(\d{1,2}):(\d{2})/.exec(n);return e?Number(e[1])*60+Number(e[2]):null}function q(n){const e=(Math.round(n)%$+$)%$;return`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`}function It(n){if(!n)return"";const e=n>0?"+":"\u2212",t=Math.abs(Math.round(n)),s=Math.floor(t/60),i=t%60;return` ${e} ${s?`${s} h`:""}${s&&i?" ":""}${i?`${i} min`:""}`}function Ht(n){const e=new Date;try{const t=new Intl.DateTimeFormat("en-CA",{timeZone:n,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(e),s=i=>t.find(a=>a.type===i)?.value??"00";return{date:`${s("year")}-${s("month")}-${s("day")}`,minute:Number(s("hour"))*60+Number(s("minute"))}}catch{const t=s=>String(s).padStart(2,"0");return{date:`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`,minute:e.getHours()*60+e.getMinutes()}}}const Ot=n=>String(n).padStart(2,"0");function Et(n,e){const t=new Date(Date.UTC(n,0,e));return`${t.getUTCFullYear()}-${Ot(t.getUTCMonth()+1)}-${Ot(t.getUTCDate())}`}function Nt(n){const[e,t,s]=n.split("-").map(Number);return Math.round((Date.UTC(e,t-1,s)-Date.UTC(e,0,1))/864e5)+1}function Dt(n){return n%4===0&&n%100!==0||n%400===0?366:365}function Ye(n){const[e,t,s]=n.split("-").map(Number);return(new Date(Date.UTC(e,t-1,s)).getUTCDay()+6)%7}function de(n,e){const[t,s,i]=n.split("-").map(Number);try{return new Intl.DateTimeFormat(e||void 0,{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(t,s-1,i)))}catch{return n}}const Pt=["Mo","Tu","We","Th","Fr","Sa","Su"],ce=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],je={enforce:{label:"Enforce",help:"Put the light back on the Timeline after a Manual Change."},hold_light:{label:"Hold Light",help:"Put only the changed light on Manual Hold."},hold_group:{label:"Hold Group",help:"Put the whole Light Group on Manual Hold."}},Qe={dawn:"Dawn",sunrise:"Sunrise",noon:"Solar noon",sunset:"Sunset",dusk:"Dusk",elevation:"Sun elevation"},jt={linear:"Linear",ease_in:"Ease in",ease_out:"Ease out",ease_in_out:"Ease in-out"};function et([n,e,t]){return`#${[n,e,t].map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}`}function Qs(n){const e=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(n.trim());return e?[parseInt(e[1],16),parseInt(e[2],16),parseInt(e[3],16)]:[255,255,255]}function zt(n){const e=Math.max(1e3,Math.min(4e4,n))/100;let t,s,i;e<=66?(t=255,s=99.4708025861*Math.log(e)-161.1195681661,i=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),s=288.1221695283*Math.pow(e-60,-.0755148492),i=255);const a=r=>Math.max(0,Math.min(255,Math.round(r)));return[a(t),a(s),a(i)]}const F=n=>`rgb(${n[0]}, ${n[1]}, ${n[2]})`,ei={brightness:!0,color_temp:!1,color:!1,min_kelvin:null,max_kelvin:null},tt=2e3,st=6500;function ye(){return{on:null,brightness:null,color_temp_kelvin:null,rgb_color:null}}function it(n,e){return e.find(t=>t.entity_id===n)?.capabilities??ei}function ti(n){if(!n.length)return{brightness:!0,color_temp:!0,color:!0,min_kelvin:tt,max_kelvin:st};const e=n.filter(i=>i.color_temp),t=e.map(i=>i.min_kelvin??tt),s=e.map(i=>i.max_kelvin??st);return{brightness:n.some(i=>i.brightness),color_temp:e.length>0,color:n.some(i=>i.color),min_kelvin:e.length?Math.min(...t):null,max_kelvin:e.length?Math.max(...s):null}}function Kt(n,e){const t=n??ye();if(!e)return{...t};const s=e.color_temp_kelvin!==null||e.rgb_color!==null;return{on:e.on??t.on,brightness:e.brightness??t.brightness,color_temp_kelvin:s?e.color_temp_kelvin:t.color_temp_kelvin,rgb_color:s?e.rgb_color:t.rgb_color}}function si(n,e){return{...n,brightness:e.brightness?n.brightness:null,color_temp_kelvin:e.color_temp?n.color_temp_kelvin:null,rgb_color:e.color?n.rgb_color:null}}function ze(n,e){if(n.on===!1||n.brightness===0)return null;let t=[255,244,229];n.rgb_color&&(!e||e.color)?t=n.rgb_color:n.color_temp_kelvin&&(!e||e.color_temp)&&(t=zt(n.color_temp_kelvin));const s=.25+.75*((n.brightness??100)/100);return t.map(i=>Math.round(i*s))}function Ut(n){if(n.on===!1)return"Off";const e=[];return n.brightness!==null&&e.push(`${Math.round(n.brightness)}%`),n.color_temp_kelvin!==null&&e.push(`${n.color_temp_kelvin} K`),n.rgb_color&&e.push(et(n.rgb_color)),e.length?e.join(" \xB7 "):n.on===!0?"On":"\u2014"}function $e(n){if(n.kind==="clock")return n.clock_time??"--:--";const e=n.sun;if(!e)return"Sun Event";let t=Qe[e.event]??e.event;return e.event==="elevation"&&(t=`Sun at ${e.elevation??0}\xB0 ${e.direction==="setting"?"setting":"rising"}`),t+It(e.offset_minutes)}function Vt(n,e){if(!e)return null;for(const t of Object.values(n.timelines)){const s=t.keyframes.find(i=>i.id===e);if(s)return{timeline:t,keyframe:s}}return null}function ke(n,e){return e&&n.scenes[e]?.name||"Unknown Scene"}const y=n=>n.severity==="error",nt=n=>n.some(y);function N(n,e){customElements.get(n)||customElements.define(n,e)}function Rt(n,e){return new Promise(t=>v(n,"kl-confirm",{...e,resolve:t}))}function te(n,e,t="info"){v(n,"kl-toast",{message:e,kind:t})}function Gt(){return{kind:"blend",fade_minutes:10,easing:{preset:"linear",bezier:null}}}function ii(n){return{id:K(),name:n,default:{on:!0,brightness:80,color_temp_kelvin:null,rgb_color:null},lights:{}}}function at(){return{event:"sunset",elevation:null,direction:null,offset_minutes:0,compression:100,clamp:null}}function Ke(n,e){return{id:K(),scene_id:n,kind:"clock",clock_time:e,sun:null,transition:Gt(),auto_on:!1,reset_dimmer:!1}}function ni(n){return{id:K(),scene_id:n,kind:"solar",clock_time:null,sun:at(),transition:Gt(),auto_on:!1,reset_dimmer:!1}}function qt(n,e){return{id:K(),name:n,weekdays:e,keyframes:[]}}function ai(n){const e={id:K(),name:"Day",default:{on:!0,brightness:100,color_temp_kelvin:4e3,rgb_color:null},lights:{}},t={id:K(),name:"Evening",default:{on:!0,brightness:45,color_temp_kelvin:2700,rgb_color:null},lights:{}},s=qt("Every day",[0,1,2,3,4,5,6]);return s.keyframes=[Ke(e.id,"07:00"),Ke(t.id,"20:00")],{id:K(),name:n,lights:[],hold_policy:"hold_group",boost_color:"timeline",update_interval_s:30,scenes:{[e.id]:e,[t.id]:t},timelines:{[s.id]:s},dimmer_responses:{},light_options:{}}}const ri="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",oi="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",xe="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",li="M8,5.14V19.14L19,12.14L8,5.14Z",di="M18,18H6V6H18V18Z",ci="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",hi="M19,13H5V11H19V13Z",we="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",Zt="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z",pi="M12,5.69L17,10.19V18H15V12H9V18H7V10.19L12,5.69M12,3L2,12H5V20H11V14H13V20H19V12H22L12,3Z",rt="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",U="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",V="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",ui="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z",gi="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",mi="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",_i="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",fi="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",vi="M12,2A2,2 0 0,1 14,4C14,4.74 13.6,5.39 13,5.73V7H14A7,7 0 0,1 21,14H22A1,1 0 0,1 23,15V18A1,1 0 0,1 22,19H21V20A2,2 0 0,1 19,22H5A2,2 0 0,1 3,20V19H2A1,1 0 0,1 1,18V15A1,1 0 0,1 2,14H3A7,7 0 0,1 10,7H11V5.73C10.4,5.39 10,4.74 10,4A2,2 0 0,1 12,2M7.5,13A2.5,2.5 0 0,0 5,15.5A2.5,2.5 0 0,0 7.5,18A2.5,2.5 0 0,0 10,15.5A2.5,2.5 0 0,0 7.5,13M16.5,13A2.5,2.5 0 0,0 14,15.5A2.5,2.5 0 0,0 16.5,18A2.5,2.5 0 0,0 19,15.5A2.5,2.5 0 0,0 16.5,13Z",bi="M17.8,20C17.4,21.2 16.3,22 15,22H5C3.3,22 2,20.7 2,19V18H5L14.2,18C14.6,19.2 15.7,20 17,20H17.8M19,2C20.7,2 22,3.3 22,5V6H20V5C20,4.4 19.6,4 19,4C18.4,4 18,4.4 18,5V18H17C16.4,18 16,17.6 16,17V16H5V5C5,3.3 6.3,2 8,2H19M8,6V8H15V6H8M8,10V12H14V10H8Z",Bt="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",yi="M12,0C8.96,0 6.21,1.23 4.22,3.22L5.63,4.63C7.26,3 9.5,2 12,2C14.5,2 16.74,3 18.36,4.64L19.77,3.23C17.79,1.23 15.04,0 12,0M7.05,6.05L8.46,7.46C9.37,6.56 10.62,6 12,6C13.38,6 14.63,6.56 15.54,7.46L16.95,6.05C15.68,4.78 13.93,4 12,4C10.07,4 8.32,4.78 7.05,6.05M12,15A2,2 0 0,1 10,13A2,2 0 0,1 12,11A2,2 0 0,1 14,13A2,2 0 0,1 12,15M15,9H9A1,1 0 0,0 8,10V22A1,1 0 0,0 9,23H15A1,1 0 0,0 16,22V10A1,1 0 0,0 15,9Z",Ft="M14,19H18V5H14M6,19H10V5H6V19Z";function f(n,e=24){return o`<svg class="icon" viewBox="0 0 24 24" width=${e} height=${e} aria-hidden="true" focusable="false"><path fill="currentColor" d=${n}></path></svg>`}const D=I`
  :host {
    --kl-primary: var(--primary-color, #03a9f4);
    --kl-on-primary: var(--text-primary-color, #fff);
    --kl-bg: var(--primary-background-color, #fafafa);
    --kl-card: var(--card-background-color, var(--ha-card-background, #fff));
    --kl-surface: var(--secondary-background-color, #e5e5e5);
    --kl-text: var(--primary-text-color, #212121);
    --kl-text-2: var(--secondary-text-color, #727272);
    --kl-disabled: var(--disabled-text-color, #bdbdbd);
    --kl-divider: var(--divider-color, rgba(0, 0, 0, 0.12));
    --kl-error: var(--error-color, #db4437);
    --kl-warning: var(--warning-color, #ffa600);
    --kl-success: var(--success-color, #43a047);
    --kl-radius: var(--ha-card-border-radius, 12px);
    --kl-shadow: var(--ha-card-box-shadow, none);
    --kl-gutter: 16px;
    color: var(--kl-text);
    font-family: var(--paper-font-body1_-_font-family, var(--ha-font-family-body, Roboto, system-ui, sans-serif));
    font-size: 14px;
    line-height: 1.45;
  }

  * {
    box-sizing: border-box;
  }

  [hidden] {
    display: none !important;
  }

  h2,
  h3,
  h4 {
    margin: 0;
    font-weight: 500;
  }
  h2 {
    font-size: 18px;
  }
  h3 {
    font-size: 16px;
  }
  h4 {
    font-size: 14px;
  }

  .card {
    background: var(--kl-card);
    border-radius: var(--kl-radius);
    box-shadow: var(--kl-shadow);
    border: 1px solid var(--ha-card-border-color, var(--kl-divider));
    padding: 16px;
    min-width: 0;
  }

  .muted {
    color: var(--kl-text-2);
  }
  .small {
    font-size: 12px;
  }

  .row {
    display: flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
    min-width: 0;
  }
  .spacer {
    flex: 1 1 auto;
  }
  .stack {
    display: flex;
    flex-direction: column;
    gap: 12px;
    min-width: 0;
  }

  /* --- buttons --- */
  button {
    font: inherit;
    color: inherit;
  }
  .btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    gap: 6px;
    min-height: 36px;
    padding: 0 14px;
    border-radius: 18px;
    border: 1px solid var(--kl-divider);
    background: transparent;
    color: var(--kl-primary);
    font-weight: 500;
    cursor: pointer;
    white-space: nowrap;
    transition: background-color 0.15s;
  }
  .btn:hover:not(:disabled) {
    background: color-mix(in srgb, var(--kl-primary) 10%, transparent);
  }
  .btn.primary {
    background: var(--kl-primary);
    color: var(--kl-on-primary);
    border-color: var(--kl-primary);
  }
  .btn.primary:hover:not(:disabled) {
    background: color-mix(in srgb, var(--kl-primary) 85%, black);
  }
  .btn.danger {
    color: var(--kl-error);
  }
  .btn.danger.primary {
    background: var(--kl-error);
    border-color: var(--kl-error);
    color: #fff;
  }
  .btn:disabled {
    opacity: 0.45;
    cursor: not-allowed;
  }
  .icon-btn {
    display: inline-flex;
    align-items: center;
    justify-content: center;
    width: 40px;
    height: 40px;
    padding: 0;
    border: none;
    border-radius: 50%;
    background: transparent;
    color: inherit;
    cursor: pointer;
    flex: none;
  }
  .icon-btn:hover:not(:disabled) {
    background: color-mix(in srgb, currentColor 10%, transparent);
  }
  .icon-btn:disabled {
    opacity: 0.4;
    cursor: not-allowed;
  }
  .icon {
    display: block;
    flex: none;
  }

  :focus-visible {
    outline: 2px solid var(--kl-primary);
    outline-offset: 2px;
  }

  /* --- form fields --- */
  label.field,
  .field {
    display: flex;
    flex-direction: column;
    gap: 4px;
    min-width: 0;
  }
  .field > .label,
  .label {
    font-size: 12px;
    color: var(--kl-text-2);
    font-weight: 500;
  }
  input[type="text"],
  input[type="number"],
  input[type="time"],
  select {
    font: inherit;
    color: var(--kl-text);
    background: var(--kl-surface);
    border: 1px solid transparent;
    border-bottom: 1px solid var(--kl-text-2);
    border-radius: 4px 4px 0 0;
    min-height: 40px;
    padding: 6px 10px;
    min-width: 0;
    width: 100%;
  }
  input[type="time"] {
    color-scheme: light dark;
  }
  select {
    cursor: pointer;
  }
  input:focus,
  select:focus {
    outline: none;
    border-bottom: 2px solid var(--kl-primary);
  }
  input[aria-invalid="true"] {
    border-bottom-color: var(--kl-error);
  }
  input[type="range"] {
    width: 100%;
    accent-color: var(--kl-primary);
    margin: 8px 0;
    cursor: pointer;
  }
  input[type="checkbox"],
  input[type="radio"] {
    accent-color: var(--kl-primary);
    width: 18px;
    height: 18px;
    margin: 0;
    cursor: pointer;
    flex: none;
  }
  input[type="color"] {
    width: 56px;
    height: 36px;
    padding: 2px;
    border: 1px solid var(--kl-divider);
    border-radius: 6px;
    background: var(--kl-surface);
    cursor: pointer;
  }
  .check {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    cursor: pointer;
    padding: 6px 0;
  }
  .check .text {
    display: flex;
    flex-direction: column;
  }

  /* --- segmented control --- */
  .segmented {
    display: inline-flex;
    align-self: flex-start;
    flex-wrap: wrap;
    border: 1px solid var(--kl-divider);
    border-radius: 18px;
    overflow: hidden;
    max-width: 100%;
  }
  .segmented button {
    border: none;
    background: transparent;
    padding: 0 12px;
    min-height: 34px;
    cursor: pointer;
    color: var(--kl-text);
    border-right: 1px solid var(--kl-divider);
  }
  .segmented button:last-child {
    border-right: none;
  }
  .segmented button[aria-pressed="true"] {
    background: color-mix(in srgb, var(--kl-primary) 18%, transparent);
    color: var(--kl-primary);
    font-weight: 500;
  }
  .segmented button:disabled {
    color: var(--kl-disabled);
    cursor: not-allowed;
  }

  /* --- chips & badges --- */
  .badge {
    display: inline-flex;
    align-items: center;
    gap: 4px;
    font-size: 12px;
    line-height: 1;
    padding: 4px 8px;
    border-radius: 10px;
    background: var(--kl-surface);
    color: var(--kl-text-2);
    white-space: nowrap;
  }
  .badge.on {
    background: color-mix(in srgb, var(--kl-success) 20%, transparent);
    color: var(--kl-text);
  }
  .badge.warn {
    background: color-mix(in srgb, var(--kl-warning) 22%, transparent);
    color: var(--kl-text);
  }
  .badge.error {
    background: color-mix(in srgb, var(--kl-error) 20%, transparent);
    color: var(--kl-text);
  }
  .badge.primary {
    background: color-mix(in srgb, var(--kl-primary) 18%, transparent);
    color: var(--kl-text);
  }

  .swatch {
    width: 20px;
    height: 20px;
    border-radius: 50%;
    border: 1px solid var(--kl-divider);
    flex: none;
    background: var(--kl-surface);
  }
  .swatch.off {
    background: repeating-linear-gradient(45deg, var(--kl-surface) 0 3px, var(--kl-card) 3px 6px);
  }

  .issue {
    display: flex;
    gap: 8px;
    align-items: flex-start;
    padding: 8px 10px;
    border-radius: 8px;
    font-size: 13px;
  }
  .issue.error {
    background: color-mix(in srgb, var(--kl-error) 12%, transparent);
  }
  .issue.error .icon {
    color: var(--kl-error);
  }
  .issue.warning {
    background: color-mix(in srgb, var(--kl-warning) 14%, transparent);
  }
  .issue.warning .icon {
    color: var(--kl-warning);
  }

  .empty {
    padding: 24px 16px;
    text-align: center;
    color: var(--kl-text-2);
  }

  .visually-hidden {
    position: absolute !important;
    width: 1px;
    height: 1px;
    overflow: hidden;
    clip: rect(0 0 0 0);
    white-space: nowrap;
  }
`,Wt="outside Home Assistant (device or app)",$i={user:fi,automation:vi,script:bi,service:Bt,device:yi},Jt={user:"User",automation:"Automation",script:"Script",service:"Service call",device:"Device or app"},Xt=(n,e=18)=>f($i[n??""]??Bt,e);function ki(n){return n.source_name?n.source_name:n.source==="service"&&n.service?n.service:n.source==="device"?"Device or app":Jt[n.source]??"Unknown source"}const xi=n=>!!n.source_entity_id&&/^(automation|script)\./.test(n.source_entity_id);function wi(n,e){v(n,"hass-more-info",{entityId:e})}function Yt(n,e){v(n,"kl-release-hold",e)}function Qt(n,e,t=18){const s=e.source_name,i=xi(e)?o`<button class="link" @click=${()=>wi(n,e.source_entity_id)} title="Show ${e.source_entity_id}">
        ${s??e.source_entity_id}
      </button>`:s?o`<span>${s}</span>`:d;let a;switch(e.source){case"device":a=o`${i!==d?o`${i} — `:d}${s?Wt:`Changed ${Wt}`}`;break;case"service":a=o`Service call${e.service?o` <code>${e.service}</code>`:d}${i!==d?o` · ${i}`:d}`;break;case"user":a=o`${i!==d?i:"A user"}<span class="muted"> (user)</span>`;break;default:a=o`${Jt[e.source]??e.source}${i!==d?o` · ${i}`:d}`}return o`<span class="source">${Xt(e.source,t)}<span>${a}</span></span>`}function ot(n,e,t){try{return new Intl.DateTimeFormat("en-GB",{...t,timeZone:e}).format(n)}catch{return new Intl.DateTimeFormat("en-GB",t).format(n)}}const es=(n,e)=>ot(n,e,{year:"numeric",month:"2-digit",day:"2-digit"});function lt(n,e,t=!1,s=new Date){const i=n?new Date(n):null;if(!i||Number.isNaN(i.getTime()))return"";const a=ot(i,e,{hour:"2-digit",minute:"2-digit",...t?{second:"2-digit"}:{},hourCycle:"h23"});return es(i,e)===es(s,e)?a:`${ot(i,e,{day:"numeric",month:"short"})} ${a}`}function Si(n,e=Date.now()){const t=n?Date.parse(n):NaN;if(Number.isNaN(t))return"";const s=Math.max(0,(e-t)/1e3);if(s<60)return"just now";const i=Math.floor(s/60);if(i<60)return`${i} min ago`;const a=Math.floor(i/60);if(a<24)return`${a} h ago`;const r=Math.floor(a/24);return`${r} day${r===1?"":"s"} ago`}function ts(n){if(!n)return"\u2014";if(n.on===!1||n.brightness===0)return"Off";const e=[];return n.brightness!=null&&e.push(`${Math.round(n.brightness)}%`),n.rgb_color?e.push("colour"):n.color_temp_kelvin!=null&&e.push(`${Math.round(n.color_temp_kelvin)} K`),e.length?e.join(" \xB7 "):n.on?"On":"\u2014"}function ss(n){const e=n?ze(n):null;return e?o`<span class="swatch" style="background:${F(e)}"></span>`:o`<span class="swatch off"></span>`}function is(n,e=!0){return o`<span class="eo">
    <span class="eo-item" title="Expected (Timeline)">
      ${ss(n.expected)}
      <span>${e?o`<span class="muted">Expected </span>`:d}${ts(n.expected)}</span>
    </span>
    <span class="muted eo-arrow" aria-label="then">→</span>
    <span class="eo-item" title="Observed">
      ${ss(n.observed)}
      <span>${e?o`<span class="muted">Observed </span>`:d}${ts(n.observed)}</span>
    </span>
  </span>`}const ns=I`
  .source {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    min-width: 0;
  }
  .source .icon {
    color: var(--kl-text-2);
  }
  .link {
    background: none;
    border: none;
    padding: 0;
    color: var(--kl-primary);
    cursor: pointer;
    text-decoration: underline;
    text-underline-offset: 2px;
    font: inherit;
  }
  code {
    font-family: var(--code-font-family, ui-monospace, monospace);
    font-size: 0.92em;
  }
  .eo {
    display: inline-flex;
    align-items: center;
    gap: 8px;
    flex-wrap: wrap;
  }
  .eo-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
    white-space: nowrap;
  }
  .eo .swatch {
    width: 16px;
    height: 16px;
  }
`;var Mi=Object.defineProperty,Ue=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Mi(e,t,i),i};const as=class extends A{constructor(){super(...arguments),this.lights=[],this.status={}}render(){const e=Object.values(this.config?.groups??{}),t=this.lights.filter(s=>!s.group_id).length;return o`
      <div class="head row">
        <div class="stack-tight">
          <h2>Light Groups</h2>
          <span class="muted small">
            ${e.length} Light Group${e.length===1?"":"s"} · ${t} light${t===1?"":"s"} not in a group
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn primary" @click=${()=>v(this,"create-group")}>${f(xe,18)} New Light Group</button>
      </div>
      ${e.length?o`<ul class="grid" role="list">${e.map(s=>this._renderGroup(s,this.status[s.id]))}</ul>`:o`<div class="card empty">
            <h3>No Light Groups yet</h3>
            <p>A Light Group is a set of lights (typically one room) that share Scenes, Timelines and a dimmer.</p>
            <button class="btn primary" @click=${()=>v(this,"create-group")}>${f(xe,18)} Create your first Light Group</button>
          </div>`}
    `}_renderGroup(e,t){const s=t?.active_timeline_id?e.timelines[t.active_timeline_id]:void 0,i=Vt(e,t?.previous_keyframe_id),a=Vt(e,t?.next_keyframe_id),r=t?.manual_hold?.lights??[],l=e.lights.map(c=>this.lights.find(h=>h.entity_id===c)?.name??c);return o`
      <li class="card group">
        <button class="open" @click=${()=>v(this,"open-group",e.id)} aria-label="Edit ${e.name}">
          <div class="row top">
            <h3 class="name">${e.name}</h3>
            <span class="spacer"></span>
            ${f(rt)}
          </div>
          <div class="row badges">
            ${t?o`
                  <span class="badge ${t.is_on?"on":""}">
                    ${t.is_on?`On${t.displayed_brightness!=null?` \xB7 ${Math.round(t.displayed_brightness)}%`:""}`:"Off"}
                  </span>
                  ${t.paused?o`<span class="badge warn">Timeline Pause</span>`:d}
                  ${t.manual_hold?.group?o`<span class="badge warn">Manual Hold</span>`:r.length?o`<span class="badge warn">Manual Hold · ${r.length} light${r.length===1?"":"s"}</span>`:d}
                  ${t.previewing?o`<span class="badge primary">Preview</span>`:d}
                `:o`<span class="badge">No status</span>`}
          </div>
          ${t?o`<div class="now small">
                ${i?o`<div><span class="muted">Now:</span> ${ke(e,i.keyframe.scene_id)}
                      <span class="muted">(since ${$e(i.keyframe)})</span></div>`:d}
                ${a?o`<div><span class="muted">Next:</span> ${ke(e,a.keyframe.scene_id)}
                      <span class="muted">at ${$e(a.keyframe)}</span></div>`:d}
                ${s?o`<div class="muted">Active Timeline: ${s.name}</div>`:d}
              </div>`:d}
          <div class="muted small members">
            ${l.length?l.join(", "):"No lights yet"}
          </div>
        </button>
        ${this._renderHoldCause(e,t)}
        <div class="row foot">
          <span class="muted small">${Object.keys(e.scenes).length} Scenes · ${Object.keys(e.timelines).length} Timelines</span>
          <span class="spacer"></span>
          <button class="icon-btn danger" @click=${()=>v(this,"delete-group",e.id)} aria-label="Delete ${e.name}" title="Delete">
            ${f(we,20)}
          </button>
        </div>
      </li>
    `}_renderHoldCause(e,t){const s=t?.manual_hold;if(!s||!s.group&&!s.lights?.length)return d;let i,a=0;s.group?i=t?.hold_cause:(i=Object.values(t?.held_light_causes??{}).sort((c,h)=>Date.parse(h.at)-Date.parse(c.at))[0],a=s.lights.length-1);const r=i?`${ki(i)} \xB7 ${i.light_name||i.entity_id}`:"Caused by a Manual Change",l=i?lt(i.at,this.timeZone):"";return o`<div class="row hold">
      ${i?Xt(i.source,16):d}
      <span class="cause small" title=${i?.summary??r}>${r}</span>
      ${l||a>0?o`<span class="at small">${l?` \xB7 ${l}`:""}${a>0?o`<span class="muted"> +${a} more</span>`:d}</span>`:d}
      <span class="spacer"></span>
      <button
        class="btn small-btn"
        @click=${()=>Yt(this,{groupId:e.id})}
        title="End the Manual Hold: the Timeline drives every light again"
        aria-label="Release Manual Hold of ${e.name}"
      >
        Release
      </button>
    </div>`}};as.styles=[D,I`
      .head {
        margin-bottom: 16px;
      }
      .stack-tight {
        display: flex;
        flex-direction: column;
      }
      .grid {
        list-style: none;
        margin: 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 320px), 1fr));
        gap: 16px;
      }
      .group {
        display: flex;
        flex-direction: column;
        padding: 0;
        overflow: hidden;
      }
      .open {
        display: flex;
        flex-direction: column;
        gap: 10px;
        text-align: left;
        background: none;
        border: none;
        padding: 16px 16px 8px;
        cursor: pointer;
        color: inherit;
        width: 100%;
      }
      .open:hover {
        background: color-mix(in srgb, var(--kl-primary) 5%, transparent);
      }
      .top .icon {
        color: var(--kl-text-2);
      }
      .name {
        overflow: hidden;
        text-overflow: ellipsis;
      }
      .badges {
        gap: 6px;
      }
      .now {
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .members {
        overflow: hidden;
        text-overflow: ellipsis;
        display: -webkit-box;
        -webkit-line-clamp: 2;
        -webkit-box-orient: vertical;
      }
      .hold {
        flex-wrap: nowrap;
        gap: 6px;
        margin: 0 12px 8px 16px;
        padding: 4px 4px 4px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-warning) 10%, transparent);
      }
      .hold > .icon {
        color: var(--kl-text-2);
      }
      .cause {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .at {
        white-space: pre;
        flex: none;
        margin-left: -6px;
      }
      .small-btn {
        min-height: 28px;
        padding: 0 10px;
        font-size: 13px;
        flex: none;
      }
      .foot {
        padding: 0 8px 8px 16px;
        border-top: 1px solid var(--kl-divider);
        padding-top: 4px;
      }
      .icon-btn.danger {
        color: var(--kl-text-2);
      }
      .icon-btn.danger:hover {
        color: var(--kl-error);
      }
      .empty p {
        max-width: 420px;
        margin: 8px auto 16px;
      }
    `];let Se=as;Ue([p({attribute:!1})],Se.prototype,"config"),Ue([p({attribute:!1})],Se.prototype,"lights"),Ue([p({attribute:!1})],Se.prototype,"status"),Ue([p({attribute:!1})],Se.prototype,"timeZone"),N("kl-groups-view",Se);var Ci=Object.defineProperty,W=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Ci(e,t,i),i};function Ai(n){const e=[];return n.brightness&&e.push("brightness"),n.color_temp&&e.push(`white ${n.min_kelvin??"?"}\u2013${n.max_kelvin??"?"} K`),n.color&&e.push("colour"),e.length?e.join(" \xB7 "):"on/off only"}const rs=class extends A{constructor(){super(...arguments),this.lights=[],this.issues=[],this.isNew=!1,this._filter=""}_change(e){v(this,"group-changed",Pe(this.group,e))}_toggleLight(e,t){this._change(s=>{t&&!s.lights.includes(e)&&s.lights.push(e),t||(s.lights=s.lights.filter(i=>i!==e))})}render(){const e=this.group,t=this._filter.trim().toLowerCase(),s=new Set(this.lights.map(l=>l.entity_id)),i=e.lights.filter(l=>!s.has(l)),a=this.lights.filter(l=>!t||l.name.toLowerCase().includes(t)||l.entity_id.includes(t)).sort((l,c)=>{const h=e.lights.includes(l.entity_id)?0:1,u=e.lights.includes(c.entity_id)?0:1;return h-u||l.name.localeCompare(c.name)}),r=!e.name.trim();return o`
      <div class="layout">
        <section class="card stack">
          <h3>Light Group</h3>
          <label class="field">
            <span class="label">Name</span>
            <input
              type="text"
              .value=${e.name}
              aria-invalid=${r}
              @input=${l=>this._change(c=>c.name=l.target.value)}
            />
            ${r?o`<span class="small err">A name is required.</span>`:d}
          </label>
          ${this.issues.length?o`<div class="stack-s">
                ${this.issues.map(l=>o`<div class="issue ${y(l)?"error":"warning"}">
                    ${f(y(l)?V:U,18)}<span>${l.message}</span>
                  </div>`)}
              </div>`:d}
        </section>

        <section class="card stack lights">
          <div class="row">
            <h3>Lights</h3>
            <span class="badge">${e.lights.length} selected</span>
          </div>
          <p class="muted small">A light belongs to at most one Light Group; lights already in another group can’t be picked.</p>
          <input
            type="text"
            placeholder="Filter lights"
            aria-label="Filter lights"
            .value=${this._filter}
            @input=${l=>this._filter=l.target.value}
          />
          <ul class="light-list" role="list">
            ${i.map(l=>o`<li>
                <label class="light">
                  <input type="checkbox" checked @change=${()=>this._toggleLight(l,!1)} />
                  <span class="text">
                    <span>${l}</span>
                    <span class="small err">Not found in Home Assistant</span>
                  </span>
                </label>
              </li>`)}
            ${a.map(l=>{const c=e.lights.includes(l.entity_id),h=l.group_id&&l.group_id!==e.id?l.group_id:null,u=h?this.savedConfig?.groups[h]?.name??"another Light Group":null,g=!!u&&!c;return o`<li>
                <label class="light ${g?"disabled":""}">
                  <input
                    type="checkbox"
                    .checked=${c}
                    ?disabled=${g}
                    @change=${b=>this._toggleLight(l.entity_id,b.target.checked)}
                  />
                  <span class="text">
                    <span class="row nm">
                      <span class="ellipsis">${l.name}</span>
                      ${l.state==="unavailable"?o`<span class="badge">unavailable</span>`:o`<span class="badge ${l.state==="on"?"on":""}">${l.state}</span>`}
                    </span>
                    <span class="small muted ellipsis">${l.entity_id} · ${Ai(l.capabilities)}</span>
                    ${u?o`<span class="small muted">In ${u}</span>`:d}
                  </span>
                </label>
              </li>`})}
            ${!a.length&&!i.length?o`<li class="empty">No lights match.</li>`:d}
          </ul>
        </section>

        <section class="card stack">
          <h3 id="hold-h">Hold Policy</h3>
          <p class="muted small">What happens after a Manual Change — a light changed by something other than Keyframe Lights.</p>
          <div role="radiogroup" aria-labelledby="hold-h" class="stack-s">
            ${Object.keys(je).map(l=>o`<label class="check">
                <input
                  type="radio"
                  name="hold"
                  .checked=${e.hold_policy===l}
                  @change=${()=>this._change(c=>c.hold_policy=l)}
                />
                <span class="text">
                  <span>${je[l].label}</span>
                  <span class="small muted">${je[l].help}</span>
                </span>
              </label>`)}
          </div>
          <p class="muted small">Manual Hold ends at the next Dimmer Reset or any adjustment of the Group Light.</p>

          <details>
            <summary>Advanced</summary>
            <div class="stack advanced">
              <label class="field">
                <span class="label">Update interval (seconds)</span>
                <input
                  type="number"
                  min="5"
                  max="600"
                  step="1"
                  .value=${String(e.update_interval_s)}
                  @change=${l=>{const c=Math.round(Number(l.target.value));this._change(h=>h.update_interval_s=Number.isFinite(c)?Math.min(600,Math.max(5,c)):30)}}
                />
                <span class="small muted">How often the Timeline sends updated values to the lights during a Blend. Default 30 s.</span>
              </label>
            </div>
          </details>
        </section>

        ${this.isNew?d:this._renderManualChanges()}

        ${this.isNew?d:o`<section class="card stack danger-zone">
              <h3>Delete Light Group</h3>
              <p class="muted small">Removes its Scenes, Timelines and Group Light. The lights themselves are not changed.</p>
              <div><button class="btn danger" @click=${()=>v(this,"delete-group")}>${f(we,18)} Delete Light Group</button></div>
            </section>`}
      </div>
    `}_renderManualChanges(){if(!this.status?.manual_changes)return d;const e=this.status.manual_changes;return o`<section class="card recent">
      <details>
        <summary>
          <h3>Recent Manual Changes</h3>
          <span class="badge">${e.length}</span>
        </summary>
        <p class="muted small intro">
          The last Manual Changes to this Light Group’s lights, newest first, whatever the Hold Policy did with them.
        </p>
        ${e.length?o`<ul class="changes" role="list">
              ${e.map(t=>o`<li>
                  <div class="row change-head">
                    <span class="time">${lt(t.at,this.timeZone,!0)}</span>
                    <span class="lname">${t.light_name||t.entity_id}</span>
                    <span class="spacer"></span>
                    <span class="badge ${t.policy==="enforce"?"":"warn"}">${je[t.policy]?.label??t.policy}</span>
                  </div>
                  <div class="small">${Qt(this,t,16)}</div>
                  <div class="small">${is(t,!1)}</div>
                </li>`)}
            </ul>`:o`<p class="muted small none">No Manual Changes recorded since Home Assistant started.</p>`}
      </details>
    </section>`}};rs.styles=[D,ns,I`
      .recent {
        padding: 0;
      }
      .recent summary {
        display: flex;
        align-items: center;
        gap: 8px;
        padding: 16px;
        cursor: pointer;
        color: inherit;
        list-style: none;
      }
      .recent summary::-webkit-details-marker {
        display: none;
      }
      .recent summary::before {
        content: "";
        width: 0;
        height: 0;
        border-left: 5px solid var(--kl-text-2);
        border-top: 4px solid transparent;
        border-bottom: 4px solid transparent;
        transition: transform 0.15s;
      }
      .recent details[open] summary::before {
        transform: rotate(90deg);
      }
      .recent .intro,
      .recent .none {
        padding: 0 16px 12px;
      }
      .changes {
        list-style: none;
        margin: 0;
        padding: 0 16px 8px;
      }
      .changes li {
        display: flex;
        flex-direction: column;
        gap: 4px;
        padding: 10px 0;
        border-top: 1px solid var(--kl-divider);
      }
      .change-head {
        flex-wrap: nowrap;
        gap: 10px;
      }
      .change-head .time {
        font-variant-numeric: tabular-nums;
        color: var(--kl-text-2);
        white-space: nowrap;
      }
      .change-head .lname {
        font-weight: 500;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }
      .lights {
        grid-row: span 4;
      }
      @media (max-width: 760px) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
        .lights {
          grid-row: auto;
        }
      }
      .stack-s {
        display: flex;
        flex-direction: column;
        gap: 4px;
      }
      p {
        margin: 0;
      }
      .err {
        color: var(--kl-error);
      }
      .light-list {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
        max-height: 520px;
        overflow-y: auto;
      }
      .light {
        display: flex;
        gap: 12px;
        align-items: flex-start;
        padding: 8px 4px;
        border-bottom: 1px solid var(--kl-divider);
        cursor: pointer;
      }
      .light input {
        margin-top: 2px;
      }
      .light.disabled {
        cursor: not-allowed;
        opacity: 0.6;
      }
      .light .text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
      }
      .nm {
        flex-wrap: nowrap;
      }
      .ellipsis {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      details summary {
        cursor: pointer;
        color: var(--kl-primary);
        font-weight: 500;
        padding: 4px 0;
      }
      .advanced {
        padding-top: 8px;
      }
      .danger-zone h3 {
        color: var(--kl-error);
      }
    `];let Z=rs;W([p({attribute:!1})],Z.prototype,"group"),W([p({attribute:!1})],Z.prototype,"savedConfig"),W([p({attribute:!1})],Z.prototype,"lights"),W([p({attribute:!1})],Z.prototype,"issues"),W([p({attribute:!1})],Z.prototype,"status"),W([p({attribute:!1})],Z.prototype,"timeZone"),W([p({type:Boolean})],Z.prototype,"isNew"),W([m()],Z.prototype,"_filter"),N("kl-group-settings",Z);var Li=Object.defineProperty,Me=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Li(e,t,i),i};const os=class extends A{constructor(){super(...arguments),this.groupId="",this.lights=[],this._now=Date.now()}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._now=Date.now(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}_name(e,t){return t?.light_name||this.lights.find(s=>s.entity_id===e)?.name||e}_release(e){Yt(this,{groupId:this.groupId,entityId:e})}_when(e){const t=Si(e.at,this._now);return o`<span class="when">${lt(e.at,this.timeZone,!0)}${t?`, ${t}`:""}</span>`}_details(e){return o`<dl class="details">
      <dt>Source</dt>
      <dd>${Qt(this,e)}</dd>
      <dt>When</dt>
      <dd>${this._when(e)}</dd>
      <dt>Change</dt>
      <dd>${is(e)}</dd>
    </dl>`}render(){const e=this.status?.manual_hold;if(!e)return d;if(e.group){const i=this.status?.hold_cause??null;return o`<section class="banner" role="status" aria-label="Manual Hold">
        <div class="head">
          ${f(Ft,20)}
          <div class="title">
            <h3>Manual Hold</h3>
            <span class="muted small">The Timeline is not driving this Light Group.</span>
          </div>
          <span class="spacer"></span>
          <button class="btn release" @click=${()=>this._release()} title="Hand every light back to the Timeline">Release</button>
        </div>
        ${i?o`<p class="summary">${i.summary||`${this._name(i.entity_id,i)} was changed.`}</p>
              ${this._details(i)}`:o`<p class="summary muted">Caused by a Manual Change.</p>`}
        <p class="muted small foot">Also ends at the next Dimmer Reset or any adjustment of the Group Light.</p>
      </section>`}const t=e.lights??[];if(!t.length)return d;const s=this.status?.held_light_causes??{};return o`<section class="banner" role="status" aria-label="Manual Hold">
      <div class="head">
        ${f(Ft,20)}
        <div class="title">
          <h3>Manual Hold · ${t.length} light${t.length===1?"":"s"}</h3>
          <span class="muted small">The Timeline is not driving ${t.length===1?"this light":"these lights"}.</span>
        </div>
      </div>
      <ul class="held" role="list">
        ${t.map(i=>{const a=s[i];return o`<li>
            <div class="row light-head">
              <h4>${this._name(i,a)}</h4>
              <span class="spacer"></span>
              <button class="btn release" @click=${()=>this._release(i)} title="Hand this light back to the Timeline">Release</button>
            </div>
            ${a?o`${a.summary?o`<p class="summary">${a.summary}</p>`:d}${this._details(a)}`:o`<p class="summary muted">Caused by a Manual Change.</p>`}
          </li>`})}
      </ul>
      <p class="muted small foot">Also ends at the next Dimmer Reset or any adjustment of the Group Light.</p>
    </section>`}};os.styles=[D,ns,I`
      :host {
        display: block;
      }
      .banner {
        border-radius: var(--kl-radius);
        border: 1px solid color-mix(in srgb, var(--kl-warning) 45%, transparent);
        background: color-mix(in srgb, var(--kl-warning) 9%, var(--kl-card));
        padding: 14px 16px;
        margin-bottom: 12px;
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .head {
        display: flex;
        align-items: flex-start;
        gap: 10px;
      }
      .head > .icon {
        color: var(--kl-warning);
        margin-top: 1px;
      }
      .title {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .release {
        background: var(--kl-card);
        flex: none;
      }
      p {
        margin: 0;
      }
      .summary {
        font-size: 14px;
      }
      .details {
        display: grid;
        grid-template-columns: auto minmax(0, 1fr);
        gap: 6px 14px;
        margin: 0;
        font-size: 13px;
        align-items: center;
      }
      dt {
        color: var(--kl-text-2);
        font-size: 12px;
      }
      dd {
        margin: 0;
        min-width: 0;
      }
      .held {
        list-style: none;
        margin: 0;
        padding: 0;
        display: flex;
        flex-direction: column;
      }
      .held li {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 10px 0;
        border-top: 1px solid color-mix(in srgb, var(--kl-warning) 30%, transparent);
      }
      .held li:first-child {
        border-top: none;
        padding-top: 0;
      }
      .light-head {
        flex-wrap: nowrap;
      }
      .light-head h4 {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      @media (max-width: 480px) {
        .details {
          gap: 8px 10px;
          align-items: start;
        }
        dt {
          padding-top: 1px;
        }
      }
    `];let he=os;Me([p({attribute:!1})],he.prototype,"status"),Me([p({attribute:!1})],he.prototype,"groupId"),Me([p({attribute:!1})],he.prototype,"lights"),Me([p({attribute:!1})],he.prototype,"timeZone"),Me([m()],he.prototype,"_now"),N("kl-hold-banner",he);const Ve=new Map;function ls(n,e){const t=Ve.get(n);Ve.set(n,e),t&&t!==e&&t.yieldPreview()}function ds(n,e){Ve.get(n)===e&&Ve.delete(n)}const Ti=6e4,Ii=250;class Hi{constructor(e){this.host=e,this.active=!1,this._sentKey="",this._sendSoon=be(()=>{this._send()},Ii),e.addController(this)}hostDisconnected(){this.stop()}start(e,t,s){this.active&&this.stop(),this._hass=e,this._group=t,this._scene=s,this.active=!0,ls(t.id,this),this._send(),this._keepAlive=window.setInterval(()=>{this._send()},Ti),this.host.requestUpdate()}sync(e,t,s){if(this.active){if(!e||!s||t.id!==this._group?.id||s.id!==this._scene?.id){this.stop();return}this._hass=e,this._group=t,this._scene=s,this._key()!==this._sentKey&&this._sendSoon()}}stop(){if(!this.active)return;const e=this._hass,t=this._group.id;this._cleanup(),ds(t,this),e&&Tt(e,t).catch(()=>{})}yieldPreview(){this.stop()}_cleanup(){this.active=!1,this._sendSoon.cancel(),window.clearInterval(this._keepAlive),this._keepAlive=void 0,this._sentKey="",this.host.requestUpdate()}_key(){return JSON.stringify([this._scene,this._group?.lights])}async _send(){if(!this.active||!this._hass||!this._group||!this._scene)return;const e=this._group;this._sentKey=this._key();try{await Xs(this._hass,e,this._scene)}catch(t){if(!this.active||this._group?.id!==e.id)return;this.stop(),te(this.host,`Preview on lights failed: ${j(t)}`,"error")}}}var Oi=Object.defineProperty,Re=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Oi(e,t,i),i};let Ei=0;const cs=class extends A{constructor(){super(...arguments),this.value=ye(),this.base=null,this.mode="default",this._id=`lse${++Ei}`}_emit(e){const t={...this.value,...e};this.dispatchEvent(new CustomEvent("value-changed",{detail:t,bubbles:!1,composed:!1}))}get _kelvinRange(){const e=this.capabilities;return[e.min_kelvin??tt,e.max_kelvin??st]}_colorMode(){return this.value.rgb_color?"color":this.value.color_temp_kelvin!==null?"temp":this.mode==="override"?"inherit":"none"}_setColorMode(e){const[t,s]=this._kelvinRange,i=this.base?.color_temp_kelvin;e==="inherit"||e==="none"?this._emit({color_temp_kelvin:null,rgb_color:null}):e==="temp"?this._emit({rgb_color:null,color_temp_kelvin:Math.min(s,Math.max(t,this.value.color_temp_kelvin??i??2700))}):this._emit({color_temp_kelvin:null,rgb_color:this.value.rgb_color??this.base?.rgb_color??[255,160,60]})}render(){const e=this.value,t=this.capabilities,s=this.mode==="override",i=e.on??(s?this.base?.on??!0:!0),a=this._colorMode(),[r,l]=this._kelvinRange,c=e.color_temp_kelvin!==null&&!t.color_temp,h=e.rgb_color!==null&&!t.color,u=e.color_temp_kelvin??this.base?.color_temp_kelvin??Math.round((r+l)/2),g=[0,.25,.5,.75,1].map(_=>F(zt(r+(l-r)*_))).join(", "),b=this.base?.brightness??100;return o`
      <div class="grid">
        <div class="field">
          <span class="label" id="${this._id}-p">Power</span>
          <div class="segmented" role="group" aria-labelledby="${this._id}-p">
            ${s?o`<button aria-pressed=${e.on===null} @click=${()=>this._emit({on:null})}>Scene Default</button>`:d}
            <button aria-pressed=${s?e.on===!0:e.on!==!1} @click=${()=>this._emit({on:!0})}>On</button>
            <button aria-pressed=${e.on===!1} @click=${()=>this._emit({on:!1})}>Off</button>
          </div>
        </div>

        ${i?o`
              ${t.brightness?o`<div class="field">
                    <span class="label" id="${this._id}-b">Brightness</span>
                    ${s?o`<div class="segmented" role="group" aria-labelledby="${this._id}-b">
                          <button aria-pressed=${e.brightness===null} @click=${()=>this._emit({brightness:null})}>
                            Scene Default (${Math.round(b)}%)
                          </button>
                          <button
                            aria-pressed=${e.brightness!==null}
                            @click=${()=>e.brightness===null&&this._emit({brightness:b})}
                          >
                            Custom
                          </button>
                        </div>`:d}
                    ${!s||e.brightness!==null?o`<div class="row slider-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            step="1"
                            aria-labelledby="${this._id}-b"
                            .value=${String(e.brightness??100)}
                            @input=${_=>this._emit({brightness:Number(_.target.value)})}
                          />
                          <output>${Math.round(e.brightness??100)}%</output>
                        </div>`:d}
                  </div>`:d}

              ${t.color_temp||t.color||h||c?o`<div class="field">
                    <span class="label" id="${this._id}-c">Colour</span>
                    <div class="segmented" role="group" aria-labelledby="${this._id}-c">
                      ${s?o`<button aria-pressed=${a==="inherit"} @click=${()=>this._setColorMode("inherit")}>
                            Scene Default
                          </button>`:o`<button aria-pressed=${a==="none"} @click=${()=>this._setColorMode("none")}>Not set</button>`}
                      ${t.color_temp?o`<button aria-pressed=${a==="temp"} @click=${()=>this._setColorMode("temp")}>White</button>`:d}
                      ${t.color?o`<button aria-pressed=${a==="color"} @click=${()=>this._setColorMode("color")}>Colour</button>`:d}
                    </div>
                    ${a==="temp"&&t.color_temp?o`<div class="row slider-row">
                          <input
                            class="kelvin"
                            type="range"
                            min=${r}
                            max=${l}
                            step="50"
                            aria-label="Colour temperature in kelvin"
                            style="--track: linear-gradient(90deg, ${g})"
                            .value=${String(u)}
                            @input=${_=>this._emit({color_temp_kelvin:Number(_.target.value)})}
                          />
                          <output>${u} K</output>
                        </div>
                        <span class="small muted">${r}–${l} K</span>`:d}
                    ${a==="color"&&t.color?o`<div class="row">
                          <input
                            type="color"
                            aria-label="Colour"
                            .value=${et(e.rgb_color??[255,255,255])}
                            @input=${_=>this._emit({rgb_color:Qs(_.target.value)})}
                          />
                          <code>${et(e.rgb_color??[255,255,255])}</code>
                        </div>`:d}
                    ${c||h?o`<div class="issue warning">
                          <span>
                            ${h?"A colour":"A colour temperature"} is set but not supported by
                            ${s?"this light":"any light in the group"}.
                          </span>
                          <button class="btn" @click=${()=>this._emit({color_temp_kelvin:null,rgb_color:null})}>Clear</button>
                        </div>`:d}
                  </div>`:d}
            `:o`<p class="muted small">Off in this Scene — a Transition into it dims this light all the way to off.</p>`}
      </div>
    `}};cs.styles=[D,I`
      :host {
        display: block;
      }
      .grid {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      p {
        margin: 0;
      }
      .slider-row {
        flex-wrap: nowrap;
      }
      .slider-row input {
        flex: 1;
      }
      output {
        min-width: 56px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
      input.kelvin {
        appearance: none;
        -webkit-appearance: none;
        height: 10px;
        border-radius: 5px;
        background: var(--track);
        margin: 12px 0;
      }
      input.kelvin::-webkit-slider-thumb {
        -webkit-appearance: none;
        width: 20px;
        height: 20px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid var(--kl-text);
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.4);
      }
      input.kelvin::-moz-range-thumb {
        width: 18px;
        height: 18px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid var(--kl-text);
      }
      code {
        font-size: 12px;
        color: var(--kl-text-2);
      }
      .issue {
        align-items: center;
      }
    `];let Ce=cs;Re([p({attribute:!1})],Ce.prototype,"value"),Re([p({attribute:!1})],Ce.prototype,"capabilities"),Re([p({attribute:!1})],Ce.prototype,"base"),Re([p()],Ce.prototype,"mode"),N("kl-light-setting-editor",Ce);var Ni=Object.defineProperty,pe=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Ni(e,t,i),i};const hs=class extends A{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedSceneId=null,this._capturing=!1,this._preview=new Hi(this)}updated(){this._preview.sync(this.hass,this.group,this._scene)}_togglePreview(e){this._preview.active?this._preview.stop():this.hass&&this._preview.start(this.hass,this.group,e)}get _scene(){const e=this.group.scenes;return this.selectedSceneId&&e[this.selectedSceneId]||Object.values(e)[0]}_select(e){v(this,"selection-changed",{sceneId:e})}_change(e){v(this,"group-changed",Pe(this.group,e))}_changeScene(e,t){this._change(s=>t(s.scenes[e]))}_usage(e){return Object.values(this.group.timelines).reduce((t,s)=>t+s.keyframes.filter(i=>i.scene_id===e).length,0)}_add(){const e=new Set(Object.values(this.group.scenes).map(i=>i.name));let t="New Scene";for(let i=2;e.has(t);i++)t=`New Scene ${i}`;const s=ii(t);this._change(i=>i.scenes[s.id]=s),this._select(s.id)}_duplicate(e){const t={...structuredClone(e),id:K(),name:`${e.name} (copy)`};this._change(s=>s.scenes[t.id]=t),this._select(t.id)}async _delete(e){const t=this._usage(e.id);await Rt(this,{heading:`Delete Scene \u201C${e.name}\u201D?`,message:t?`It is used by ${t} keyframe${t===1?"":"s"}; ${t===1?"it":"they"} will need another Scene before you can save.`:"It is not used by any keyframe.",confirmLabel:"Delete",danger:!0})&&(this._change(s=>delete s.scenes[e.id]),this._select(null))}async _capture(e){if(!(!this.hass||!this.group.lights.length)){this._capturing=!0;try{const t=await Fs(this.hass,this.group.lights),s=Object.entries(t.lights??{});this._changeScene(e.id,i=>{for(const[a,r]of s)i.lights[a]=r}),te(this,`Captured ${s.length} light${s.length===1?"":"s"} into \u201C${e.name}\u201D`)}catch(t){te(this,`Capture failed: ${j(t)}`,"error")}finally{this._capturing=!1}}}render(){const e=Object.values(this.group.scenes),t=this._scene;return o`
      <div class="layout">
        <section class="card list">
          <div class="row list-head">
            <h3>Scenes</h3>
            <span class="spacer"></span>
            <button class="btn" @click=${this._add}>${f(xe,18)} New Scene</button>
          </div>
          ${e.length?o`<ul role="listbox" aria-label="Scenes">
                ${e.map(s=>{const i=this.issues.filter(r=>r.scene_id===s.id),a=this._usage(s.id);return o`<li>
                    <button
                      role="option"
                      aria-selected=${s.id===t?.id}
                      class="scene-item"
                      @click=${()=>this._select(s.id)}
                    >
                      <span class="swatches" aria-hidden="true">${this._swatches(s)}</span>
                      <span class="scene-text">
                        <span class="scene-name">${s.name||"Unnamed Scene"}</span>
                        <span class="small muted">${a?`${a} keyframe${a===1?"":"s"}`:"Not used"}</span>
                      </span>
                      ${i.length?o`<span class="icon-wrap ${i.some(y)?"error":"warning"}">
                            ${f(i.some(y)?V:U,18)}
                          </span>`:d}
                    </button>
                  </li>`})}
              </ul>`:o`<div class="empty">No Scenes yet.</div>`}
        </section>
        ${t?this._renderScene(t):o`<section class="card empty">Create a Scene to give your lights values.</section>`}
      </div>
    `}_swatches(e){const t=this.group.lights.slice(0,6);if(!t.length){const s=ze(e.default??ye());return o`<span class="swatch ${s?"":"off"}" style=${s?`background:${F(s)}`:""}></span>`}return t.map(s=>{const i=it(s,this.lights),a=ze(Kt(e.default,e.lights[s]),i);return o`<span class="swatch ${a?"":"off"}" style=${a?`background:${F(a)}`:""}></span>`})}_renderScene(e){const t=this.group.lights.map(a=>it(a,this.lights)),s=ti(t),i=this.issues.filter(a=>a.scene_id===e.id);return o`
      <div class="stack detail">
        <section class="card stack">
          <div class="row">
            <label class="field grow">
              <span class="label">Scene name</span>
              <input
                type="text"
                .value=${e.name}
                @input=${a=>this._changeScene(e.id,r=>r.name=a.target.value)}
              />
            </label>
          </div>
          <div class="row">
            <button
              class="btn"
              @click=${()=>this._capture(e)}
              ?disabled=${this._capturing||!this.group.lights.length||!this.hass}
              title="Copy the current state of the group’s lights into this Scene"
            >
              ${f(ui,18)} ${this._capturing?"Capturing\u2026":"Capture"}
            </button>
            <button class="btn" @click=${()=>this._duplicate(e)}>${f(Zt,18)} Duplicate</button>
            <button
              class="btn ${this._preview.active?"primary":""}"
              role="switch"
              aria-checked=${this._preview.active}
              ?disabled=${!this.hass||!this.group.lights.length}
              title="Show this Scene on the group’s real lights while you edit it"
              @click=${()=>this._togglePreview(e)}
            >
              ${f(ci,18)} Preview on lights
            </button>
            <span class="spacer"></span>
            <button class="btn danger" @click=${()=>this._delete(e)}>${f(we,18)} Delete</button>
          </div>
          ${this._preview.active?o`<div class="previewing" role="status">
                <span class="dot" aria-hidden="true"></span>
                <span><strong>Previewing on lights</strong> — the group’s lights show this Scene as you edit it. The Timeline takes over again when you stop.</span>
              </div>`:d}
          ${i.map(a=>o`<div class="issue ${y(a)?"error":"warning"}">
              ${f(y(a)?V:U,18)}<span>${a.message}</span>
            </div>`)}
        </section>

        <section class="card stack">
          <div>
            <h3>Scene Default</h3>
            <p class="muted small">Applies to all lights in the Scene; a light’s own Light Setting overrides it.</p>
          </div>
          <kl-light-setting-editor
            mode="default"
            .value=${e.default??{...ye(),on:!0}}
            .capabilities=${s}
            @value-changed=${a=>this._changeScene(e.id,r=>r.default=a.detail)}
          ></kl-light-setting-editor>
        </section>

        <section class="card stack">
          <h3>Light Settings</h3>
          ${this.group.lights.length?o`<ul class="lights" role="list">
                ${this.group.lights.map(a=>this._renderLight(e,a))}
              </ul>`:o`<p class="muted">Add lights to this Light Group in Settings.</p>`}
        </section>
      </div>
    `}_renderLight(e,t){const s=this.lights.find(h=>h.entity_id===t),i=it(t,this.lights),a=e.lights[t],r=si(Kt(e.default,a),i),l=ze(r,i),c=this.issues.filter(h=>h.scene_id===e.id&&h.entity_id===t);return o`<li class="light">
      <div class="row light-head">
        <span class="swatch ${l?"":"off"}" style=${l?`background:${F(l)}`:""} aria-hidden="true"></span>
        <span class="light-text">
          <span class="light-name">${s?.name??t}</span>
          <span class="small muted">${a?"Own Light Setting":"Scene Default"} · ${Ut(r)}</span>
        </span>
        <span class="spacer"></span>
        ${a?o`<button
              class="btn"
              @click=${()=>this._changeScene(e.id,h=>delete h.lights[t])}
              aria-label="Use Scene Default for ${s?.name??t}"
            >
              Use Scene Default
            </button>`:o`<button
              class="btn"
              @click=${()=>this._changeScene(e.id,h=>h.lights[t]=ye())}
              aria-label="Customise ${s?.name??t}"
            >
              Customise
            </button>`}
      </div>
      ${c.map(h=>o`<div class="issue ${y(h)?"error":"warning"}">
          ${f(y(h)?V:U,18)}<span>${h.message}</span>
        </div>`)}
      ${a?o`<kl-light-setting-editor
            class="override"
            mode="override"
            .value=${a}
            .base=${e.default}
            .capabilities=${i}
            @value-changed=${h=>this._changeScene(e.id,u=>u.lights[t]=h.detail)}
          ></kl-light-setting-editor>`:d}
    </li>`}};hs.styles=[D,I`
      .layout {
        display: grid;
        grid-template-columns: minmax(220px, 300px) minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }
      @media (max-width: 760px) {
        .layout {
          grid-template-columns: minmax(0, 1fr);
        }
      }
      p {
        margin: 2px 0 0;
      }
      .list {
        padding: 8px 0;
      }
      .list-head {
        padding: 4px 12px 8px 16px;
      }
      ul {
        list-style: none;
        margin: 0;
        padding: 0;
      }
      .scene-item {
        display: flex;
        align-items: center;
        gap: 12px;
        width: 100%;
        padding: 10px 16px;
        border: none;
        background: none;
        text-align: left;
        cursor: pointer;
        border-left: 3px solid transparent;
      }
      .scene-item:hover {
        background: color-mix(in srgb, var(--kl-primary) 6%, transparent);
      }
      .scene-item[aria-selected="true"] {
        background: color-mix(in srgb, var(--kl-primary) 12%, transparent);
        border-left-color: var(--kl-primary);
      }
      .swatches {
        display: flex;
        flex: none;
      }
      .swatches .swatch {
        width: 16px;
        height: 16px;
        margin-left: -5px;
      }
      .swatches .swatch:first-child {
        margin-left: 0;
      }
      .scene-text,
      .light-text {
        display: flex;
        flex-direction: column;
        min-width: 0;
        flex: 1;
      }
      .scene-name,
      .light-name {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .icon-wrap.error {
        color: var(--kl-error);
      }
      .icon-wrap.warning {
        color: var(--kl-warning);
      }
      .grow {
        flex: 1;
      }
      .lights {
        display: flex;
        flex-direction: column;
      }
      .light {
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 12px 0;
        border-top: 1px solid var(--kl-divider);
      }
      .light:first-child {
        border-top: none;
        padding-top: 0;
      }
      .light-head {
        flex-wrap: wrap;
      }
      .light-head .light-text {
        flex: 1 1 160px;
      }
      .previewing {
        display: flex;
        align-items: center;
        gap: 10px;
        padding: 8px 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-primary) 14%, transparent);
        font-size: 14px;
      }
      .dot {
        flex: none;
        width: 10px;
        height: 10px;
        border-radius: 50%;
        background: var(--kl-error);
        animation: pulse 1.2s ease-in-out infinite;
      }
      @keyframes pulse {
        50% {
          opacity: 0.3;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .dot {
          animation: none;
        }
      }
      .override {
        padding: 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 50%, transparent);
      }
    `];let se=hs;pe([p({attribute:!1})],se.prototype,"hass"),pe([p({attribute:!1})],se.prototype,"group"),pe([p({attribute:!1})],se.prototype,"lights"),pe([p({attribute:!1})],se.prototype,"issues"),pe([p({attribute:!1})],se.prototype,"selectedSceneId"),pe([m()],se.prototype,"_capturing"),N("kl-scene-library",se);var Di=Object.defineProperty,ue=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Di(e,t,i),i};const ps=class extends A{constructor(){super(...arguments),this.resolved=null,this.issues=[],this.dateLabel="",this.index=0}_change(e,t=!1){v(this,"keyframe-changed",{keyframe:Pe(this.keyframe,e),reorder:t})}_changeSun(e,t=!0){this._change(s=>{s.sun=s.sun??at(),e(s.sun)},t)}_setKind(e){e!==this.keyframe.kind&&this._change(t=>{t.kind=e,e==="clock"?(t.clock_time=this.resolved?.at??"12:00",t.sun=null):(t.clock_time=null,t.sun=at())},!0)}_num(e,t){const s=Number(e.target.value);return Number.isFinite(s)?s:t}render(){const e=this.keyframe,t=e.sun,s=Object.values(this.group.scenes),i=!!this.group.scenes[e.scene_id],a=this.resolved;return o`
      <div class="head row">
        <div class="title">
          <h3>${e.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${this.index+1}</h3>
          <span class="muted small">
            ${a?o`At <strong>${a.at}</strong>${this.dateLabel?` on ${this.dateLabel}`:""}`:"Not placed yet"}
            ${a&&a.span.earliest!==a.span.latest?o` · Yearly Span ${a.span.earliest}–${a.span.latest}`:d}
            ${a?.pinned?o` · <span class="pinned">Pinned</span>`:d}
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn danger" @click=${()=>v(this,"delete-keyframe",e.id)}>${f(we,18)} Delete</button>
      </div>

      ${this.issues.length?o`<div class="issues">
            ${this.issues.map(r=>o`<div class="issue ${y(r)?"error":"warning"}">
                ${f(y(r)?V:U,18)}<span>${r.message}</span>
              </div>`)}
          </div>`:d}
      ${a?.pinned?o`<div class="issue warning">
            ${f(U,18)}
            <span>Pinning is holding this keyframe next to its neighbour because their Yearly Spans overlap. Adjust Compression or the Clamp Window to fix the Timeline.</span>
          </div>`:d}

      <div class="grid">
        <fieldset class="stack">
          <legend>Anchor</legend>
          <div class="segmented" role="group" aria-label="Keyframe kind">
            <button aria-pressed=${e.kind==="clock"} @click=${()=>this._setKind("clock")}>Clock</button>
            <button aria-pressed=${e.kind==="solar"} @click=${()=>this._setKind("solar")}>Solar</button>
          </div>

          ${e.kind==="clock"?o`<label class="field">
                <span class="label">Time</span>
                <input
                  type="time"
                  step="60"
                  required
                  .value=${e.clock_time??""}
                  aria-invalid=${!e.clock_time}
                  @change=${r=>{const l=r.target.value;l&&this._change(c=>c.clock_time=l.slice(0,5),!0)}}
                />
              </label>`:t?this._renderSun(t):d}
        </fieldset>

        <fieldset class="stack">
          <legend>Scene</legend>
          <div class="row nowrap">
            <select
              aria-label="Scene"
              aria-invalid=${!i}
              @change=${r=>this._change(l=>l.scene_id=r.target.value)}
            >
              ${i?d:o`<option value="" selected disabled>Unknown Scene</option>`}
              ${s.map(r=>o`<option value=${r.id} ?selected=${r.id===e.scene_id}>${r.name}</option>`)}
            </select>
            <button
              class="icon-btn"
              title="Edit Scene"
              aria-label="Edit Scene"
              ?disabled=${!i}
              @click=${()=>v(this,"edit-scene",e.scene_id)}
            >
              ${f(gi,20)}
            </button>
          </div>

          <span class="label" id="tr-l">Transition</span>
          <div class="segmented" role="group" aria-labelledby="tr-l">
            ${["blend","fade"].map(r=>o`<button
                aria-pressed=${e.transition.kind===r}
                @click=${()=>this._change(l=>l.transition.kind=r)}
              >
                ${r==="blend"?"Blend":"Fade"}
              </button>`)}
          </div>
          <span class="small muted">
            ${e.transition.kind==="blend"?"Moves continuously from the previous keyframe\u2019s Scene across the whole gap.":"Holds the previous Scene, then changes over a short time ending at this keyframe."}
          </span>
          ${e.transition.kind==="fade"?o`<label class="field">
                <span class="label">Fade (minutes)</span>
                <input
                  type="number"
                  min="0.5"
                  max="720"
                  step="0.5"
                  .value=${String(e.transition.fade_minutes)}
                  @change=${r=>this._change(l=>l.transition.fade_minutes=Math.max(.5,this._num(r,l.transition.fade_minutes)))}
                />
              </label>`:d}
          <label class="field">
            <span class="label">Easing Curve</span>
            <select
              @change=${r=>this._change(l=>{l.transition.easing={preset:r.target.value,bezier:null}})}
            >
              ${e.transition.easing.bezier?o`<option selected disabled>Custom (${e.transition.easing.bezier.join(", ")})</option>`:d}
              ${Object.keys(jt).map(r=>o`<option value=${r} ?selected=${!e.transition.easing.bezier&&e.transition.easing.preset===r}>
                  ${jt[r]}
                </option>`)}
            </select>
          </label>
        </fieldset>

        <fieldset class="stack">
          <legend>Power</legend>
          <label class="check">
            <input type="checkbox" .checked=${e.auto_on} @change=${r=>this._change(l=>l.auto_on=r.target.checked)} />
            <span class="text">
              <span>Auto On</span>
              <span class="small muted">Switch the Light Group on when this keyframe (or its Transition) is reached, even if it was off.</span>
            </span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              .checked=${e.reset_dimmer}
              @change=${r=>this._change(l=>l.reset_dimmer=r.target.checked)}
            />
            <span class="text">
              <span>Reset Dimmer</span>
              <span class="small muted">At this keyframe, return the Dimmer Level to neutral and end any Manual Hold.</span>
            </span>
          </label>
        </fieldset>
      </div>
    `}_renderSun(e){const t=!!e.clamp;return o`
      <label class="field">
        <span class="label">Sun Event</span>
        <select
          @change=${s=>this._changeSun(i=>{i.event=s.target.value,i.event==="elevation"?(i.elevation=i.elevation??0,i.direction=i.direction??"setting"):(i.elevation=null,i.direction=null)})}
        >
          ${Object.keys(Qe).map(s=>o`<option value=${s} ?selected=${e.event===s}>${Qe[s]}</option>`)}
        </select>
      </label>
      ${e.event==="elevation"?o`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Elevation (°)</span>
              <input
                type="number"
                min="-18"
                max="90"
                step="0.5"
                .value=${String(e.elevation??0)}
                @change=${s=>this._changeSun(i=>i.elevation=Math.max(-18,Math.min(90,this._num(s,0))))}
              />
            </label>
            <div class="field">
              <span class="label" id="dir-l">Direction</span>
              <div class="segmented" role="group" aria-labelledby="dir-l">
                ${["rising","setting"].map(s=>o`<button aria-pressed=${e.direction===s} @click=${()=>this._changeSun(i=>i.direction=s)}>
                    ${s==="rising"?"Rising":"Setting"}
                  </button>`)}
              </div>
            </div>
          </div>`:d}
      <label class="field">
        <span class="label">Offset (minutes, negative = before)</span>
        <input
          type="number"
          min="-720"
          max="720"
          step="5"
          .value=${String(e.offset_minutes)}
          @change=${s=>this._changeSun(i=>i.offset_minutes=Math.max(-720,Math.min(720,this._num(s,0))))}
        />
      </label>
      <div class="field">
        <span class="label" id="cmp-l">Compression</span>
        <div class="row nowrap">
          <input
            type="range"
            min="0"
            max="100"
            step="1"
            aria-labelledby="cmp-l"
            .value=${String(e.compression)}
            @input=${s=>this._changeSun(i=>i.compression=this._num(s,100))}
          />
          <output>${Math.round(e.compression)}%</output>
        </div>
        <span class="small muted">100% follows the sun exactly; 0% is a fixed clock time all year.</span>
      </div>
      <label class="check">
        <input
          type="checkbox"
          .checked=${t}
          @change=${s=>this._changeSun(i=>{i.clamp=s.target.checked?{earliest:this.resolved?.span.earliest??null,latest:this.resolved?.span.latest??null}:null})}
        />
        <span class="text">
          <span>Clamp Window</span>
          <span class="small muted">Never earlier or later than these times (applied after Compression).</span>
        </span>
      </label>
      ${t?o`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Earliest</span>
              <input
                type="time"
                step="60"
                .value=${e.clamp?.earliest??""}
                @change=${s=>this._changeSun(i=>{i.clamp={earliest:s.target.value.slice(0,5)||null,latest:i.clamp?.latest??null}})}
              />
            </label>
            <label class="field grow">
              <span class="label">Latest</span>
              <input
                type="time"
                step="60"
                .value=${e.clamp?.latest??""}
                @change=${s=>this._changeSun(i=>{i.clamp={earliest:i.clamp?.earliest??null,latest:s.target.value.slice(0,5)||null}})}
              />
            </label>
          </div>`:d}
    `}};ps.styles=[D,I`
      :host {
        display: flex;
        flex-direction: column;
        gap: 12px;
      }
      .head {
        flex-wrap: nowrap;
        align-items: flex-start;
      }
      .title {
        display: flex;
        flex-direction: column;
        min-width: 0;
      }
      .pinned {
        color: var(--kl-warning);
        font-weight: 500;
      }
      .issues {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 240px), 1fr));
        gap: 16px;
        align-items: start;
      }
      fieldset {
        border: 1px solid var(--kl-divider);
        border-radius: 8px;
        padding: 12px;
        margin: 0;
        min-width: 0;
      }
      legend {
        padding: 0 6px;
        font-weight: 500;
        color: var(--kl-text-2);
        font-size: 12px;
        text-transform: uppercase;
        letter-spacing: 0.04em;
      }
      .nowrap {
        flex-wrap: nowrap;
        align-items: flex-end;
      }
      .grow {
        flex: 1;
      }
      output {
        min-width: 44px;
        text-align: right;
        font-variant-numeric: tabular-nums;
      }
    `];let ie=ps;ue([p({attribute:!1})],ie.prototype,"keyframe"),ue([p({attribute:!1})],ie.prototype,"group"),ue([p({attribute:!1})],ie.prototype,"resolved"),ue([p({attribute:!1})],ie.prototype,"issues"),ue([p()],ie.prototype,"dateLabel"),ue([p({type:Number})],ie.prototype,"index"),N("kl-keyframe-inspector",ie);var Pi=Object.defineProperty,ne=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Pi(e,t,i),i};const us=240,ji=60,gs=class extends A{constructor(){super(...arguments),this.timelineId=null,this.date="",this._playing=!1,this._minute=null,this._nextDay=!1,this._run=0,this._groupId=null,this._unsub=null}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){this._playing&&(e.has("timelineId")||this.group?.id!==this._groupId)&&this.stop()}get playing(){return this._playing}play(){if(!this.hass||!this.group||!this.timelineId||!this.date)return;this._playing&&this.stop();const e=this.hass,t=this.group.id,s=++this._run;ls(t,this),this._groupId=t,this._playing=!0,this._setMinute(us,!1),this._unsub=Js(e,structuredClone(this.group),this.timelineId,this.date,i=>{s===this._run&&(i.done?this.stop():this._setMinute(i.minute,i.day_offset===1))},us,ji),this._unsub.catch(i=>{s===this._run&&(this._unsub=null,this.stop(),te(this,`Play day failed: ${j(i)}`,"error"))})}stop(){if(!this._playing)return;this._run++;const e=this.hass,t=this._groupId,s=this._unsub;this._unsub=null,this._playing=!1,this._groupId=null,this._setMinute(null,!1),s?.then(i=>i()).catch(()=>{}),ds(t,this),e&&Tt(e,t).catch(()=>{})}yieldPreview(){this.stop()}_setMinute(e,t){const s=e===null?null:(Math.round(e)%$+$)%$;this._nextDay=t,s!==this._minute&&(this._minute=s,v(this,"play-minute",s))}render(){const e=!this.hass||!this.timelineId||!this.group?.lights.length;return o`
      ${this._playing?o`<span class="badge primary live" role="status">
            <span class="dot" aria-hidden="true"></span>
            Previewing on lights${this._minute!==null?o` · <strong>${q(this._minute)}</strong>`:d}${this._nextDay?o` <span class="muted">(next day)</span>`:d}
          </span>`:d}
      <button
        class="btn ${this._playing?"primary":""}"
        ?disabled=${!this._playing&&e}
        title=${this._playing?"Stop the preview; the Timeline takes over the lights again":"Play this Timeline for the chosen date on the real lights, 04:00 to 04:00 in 60 s"}
        @click=${()=>this._playing?this.stop():this.play()}
      >
        ${this._playing?o`${f(di,18)} Stop`:o`${f(li,18)} Play day`}
      </button>
    `}};gs.styles=[D,I`
      :host {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        flex-wrap: wrap;
        justify-content: flex-end;
      }
      .live strong {
        font-variant-numeric: tabular-nums;
      }
      .dot {
        width: 8px;
        height: 8px;
        border-radius: 50%;
        background: var(--kl-error);
        animation: pulse 1.2s ease-in-out infinite;
      }
      @keyframes pulse {
        50% {
          opacity: 0.3;
        }
      }
      @media (prefers-reduced-motion: reduce) {
        .dot {
          animation: none;
        }
      }
    `];let J=gs;ne([p({attribute:!1})],J.prototype,"hass"),ne([p({attribute:!1})],J.prototype,"group"),ne([p({attribute:!1})],J.prototype,"timelineId"),ne([p({attribute:!1})],J.prototype,"date"),ne([m()],J.prototype,"_playing"),ne([m()],J.prototype,"_minute"),ne([m()],J.prototype,"_nextDay"),N("kl-play-day",J);var zi=Object.defineProperty,P=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&zi(e,t,i),i};const R=n=>`${n/$*100}%`,dt=n=>Math.max(0,Math.min($-1,n)),ms=class extends A{constructor(){super(...arguments),this.evaluation=null,this.lights=[],this.issues=[],this.selectedKeyframeId=null,this.nowMinute=null,this.cursorMinute=null,this.playMinute=null,this.zoom=1,this._width=0,this._dragging=null,this._resize=new ResizeObserver(e=>{this._width=e[0]?.contentRect.width??0}),this._lastZoom=1}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{const e=this.renderRoot.querySelector(".scroller");e&&this._resize.observe(e)})}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}updated(){if(this.playMinute!==null&&this.zoom>1){const e=this.renderRoot.querySelector(".scroller");if(e){const t=this.playMinute/$*e.scrollWidth;(t<e.scrollLeft||t>e.scrollLeft+e.clientWidth)&&(e.scrollLeft=t-e.clientWidth*.1)}}if(this.zoom!==this._lastZoom){const e=this.renderRoot.querySelector(".scroller");if(e){const t=this.cursorMinute??this.nowMinute??720,s=e.scrollWidth;e.scrollLeft=t/$*s-e.clientWidth/2}this._lastZoom=this.zoom}}minuteOf(e){if(e.kind==="clock")return H(e.clock_time);const t=this.evaluation?.keyframes.find(s=>s.keyframe_id===e.id);return t?H(t.at):null}_minuteAt(e){const t=this.renderRoot.querySelector(".track").getBoundingClientRect();return dt((e-t.left)/t.width*$)}_snap(e,t){const s=t?1:5;return dt(Math.round(e/s)*s)}_onMarkerDown(e,t){e.button===0&&(e.stopPropagation(),v(this,"select-keyframe",t.id),t.kind==="clock"&&(e.currentTarget.setPointerCapture(e.pointerId),this._drag={id:t.id,startX:e.clientX,moved:!1,pointerId:e.pointerId}))}_onMarkerMove(e){const t=this._drag;if(!t||t.pointerId!==e.pointerId||!t.moved&&Math.abs(e.clientX-t.startX)<4)return;t.moved=!0,this._dragging=t.id;const s=this._snap(this._minuteAt(e.clientX),e.shiftKey||e.altKey);v(this,"move-keyframe",{keyframeId:t.id,minute:s,final:!1})}_onMarkerUp(e){const t=this._drag;if(!(!t||t.pointerId!==e.pointerId)&&(this._drag=void 0,this._dragging=null,t.moved)){const s=this._snap(this._minuteAt(e.clientX),e.shiftKey||e.altKey);v(this,"move-keyframe",{keyframeId:t.id,minute:s,final:!0})}}_onMarkerKey(e,t){if(e.key==="Enter"||e.key===" "){e.preventDefault(),v(this,"select-keyframe",t.id);return}if(t.kind!=="clock")return;const s=H(t.clock_time)??0,i={ArrowLeft:e.shiftKey?-1:-5,ArrowDown:e.shiftKey?-1:-5,ArrowRight:e.shiftKey?1:5,ArrowUp:e.shiftKey?1:5,PageDown:-60,PageUp:60};let a=null;e.key in i?a=dt(s+i[e.key]):e.key==="Home"?a=0:e.key==="End"&&(a=$-1),a!==null&&(e.preventDefault(),v(this,"select-keyframe",t.id),v(this,"move-keyframe",{keyframeId:t.id,minute:a,final:!0}))}_onMarkerDblClick(e,t){e.stopPropagation(),v(this,"open-keyframe-scene",t.id)}_onTrackClick(e){e.target.closest(".marker")||v(this,"cursor",Math.round(this._minuteAt(e.clientX)))}_onLaneDblClick(e){e.target.closest(".marker")||v(this,"add-keyframe-at",this._snap(this._minuteAt(e.clientX),!1))}render(){const e=this._width*this.zoom/24||40,t=[1,2,3,4,6].find(l=>l*e>=40)??6,s=Array.from({length:25},(l,c)=>c),i=new Set(this.issues.flatMap(l=>y(l)?l.keyframe_ids:[])),a=new Set(this.issues.flatMap(l=>y(l)?[]:l.keyframe_ids)),r=this.group.lights;return o`
      <div class="scroller" tabindex="-1">
        <div class="track" style="width:${this.zoom*100}%" @click=${this._onTrackClick}>
          <div class="ruler" aria-hidden="true">
            ${s.map(l=>o`<span class="tick ${l%t===0?"major":""}" style="left:${R(l*60)}">
                ${l%t===0&&l<24?o`<span class="tick-label">${String(l).padStart(2,"0")}</span>`:d}
              </span>`)}
          </div>

          <div class="lane" @dblclick=${this._onLaneDblClick}>
            ${this._renderSpans(i)}
            ${s.map(l=>o`<span class="grid ${l%t===0?"major":""}" style="left:${R(l*60)}"></span>`)}
            ${this.timeline.keyframes.map((l,c)=>this._renderMarker(l,c,i,a))}
          </div>

          <div class="strips">
            ${r.length?r.map(l=>this._renderStrip(l)):o`<div class="strip-empty muted small">Add lights to see their colour through the day.</div>`}
          </div>

          ${(this.playMinute??this.nowMinute)!==null?o`<div class="playhead ${this.playMinute!==null?"playing":""}" style="left:${R(this.playMinute??this.nowMinute)}" aria-hidden="true">
                <span class="playhead-knob">${q(this.playMinute??this.nowMinute)}</span>
              </div>`:d}
          ${this.cursorMinute!==null?o`<div class="cursor" style="left:${R(this.cursorMinute)}" aria-hidden="true"></div>`:d}
        </div>
      </div>
    `}_renderSpans(e){return this.evaluation?this.evaluation.keyframes.map(t=>{const s=H(t.span.earliest),i=H(t.span.latest);if(s===null||i===null||s===i)return d;const a=`span ${e.has(t.keyframe_id)?"error":""} ${t.keyframe_id===this.selectedKeyframeId?"selected":""}`,r=`Yearly Span ${t.span.earliest}\u2013${t.span.latest}`;return i>s?o`<span class=${a} title=${r} style="left:${R(s)};width:${R(i-s)}"></span>`:o`<span class=${a} title=${r} style="left:${R(s)};width:${R($-s)}"></span>
        <span class=${a} title=${r} style="left:0;width:${R(i)}"></span>`}):d}_renderMarker(e,t,s,i){const a=this.minuteOf(e);if(a===null)return d;const r=this.evaluation?.keyframes.find(_=>_.keyframe_id===e.id),l=e.id===this.selectedKeyframeId,c=ke(this.group,e.scene_id),h=$e(e),u=q(a),g=`${e.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${t+1}: ${c} at ${u}${e.kind==="solar"?` (${h})`:""}${r?.pinned?", pinned":""}`,b=["marker",e.kind,l?"selected":"",s.has(e.id)?"error":i.has(e.id)?"warning":"",r?.pinned?"pinned":"",this._dragging===e.id?"dragging":""].join(" ");return o`<div
      class=${b}
      style="left:${R(a)}"
      tabindex="0"
      role=${e.kind==="clock"?"slider":"button"}
      aria-label=${g}
      aria-pressed=${e.kind==="clock"?d:l}
      aria-valuemin=${e.kind==="clock"?0:d}
      aria-valuemax=${e.kind==="clock"?$-1:d}
      aria-valuenow=${e.kind==="clock"?a:d}
      aria-valuetext=${e.kind==="clock"?`${u}, ${c}`:d}
      title=${`${c} \u2014 ${e.kind==="clock"?u:`${h} \u2192 ${u}`}${r?.pinned?" (pinned)":""} \xB7 double-click to edit the Scene`}
      @pointerdown=${_=>this._onMarkerDown(_,e)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${_=>this._onMarkerKey(_,e)}
      @dblclick=${_=>this._onMarkerDblClick(_,e)}
      @focus=${()=>!l&&v(this,"select-keyframe",e.id)}
    >
      <span class="stem"></span>
      <span class="head">
        ${e.kind==="solar"?o`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`:o`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mlabel">${c}<br /><span class="mtime">${u}</span></span>
    </div>`}_renderStrip(e){const t=this.lights.find(a=>a.entity_id===e)?.name??e,s=this.evaluation?.samples??[];let i="transparent";if(s.length){const a=s.length>1?s[1].minute-s[0].minute:$;i=`linear-gradient(90deg, ${s.map(r=>{const l=r.lights[e];return`${l?F(l.display_rgb):"transparent"} ${((r.minute+a/2)/$*100).toFixed(3)}%`}).join(", ")})`}return o`<div class="strip" style="background:${i}" title=${t}>
      <span class="strip-label">${t}</span>
    </div>`}};ms.styles=[D,I`
      :host {
        display: block;
        min-width: 0;
      }
      .scroller {
        overflow-x: auto;
        overflow-y: hidden;
        width: 100%;
        border: 1px solid var(--kl-divider);
        border-radius: 8px;
        background: var(--kl-card);
        overscroll-behavior-x: contain;
      }
      .track {
        position: relative;
        min-width: 100%;
        user-select: none;
        -webkit-user-select: none;
        padding-bottom: 6px;
      }
      .ruler {
        position: relative;
        height: 24px;
        border-bottom: 1px solid var(--kl-divider);
        cursor: crosshair;
      }
      .tick {
        position: absolute;
        bottom: 0;
        width: 1px;
        height: 5px;
        background: var(--kl-divider);
      }
      .tick.major {
        height: 8px;
        background: var(--kl-text-2);
      }
      .tick-label {
        position: absolute;
        bottom: 9px;
        left: 3px;
        font-size: 11px;
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
      }
      .lane {
        position: relative;
        height: 86px;
        border-bottom: 1px solid var(--kl-divider);
      }
      .grid {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: color-mix(in srgb, var(--kl-divider) 50%, transparent);
        pointer-events: none;
      }
      .grid.major {
        background: var(--kl-divider);
      }
      .span {
        position: absolute;
        top: 30px;
        height: 14px;
        border-radius: 7px;
        background: color-mix(in srgb, var(--kl-primary) 18%, transparent);
        border: 1px solid color-mix(in srgb, var(--kl-primary) 35%, transparent);
      }
      .span.selected {
        background: color-mix(in srgb, var(--kl-primary) 32%, transparent);
        border-color: var(--kl-primary);
      }
      .span.error {
        background: color-mix(in srgb, var(--kl-error) 22%, transparent);
        border-color: var(--kl-error);
      }
      .marker {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 32px;
        margin-left: -16px;
        display: flex;
        flex-direction: column;
        align-items: center;
        cursor: pointer;
        z-index: 2;
        touch-action: none;
        color: var(--kl-primary);
        outline: none;
      }
      .marker.clock {
        cursor: ew-resize;
      }
      .marker.dragging {
        cursor: grabbing;
        z-index: 3;
      }
      .stem {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 2px;
        margin-left: -1px;
        background: currentColor;
        opacity: 0.55;
      }
      .head {
        position: relative;
        margin-top: 24px;
        width: 26px;
        height: 26px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid currentColor;
        display: flex;
        align-items: center;
        justify-content: center;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.25);
      }
      .head svg {
        width: 18px;
        height: 18px;
      }
      .marker.solar {
        color: var(--kl-warning);
      }
      .marker.selected .head {
        background: currentColor;
        color: inherit;
      }
      .marker.selected .head svg {
        color: var(--kl-card);
      }
      .marker.selected .stem {
        opacity: 1;
      }
      .marker:focus-visible .head {
        outline: 2px solid var(--kl-text);
        outline-offset: 2px;
      }
      .marker.error {
        color: var(--kl-error);
      }
      .marker.pinned .head {
        border-style: dashed;
      }
      .mlabel {
        position: relative;
        margin-top: 2px;
        font-size: 10px;
        line-height: 1.15;
        text-align: center;
        color: var(--kl-text);
        white-space: nowrap;
        max-width: 72px;
        overflow: hidden;
        text-overflow: ellipsis;
        background: color-mix(in srgb, var(--kl-card) 80%, transparent);
        border-radius: 3px;
        padding: 0 2px;
        pointer-events: none;
      }
      .mtime {
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
      }
      .strips {
        display: flex;
        flex-direction: column;
        gap: 3px;
        padding-top: 6px;
        cursor: crosshair;
      }
      .strip {
        position: relative;
        height: 22px;
        border-top: 1px solid var(--kl-divider);
        border-bottom: 1px solid var(--kl-divider);
      }
      .strip-label {
        position: sticky;
        left: 4px;
        display: inline-block;
        margin: 2px 4px;
        font-size: 11px;
        line-height: 16px;
        padding: 0 6px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-card) 82%, transparent);
        color: var(--kl-text);
        max-width: 160px;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        pointer-events: none;
      }
      .strip-empty {
        padding: 8px;
      }
      .playhead {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        margin-left: -1px;
        background: var(--kl-error);
        pointer-events: none;
        z-index: 4;
      }
      .playhead-knob {
        position: absolute;
        top: 2px;
        left: 50%;
        transform: translateX(-50%);
        font-size: 10px;
        line-height: 14px;
        padding: 0 4px;
        border-radius: 7px;
        background: var(--kl-error);
        color: #fff;
        font-variant-numeric: tabular-nums;
      }
      .playhead.playing,
      .playhead.playing .playhead-knob {
        background: var(--kl-primary);
      }
      .cursor {
        position: absolute;
        top: 24px;
        bottom: 0;
        width: 0;
        border-left: 2px dashed var(--kl-text);
        margin-left: -1px;
        pointer-events: none;
        z-index: 3;
        opacity: 0.7;
      }
    `];let O=ms;P([p({attribute:!1})],O.prototype,"group"),P([p({attribute:!1})],O.prototype,"timeline"),P([p({attribute:!1})],O.prototype,"evaluation"),P([p({attribute:!1})],O.prototype,"lights"),P([p({attribute:!1})],O.prototype,"issues"),P([p({attribute:!1})],O.prototype,"selectedKeyframeId"),P([p({attribute:!1})],O.prototype,"nowMinute"),P([p({attribute:!1})],O.prototype,"cursorMinute"),P([p({attribute:!1})],O.prototype,"playMinute"),P([p({type:Number})],O.prototype,"zoom"),P([m()],O.prototype,"_width"),P([m()],O.prototype,"_dragging"),N("kl-timeline-track",O);var Ki=Object.defineProperty,w=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Ki(e,t,i),i};const X=[1,2,3,4,6,8],_s="keyframe-lights:timelines-expanded",Ui=new Set(["weekday_gap","weekday_overlap"]);function Vi(){try{return localStorage.getItem(_s)==="1"}catch{return!1}}const fs=class extends A{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedTimelineId=null,this.selectedKeyframeId=null,this.narrow=!1,this._date="",this._today="",this._nowMinute=0,this._cursor=null,this._zoom=1,this._evaluation=null,this._evalError=null,this._evaluating=!1,this._timelinesExpanded=Vi(),this._playMinute=null,this._evalKey="",this._sortKeys=new Map,this._pendingSort=null,this._evalSeq=0,this._evaluateSoon=be(()=>{this._evaluate()},250),this._weekdayIssueKey=""}connectedCallback(){super.connectedCallback(),this._tick(),this._date||(this._date=this._today),this.narrow&&(this._zoom=3),this._clock=window.setInterval(()=>this._tick(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._evaluateSoon.cancel()}_tick(){const e=Ht(this.location?.time_zone??this.hass?.config?.time_zone);this._today=e.date,this._nowMinute=e.minute}get _timeline(){const e=this.group.timelines;if(this.selectedTimelineId&&e[this.selectedTimelineId])return e[this.selectedTimelineId];const t=Ye(this._date||this._today);return Object.values(e).find(s=>s.weekdays.includes(t))??Object.values(e)[0]}get _keyframe(){return this._timeline?.keyframes.find(e=>e.id===this.selectedKeyframeId)}_select(e){v(this,"selection-changed",e)}_openKeyframeScene(e){const t=this._timeline?.keyframes.find(s=>s.id===e);!t||!this.group.scenes[t.scene_id]||this._select({tab:"scenes",sceneId:t.scene_id})}willUpdate(e){e.has("location")&&this.location&&this._tick(),this._expandForWeekdayIssues()}updated(){const e=this._timeline;if(!e||!this.hass||!this._date)return;const t=`${e.id}|${this._date}|${JSON.stringify(this.group)}`;t!==this._evalKey&&(this._evalKey=t,this._evaluateSoon())}async _evaluate(){const e=this._timeline;if(!e||!this.hass)return;const t=++this._evalSeq;this._evaluating=!0;try{const s=await Lt(this.hass,this.group,e.id,this._date,5);if(t!==this._evalSeq)return;this._evaluation=s,this._evalError=null;for(const i of s.keyframes){const a=H(i.span.earliest),r=H(i.span.latest);a!==null&&r!==null&&this._sortKeys.set(i.keyframe_id,(a+r)/2)}this._applyPendingSort()}catch(s){if(t!==this._evalSeq)return;this._evaluation=null,this._evalError={code:Xe(s),message:j(s)}}finally{t===this._evalSeq&&(this._evaluating=!1)}}_toggleTimelines(){this._timelinesExpanded=!this._timelinesExpanded;try{localStorage.setItem(_s,this._timelinesExpanded?"1":"0")}catch{}}_expandForWeekdayIssues(){const e=this._timeline?.id,t=this.issues.filter(i=>Ui.has(i.code)&&(!i.timeline_id||i.timeline_id===e)).map(i=>`${i.code}|${i.timeline_id??""}|${i.message}`).join(`
`),s=t?`${e}
${t}`:"";s&&s!==this._weekdayIssueKey&&(this._timelinesExpanded=!0),this._weekdayIssueKey=s}_change(e){v(this,"group-changed",Pe(this.group,e))}_changeTimeline(e){const t=this._timeline?.id;t&&this._change(s=>e(s.timelines[t],s))}_sortKey(e){return e.kind==="clock"?H(e.clock_time):this._sortKeys.get(e.id)??null}_sorted(e){const t=e.map((i,a)=>({k:i,i:a,m:this._sortKey(i)}));let s=-1;for(const i of t)i.m===null?i.m=s:s=i.m;return t.sort((i,a)=>i.m-a.m||i.i-a.i).map(i=>i.k)}get _outOfOrder(){const e=this._timeline?.keyframes??[];return this._sorted(e).some((t,s)=>t!==e[s])}_applyPendingSort(){const e=this._pendingSort,t=this._timeline;!e||!t||!this._sortKeys.has(e)||(this._pendingSort=null,this._sorted(t.keyframes).some((s,i)=>s!==t.keyframes[i])&&this._changeTimeline(s=>s.keyframes=this._sorted(s.keyframes)))}_onMove(e){const{keyframeId:t,minute:s,final:i}=e.detail;this._changeTimeline(a=>{const r=a.keyframes.find(l=>l.id===t);!r||r.kind!=="clock"||(r.clock_time=q(s),i&&(a.keyframes=this._sorted(a.keyframes)))})}_onKeyframeChanged(e){const{keyframe:t,reorder:s}=e.detail;this._changeTimeline(i=>{i.keyframes=i.keyframes.map(a=>a.id===t.id?t:a),s&&t.kind==="clock"&&(i.keyframes=this._sorted(i.keyframes))}),s&&t.kind==="solar"&&(this._sortKeys.delete(t.id),this._pendingSort=t.id)}_defaultSceneId(){return this._keyframe?.scene_id??Object.keys(this.group.scenes)[0]??""}_addClock(e){const t=e??this._cursor??(this._date===this._today?Math.round(this._nowMinute/5)*5:720),s=Ke(this._defaultSceneId(),q(t));this._changeTimeline(i=>i.keyframes=this._sorted([...i.keyframes,s])),this._select({keyframeId:s.id})}_addSolar(){const e=ni(this._defaultSceneId());this._pendingSort=e.id,this._changeTimeline(t=>t.keyframes.push(e)),this._select({keyframeId:e.id})}async _deleteKeyframe(e){this._timeline?.keyframes.find(t=>t.id===e)&&(this._changeTimeline(t=>t.keyframes=t.keyframes.filter(s=>s.id!==e)),this._select({keyframeId:null}))}_toggleWeekday(e){const t=this._timeline;t&&this._change(s=>{const i=s.timelines[t.id];if(i.weekdays.includes(e))i.weekdays=i.weekdays.filter(a=>a!==e);else{for(const a of Object.values(s.timelines))a.weekdays=a.weekdays.filter(r=>r!==e);i.weekdays=[...i.weekdays,e].sort((a,r)=>a-r)}})}_addTimeline(){const e=new Set(Object.values(this.group.timelines).flatMap(a=>a.weekdays)),t=[0,1,2,3,4,5,6].filter(a=>!e.has(a)),s=qt(`Timeline ${Object.keys(this.group.timelines).length+1}`,t),i=Object.keys(this.group.scenes)[0];i&&(s.keyframes=[Ke(i,"07:00")]),this._change(a=>a.timelines[s.id]=s),this._select({timelineId:s.id,keyframeId:null}),this._timelinesExpanded=!0}_duplicateTimeline(e){const t={...structuredClone(e),id:K(),name:`${e.name} (copy)`,weekdays:[]};t.keyframes=t.keyframes.map(s=>({...s,id:K()})),this._change(s=>s.timelines[t.id]=t),this._select({timelineId:t.id,keyframeId:null}),this._timelinesExpanded=!0}async _deleteTimeline(e){await Rt(this,{heading:`Delete Timeline \u201C${e.name}\u201D?`,message:e.weekdays.length?`${e.weekdays.map(t=>ce[t]).join(", ")} will need another Timeline before you can save.`:"It is not assigned to any day.",confirmLabel:"Delete",danger:!0})&&(this._change(t=>delete t.timelines[e.id]),this._select({timelineId:null,keyframeId:null}))}render(){const e=Object.values(this.group.timelines),t=this._timeline,s=new Map;for(const l of e)for(const c of l.weekdays)s.set(c,l);const i=[0,1,2,3,4,5,6].filter(l=>!s.has(l)),a=(t?this.issues.filter(l=>l.timeline_id===t.id||!l.timeline_id&&!l.keyframe_ids?.length):this.issues).filter(l=>!l.keyframe_ids?.length),r=this._timelinesExpanded;return o`
      <section class="card stack">
        <div class="row">
          <h3>Timelines</h3>
          <span class="spacer"></span>
          <button class="btn" @click=${this._addTimeline}>${f(xe,18)} New Timeline</button>
          ${t?o`<button
                class="icon-btn tl-toggle"
                aria-expanded=${r}
                aria-controls="tl-details"
                aria-label="Timeline name and days"
                title=${r?"Hide Timeline name and days":"Show Timeline name and days"}
                @click=${this._toggleTimelines}
              >
                ${f(rt,24)}
              </button>`:d}
        </div>
        <div class="tl-chips" role="listbox" aria-label="Timelines">
          ${e.map(l=>{const c=this.issues.some(h=>h.timeline_id===l.id&&y(h));return o`<button
              role="option"
              class="tl-chip ${c?"error":""}"
              aria-selected=${l.id===t?.id}
              @click=${()=>this._select({timelineId:l.id,keyframeId:null})}
            >
              <span class="tl-name">${l.name||"Unnamed Timeline"}</span>
              <span class="tl-days small">${l.weekdays.length?l.weekdays.map(h=>Pt[h]).join(" "):"No days"}</span>
            </button>`})}
        </div>

        ${t?o`
              <div id="tl-details" class="tl-collapse ${r?"open":""}" ?inert=${!r}>
                <div class="tl-clip">
                  <div class="tl-details stack">
                    <div class="row tl-edit">
                      <label class="field grow">
                        <span class="label">Timeline name</span>
                        <input
                          type="text"
                          .value=${t.name}
                          @input=${l=>this._changeTimeline(c=>c.name=l.target.value)}
                        />
                      </label>
                      <button class="icon-btn" title="Duplicate Timeline" aria-label="Duplicate Timeline" @click=${()=>this._duplicateTimeline(t)}>
                        ${f(Zt,20)}
                      </button>
                      <button
                        class="icon-btn"
                        title="Delete Timeline"
                        aria-label="Delete Timeline"
                        ?disabled=${e.length<=1}
                        @click=${()=>this._deleteTimeline(t)}
                      >
                        ${f(we,20)}
                      </button>
                    </div>
                    <div class="field">
                      <span class="label" id="wd-l">Days of the week</span>
                      <div class="weekdays" role="group" aria-labelledby="wd-l">
                        ${Pt.map((l,c)=>{const h=s.get(c),u=h?.id===t.id;return o`<button
                            class="wd ${u?"mine":h?"other":"none"}"
                            aria-pressed=${u}
                            aria-label="${ce[c]}${h&&!u?` (now ${h.name})`:""}"
                            title=${h&&!u?`${ce[c]}: ${h.name} \u2014 click to move here`:ce[c]}
                            @click=${()=>this._toggleWeekday(c)}
                          >
                            ${l}
                          </button>`})}
                      </div>
                      ${i.length?o`<span class="small warn-text">Not covered by any Timeline: ${i.map(l=>ce[l]).join(", ")}</span>`:o`<span class="small muted">Every day is covered by exactly one Timeline.</span>`}
                    </div>
                  </div>
                </div>
              </div>
            `:o`<p class="muted">No Timelines yet.</p>`}
        ${a.map(l=>o`<div class="issue ${y(l)?"error":"warning"}">
            ${f(y(l)?V:U,18)}<span>${l.message}</span>
          </div>`)}
      </section>

      ${t?this._renderTrackCard(t):d}
      ${t?this._renderInspector(t):d}
    `}_renderTrackCard(e){const t=Number((this._date||this._today).slice(0,4)),s=Nt(this._date),i=Ye(this._date),a=e.weekdays.includes(i),r=this.hass?.locale?.language??this.hass?.language,l=this._date===this._today,c=this.issues.filter(u=>u.timeline_id===e.id),h=this._evalError?.code==="evaluation_failed";return o`
      <section class="card stack track-card">
        <div class="row controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong class="date-text">${de(this._date,r)}</strong>
              ${a?d:o`<span class="warn-text"> — this Timeline isn’t assigned to ${ce[i]}</span>`}
            </label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${Dt(t)}
                step="1"
                .value=${String(s)}
                aria-valuetext=${de(this._date,r)}
                @input=${u=>this._date=Et(t,Number(u.target.value))}
              />
              <button class="btn" ?disabled=${this._date===this._today} @click=${()=>this._date=this._today}>Today</button>
            </div>
          </div>
          <div class="row zoom" role="group" aria-label="Zoom">
            <button
              class="icon-btn"
              aria-label="Zoom out"
              title="Zoom out"
              ?disabled=${this._zoom<=X[0]}
              @click=${()=>this._zoom=X[Math.max(0,X.indexOf(this._zoom)-1)]}
            >
              ${f(hi,20)}
            </button>
            <span class="small muted zoom-level">${this._zoom}×</span>
            <button
              class="icon-btn"
              aria-label="Zoom in"
              title="Zoom in"
              ?disabled=${this._zoom>=X[X.length-1]}
              @click=${()=>this._zoom=X[Math.min(X.length-1,X.indexOf(this._zoom)+1)]}
            >
              ${f(xe,20)}
            </button>
          </div>
          <kl-play-day
            .hass=${this.hass}
            .group=${this.group}
            .timelineId=${e.id}
            .date=${this._date}
            @play-minute=${u=>this._playMinute=u.detail}
          ></kl-play-day>
        </div>

        <kl-timeline-track
          .group=${this.group}
          .timeline=${e}
          .evaluation=${this._evaluation}
          .lights=${this.lights}
          .issues=${c}
          .selectedKeyframeId=${this.selectedKeyframeId}
          .nowMinute=${l?this._nowMinute:null}
          .cursorMinute=${this._cursor}
          .playMinute=${this._playMinute}
          .zoom=${this._zoom}
          @select-keyframe=${u=>this._select({keyframeId:u.detail})}
          @move-keyframe=${this._onMove}
          @cursor=${u=>this._cursor=u.detail}
          @add-keyframe-at=${u=>this._addClock(u.detail)}
          @open-keyframe-scene=${u=>this._openKeyframeScene(u.detail)}
        ></kl-timeline-track>

        <div class="row">
          <button class="btn" @click=${()=>this._addClock()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${f(_i,18)} Add Clock Keyframe
          </button>
          <button class="btn" @click=${()=>this._addSolar()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${f(mi,18)} Add Solar Keyframe
          </button>
          ${this._outOfOrder?o`<button class="btn" @click=${()=>this._changeTimeline(u=>u.keyframes=this._sorted(u.keyframes))}>
                Sort keyframes by time
              </button>`:d}
          <span class="spacer"></span>
          <span class="small muted">
            ${this._evaluating?"Updating preview\u2026":this.narrow?"":"Drag Clock Keyframes \xB7 double-click the track to add \xB7 double-click a keyframe to edit its Scene \xB7 click the strips to inspect"}
          </span>
        </div>
        ${this._evalError?o`<div class="issue ${h?"warning":"error"}">
              ${f(h?U:V,18)}
              <span>
                ${h?"This draft can\u2019t be previewed yet \u2014 fix the issues shown above to see the colour strips.":`Preview unavailable: ${this._evalError.message}`}
              </span>
            </div>`:d}
        ${this._renderReadout()}
      </section>
    `}_renderReadout(){const e=this._evaluation?.samples??[];if(!e.length||!this.group.lights.length)return d;const t=this._cursor??(this._date===this._today?this._nowMinute:null);if(t===null)return o`<p class="small muted readout-hint">Click the track to see each light’s values at that time.</p>`;let s=e[0];for(const i of e)i.minute<=t&&(s=i);return o`
      <div class="readout">
        <div class="row">
          <strong>${q(t)}</strong>
          <span class="muted small">${this._cursor===null?"now":"cursor"}</span>
          ${this._cursor!==null?o`<button class="btn small-btn" @click=${()=>this._cursor=null}>Clear</button>`:d}
        </div>
        <ul role="list">
          ${this.group.lights.map(i=>{const a=s.lights[i],r=this.lights.find(l=>l.entity_id===i)?.name??i;return o`<li>
              <span class="swatch ${a&&a.on!==!1?"":"off"}" style=${a&&a.on!==!1?`background:${F(a.display_rgb)}`:""}></span>
              <span class="rname">${r}</span>
              <span class="muted small">${a?Ut(a):"\u2014"}</span>
            </li>`})}
        </ul>
      </div>
    `}_renderInspector(e){const t=this._keyframe;if(!t)return o`<section class="card empty">
        ${e.keyframes.length?"Select a keyframe on the track to edit it.":"This Timeline has no keyframes yet \u2014 add one above."}
      </section>`;const s=this._evaluation?.keyframes.find(a=>a.keyframe_id===t.id)??null,i=this.hass?.locale?.language??this.hass?.language;return o`<section class="card">
      <kl-keyframe-inspector
        .keyframe=${t}
        .group=${this.group}
        .resolved=${s}
        .index=${e.keyframes.indexOf(t)}
        .dateLabel=${de(this._date,i)}
        .issues=${this.issues.filter(a=>a.keyframe_ids?.includes(t.id))}
        @keyframe-changed=${this._onKeyframeChanged}
        @delete-keyframe=${a=>this._deleteKeyframe(a.detail)}
        @edit-scene=${a=>this._select({tab:"scenes",sceneId:a.detail})}
      ></kl-keyframe-inspector>
    </section>`}};fs.styles=[D,I`
      :host {
        display: flex;
        flex-direction: column;
        gap: 16px;
        min-width: 0;
      }
      p {
        margin: 0;
      }
      .grow {
        flex: 1;
      }
      .nowrap {
        flex-wrap: nowrap;
      }
      .tl-chips {
        display: flex;
        gap: 8px;
        flex-wrap: wrap;
      }
      .tl-chip {
        display: flex;
        flex-direction: column;
        align-items: flex-start;
        gap: 2px;
        padding: 8px 14px;
        border-radius: 10px;
        border: 1px solid var(--kl-divider);
        background: transparent;
        cursor: pointer;
        text-align: left;
        min-width: 0;
        max-width: 100%;
      }
      .tl-chip[aria-selected="true"] {
        border-color: var(--kl-primary);
        background: color-mix(in srgb, var(--kl-primary) 12%, transparent);
      }
      .tl-chip.error {
        border-color: var(--kl-error);
      }
      .tl-name {
        font-weight: 500;
      }
      .tl-days {
        color: var(--kl-text-2);
      }
      .tl-toggle .icon {
        transform: rotate(90deg);
        transition: transform 0.18s ease;
      }
      .tl-toggle[aria-expanded="true"] .icon {
        transform: rotate(-90deg);
      }
      /* Collapses to zero height. The negative margins cancel the card's stack gap
         and the padding that keeps focus rings inside the clip box. */
      .tl-collapse {
        display: grid;
        grid-template-rows: 0fr;
        margin: -12px -4px 0;
        visibility: hidden;
        transition:
          grid-template-rows 0.18s ease,
          margin 0.18s ease,
          visibility 0s linear 0.18s;
      }
      .tl-collapse.open {
        grid-template-rows: 1fr;
        margin: -4px;
        visibility: visible;
        transition:
          grid-template-rows 0.18s ease,
          margin 0.18s ease,
          visibility 0s;
      }
      .tl-clip {
        min-height: 0;
        overflow: hidden;
      }
      .tl-details {
        padding: 4px;
      }
      @media (prefers-reduced-motion: reduce) {
        .tl-toggle .icon,
        .tl-collapse,
        .tl-collapse.open {
          transition: none;
        }
      }
      .tl-edit {
        flex-wrap: nowrap;
        align-items: flex-end;
      }
      .weekdays {
        display: flex;
        gap: 6px;
        flex-wrap: wrap;
      }
      .wd {
        width: 42px;
        height: 42px;
        border-radius: 50%;
        border: 1px solid var(--kl-divider);
        background: transparent;
        cursor: pointer;
        font-weight: 500;
      }
      @media (max-width: 420px) {
        .weekdays {
          gap: 4px;
        }
        .wd {
          width: 36px;
          height: 36px;
        }
      }
      .wd.mine {
        background: var(--kl-primary);
        color: var(--kl-on-primary);
        border-color: var(--kl-primary);
      }
      .wd.other {
        color: var(--kl-text-2);
        background: var(--kl-surface);
      }
      .wd.none {
        border: 2px dashed var(--kl-warning);
      }
      .warn-text {
        color: var(--kl-warning);
      }
      .controls {
        align-items: flex-end;
        flex-wrap: nowrap;
      }
      .date {
        flex: 1;
      }
      .date-text {
        color: var(--kl-text);
        font-weight: 500;
      }
      .zoom {
        flex: none;
        flex-wrap: nowrap;
        gap: 0;
      }
      .zoom-level {
        min-width: 24px;
        text-align: center;
      }
      @media (max-width: 600px) {
        .controls {
          flex-wrap: wrap;
        }
        .date {
          flex-basis: 100%;
        }
        .zoom {
          margin-left: auto;
        }
      }
      .readout ul {
        list-style: none;
        margin: 8px 0 0;
        padding: 0;
        display: grid;
        grid-template-columns: repeat(auto-fill, minmax(min(100%, 220px), 1fr));
        gap: 6px 16px;
      }
      .readout li {
        display: flex;
        align-items: center;
        gap: 8px;
        min-width: 0;
      }
      .rname {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        flex: 1;
        min-width: 0;
      }
      .small-btn {
        min-height: 28px;
        padding: 0 10px;
        font-size: 12px;
      }
    `];let k=fs;w([p({attribute:!1})],k.prototype,"hass"),w([p({attribute:!1})],k.prototype,"group"),w([p({attribute:!1})],k.prototype,"lights"),w([p({attribute:!1})],k.prototype,"location"),w([p({attribute:!1})],k.prototype,"issues"),w([p({attribute:!1})],k.prototype,"status"),w([p({attribute:!1})],k.prototype,"selectedTimelineId"),w([p({attribute:!1})],k.prototype,"selectedKeyframeId"),w([p({type:Boolean})],k.prototype,"narrow"),w([m()],k.prototype,"_date"),w([m()],k.prototype,"_today"),w([m()],k.prototype,"_nowMinute"),w([m()],k.prototype,"_cursor"),w([m()],k.prototype,"_zoom"),w([m()],k.prototype,"_evaluation"),w([m()],k.prototype,"_evalError"),w([m()],k.prototype,"_evaluating"),w([m()],k.prototype,"_timelinesExpanded"),w([m()],k.prototype,"_playMinute"),N("kl-timeline-editor",k);var Ri=Object.defineProperty,T=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Ri(e,t,i),i};const ae=[{id:"timelines",label:"Timelines"},{id:"scenes",label:"Scenes"},{id:"settings",label:"Settings"}],Gi=new Set(["weekday_gap","weekday_overlap","no_keyframes","overlap","order","invalid_keyframe"]);function Ae(n){return n.timeline_id||Gi.has(n.code)?"timelines":n.scene_id||n.code==="unsupported_setting"?"scenes":"settings"}const vs=class extends A{constructor(){super(...arguments),this.lights=[],this.issues=[],this.validating=!1,this.narrow=!1,this.isNew=!1,this._tab="timelines",this._sceneId=null,this._timelineId=null,this._keyframeId=null,this._issuesOpen=!1,this._select=e=>{e.stopPropagation();const t=e.detail;t.tab&&this._setTab(t.tab),t.sceneId!==void 0&&(this._sceneId=t.sceneId),t.timelineId!==void 0&&(this._timelineId=t.timelineId),t.keyframeId!==void 0&&(this._keyframeId=t.keyframeId)}}connectedCallback(){super.connectedCallback(),this.isNew&&(this._tab="settings")}_setTab(e){e!==this._tab&&(this._tab=e,this.getBoundingClientRect().top<0&&this.scrollIntoView({block:"start"}))}_goToIssue(e){this._setTab(Ae(e)),e.scene_id&&(this._sceneId=e.scene_id),e.timeline_id&&(this._timelineId=e.timeline_id),e.keyframe_ids?.length&&(this._keyframeId=e.keyframe_ids[0])}_onTabKey(e){const t=ae.findIndex(i=>i.id===this._tab);let s=t;if(e.key==="ArrowRight")s=(t+1)%ae.length;else if(e.key==="ArrowLeft")s=(t-1+ae.length)%ae.length;else if(e.key==="Home")s=0;else if(e.key==="End")s=ae.length-1;else return;e.preventDefault(),this._setTab(ae[s].id),this.updateComplete.then(()=>this.renderRoot.querySelector('[role="tab"][aria-selected="true"]')?.focus())}render(){const e=this.issues.filter(y),t=this.issues.filter(i=>!y(i)),s=i=>this.issues.filter(a=>Ae(a)===i);return o`
      ${this.isNew?d:o`<kl-hold-banner
            .status=${this.status}
            .groupId=${this.group.id}
            .lights=${this.lights}
            .timeZone=${this.location?.time_zone}
          ></kl-hold-banner>`}
      ${this.issues.length?o`<section class="card summary ${e.length?"has-errors":""}">
            <button class="summary-head" aria-expanded=${this._issuesOpen} @click=${()=>this._issuesOpen=!this._issuesOpen}>
              ${f(e.length?V:U,20)}
              <span>
                ${e.length?`${e.length} error${e.length===1?"":"s"}`:""}
                ${e.length&&t.length?" \xB7 ":""}
                ${t.length?`${t.length} warning${t.length===1?"":"s"}`:""}
                ${e.length?o`<span class="muted"> — fix errors to save</span>`:d}
              </span>
              <span class="spacer"></span>
              <span class="muted small">${this._issuesOpen?"Hide":"Show"}</span>
            </button>
            ${this._issuesOpen?o`<ul class="issues">
                  ${this.issues.map(i=>o`<li>
                      <button class="issue ${y(i)?"error":"warning"}" @click=${()=>this._goToIssue(i)}>
                        ${f(y(i)?V:U,18)}<span>${i.message}</span>
                      </button>
                    </li>`)}
                </ul>`:d}
          </section>`:d}

      <div class="tabs" role="tablist" aria-label="Light Group editor" @keydown=${this._onTabKey}>
        ${ae.map(i=>{const a=s(i.id),r=a.filter(y).length;return o`<button
            role="tab"
            id="tab-${i.id}"
            aria-selected=${this._tab===i.id}
            aria-controls="panel-${i.id}"
            tabindex=${this._tab===i.id?0:-1}
            @click=${()=>this._setTab(i.id)}
          >
            ${i.label}
            ${a.length?o`<span class="count ${r?"error":"warning"}" aria-label="${a.length} issues">${a.length}</span>`:d}
          </button>`})}
        <span class="spacer"></span>
        ${this.validating?o`<span class="muted small checking">Checking…</span>`:d}
      </div>

      <div role="tabpanel" id="panel-${this._tab}" aria-labelledby="tab-${this._tab}" @selection-changed=${this._select}>
        ${this._renderTab()}
      </div>
    `}_renderTab(){switch(this._tab){case"settings":return o`<kl-group-settings
          .group=${this.group}
          .savedConfig=${this.savedConfig}
          .lights=${this.lights}
          .issues=${this.issues.filter(e=>Ae(e)==="settings")}
          .status=${this.status}
          .timeZone=${this.location?.time_zone}
          .isNew=${this.isNew}
        ></kl-group-settings>`;case"scenes":return o`<kl-scene-library
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .issues=${this.issues.filter(e=>Ae(e)==="scenes")}
          .selectedSceneId=${this._sceneId}
        ></kl-scene-library>`;case"timelines":return o`<kl-timeline-editor
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .location=${this.location}
          .issues=${this.issues.filter(e=>Ae(e)==="timelines")}
          .status=${this.status}
          .narrow=${this.narrow}
          .selectedTimelineId=${this._timelineId}
          .selectedKeyframeId=${this._keyframeId}
        ></kl-timeline-editor>`}}};vs.styles=[D,I`
      :host {
        display: block;
      }
      .summary {
        padding: 0;
        margin-bottom: 12px;
        overflow: hidden;
      }
      .summary-head {
        display: flex;
        align-items: center;
        gap: 10px;
        width: 100%;
        padding: 12px 16px;
        background: none;
        border: none;
        cursor: pointer;
        text-align: left;
      }
      .summary .summary-head .icon {
        color: var(--kl-warning);
      }
      .summary.has-errors .summary-head .icon {
        color: var(--kl-error);
      }
      .issues {
        list-style: none;
        margin: 0;
        padding: 0 12px 12px;
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .issues button {
        width: 100%;
        border: none;
        text-align: left;
        cursor: pointer;
        color: inherit;
      }
      .tabs {
        display: flex;
        align-items: center;
        gap: 4px;
        border-bottom: 1px solid var(--kl-divider);
        margin-bottom: 16px;
        overflow-x: auto;
        scrollbar-width: none;
      }
      [role="tab"] {
        display: inline-flex;
        align-items: center;
        gap: 6px;
        background: none;
        border: none;
        border-bottom: 2px solid transparent;
        padding: 10px 14px;
        font-weight: 500;
        color: var(--kl-text-2);
        cursor: pointer;
        white-space: nowrap;
      }
      [role="tab"][aria-selected="true"] {
        color: var(--kl-primary);
        border-bottom-color: var(--kl-primary);
      }
      .count {
        font-size: 11px;
        min-width: 18px;
        height: 18px;
        padding: 0 5px;
        border-radius: 9px;
        display: inline-flex;
        align-items: center;
        justify-content: center;
        color: #fff;
      }
      .count.error {
        background: var(--kl-error);
      }
      .count.warning {
        background: var(--kl-warning);
      }
      .checking {
        padding-right: 4px;
        white-space: nowrap;
      }
    `];let L=vs;T([p({attribute:!1})],L.prototype,"hass"),T([p({attribute:!1})],L.prototype,"group"),T([p({attribute:!1})],L.prototype,"savedConfig"),T([p({attribute:!1})],L.prototype,"lights"),T([p({attribute:!1})],L.prototype,"location"),T([p({attribute:!1})],L.prototype,"issues"),T([p({attribute:!1})],L.prototype,"status"),T([p({type:Boolean})],L.prototype,"validating"),T([p({type:Boolean})],L.prototype,"narrow"),T([p({type:Boolean})],L.prototype,"isNew"),T([m()],L.prototype,"_tab"),T([m()],L.prototype,"_sceneId"),T([m()],L.prototype,"_timelineId"),T([m()],L.prototype,"_keyframeId"),T([m()],L.prototype,"_issuesOpen"),N("kl-group-editor",L);var qi=Object.defineProperty,C=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&qi(e,t,i),i};const G=n=>`${n/$*100}%`,ct=n=>Math.max(0,Math.min($-1,n)),Zi=10;function Bi(n,e){return n&&e?`${n}\u2013${e}`:n?`not before ${n}`:`not after ${e}`}function ge(n,e){const t=Ye(e);return Object.values(n.timelines).find(s=>s.weekdays.includes(t))}const bs=class extends A{constructor(){super(...arguments),this.lights=[],this.status={},this.narrow=!1,this._date="",this._today="",this._nowMinute=0,this._drafts={},this._evals={},this._evalFailed={},this._issues={},this._selected=null,this._dragMinute=null,this._saving=!1,this._optimistic={},this._evalKeys={},this._evalSeq={},this._validateSeq={},this._evaluateSoon=be(()=>{this._evaluateStale()},200),this._validateSoon=be(()=>{this._validateDrafts()},300)}get dirty(){return Object.keys(this._drafts).length>0}connectedCallback(){super.connectedCallback(),this._tick(),this._clock=window.setInterval(()=>this._tick(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._evaluateSoon.cancel(),this._validateSoon.cancel()}_tick(){const e=Ht(this.location?.time_zone??this.hass?.config?.time_zone);(this._date===""||this._date===this._today)&&(this._date=e.date),this._today=e.date,this._nowMinute=e.minute}get _groups(){return[...new Set([...Object.keys(this.config?.groups??{}),...Object.keys(this._drafts)])].map(e=>this._drafts[e]??this.config.groups[e]).filter(e=>!!e).sort((e,t)=>e.name.localeCompare(t.name))}willUpdate(e){if(e.has("config")){const t={...this._drafts};for(const[s,i]of Object.entries(t)){const a=this.config?.groups[s];(!a||JSON.stringify(a)===JSON.stringify(i))&&delete t[s]}Object.keys(t).length!==Object.keys(this._drafts).length&&(this._drafts=t)}}updated(){if(!this.hass||!this._date)return;let e=!1;for(const t of this._groups){const s=`${ge(t,this._date)?.id}|${this._date}|${JSON.stringify(t)}`;this._evalKeys[t.id]!==s&&(e=!0)}e&&this._evaluateSoon()}async _evaluateStale(){if(!this.hass)return;const e=this.hass,t=this._date;await Promise.all(this._groups.map(async s=>{const i=ge(s,t),a=`${i?.id}|${t}|${JSON.stringify(s)}`;if(this._evalKeys[s.id]===a)return;this._evalKeys[s.id]=a;const r=this._evalSeq[s.id]=(this._evalSeq[s.id]??0)+1;if(!i||!i.keyframes.length){this._evals={...this._evals,[s.id]:null};return}try{const l=await Lt(e,s,i.id,t,Zi);if(r!==this._evalSeq[s.id])return;this._evals={...this._evals,[s.id]:l},this._clearOptimistic(s.id),this._evalFailed={...this._evalFailed,[s.id]:!1}}catch{if(r!==this._evalSeq[s.id])return;this._evalFailed={...this._evalFailed,[s.id]:!0},this._clearOptimistic(s.id)}}))}_clearOptimistic(e){const t=Object.keys(this._optimistic).filter(i=>i.startsWith(`${e}/`));if(!t.length)return;const s={...this._optimistic};for(const i of t)delete s[i];this._optimistic=s}async _validateDrafts(){if(!this.hass)return;const e=this.hass;await Promise.all(Object.values(this._drafts).map(async t=>{const s=this._validateSeq[t.id]=(this._validateSeq[t.id]??0)+1;try{const i=await Ct(e,t);s===this._validateSeq[t.id]&&(this._issues={...this._issues,[t.id]:i.issues??[]})}catch(i){s===this._validateSeq[t.id]&&(this._issues={...this._issues,[t.id]:[{code:"invalid",message:j(i),severity:"error"}]})}}))}_minuteOf(e,t){if(this._dragMinute!==null&&this._selected?.groupId===e&&this._selected.keyframeId===t.id)return this._dragMinute;if(t.kind==="clock")return H(t.clock_time);const s=this._optimistic[`${e}/${t.id}`];if(s!==void 0)return s;const i=this._evals[e]?.keyframes.find(a=>a.keyframe_id===t.id);return i?H(i.at):null}_moveKeyframe(e,t,s){const i=this._drafts[e]??this.config.groups[e];if(!i)return;const a=ge(i,this._date),r=a?.keyframes.find(_=>_.id===t);if(!a||!r)return;const l=r.kind==="clock"?H(r.clock_time):this._minuteOf(e,r);if(l===null||l===s)return;const c=De(i),h=c.timelines[a.id],u=h.keyframes.find(_=>_.id===t);u.kind==="clock"?u.clock_time=q(s):u.sun&&(u.sun.offset_minutes=Math.round((u.sun.offset_minutes??0)+(s-l)));const g=new Map(h.keyframes.map(_=>[_.id,_.id===t?s:this._minuteOf(e,_)]));[...g.values()].every(_=>_!==null)&&(h.keyframes=[...h.keyframes].sort((_,z)=>g.get(_.id)-g.get(z.id))),u.kind==="solar"&&(this._optimistic={...this._optimistic,[`${e}/${t}`]:s});const b={...this._drafts};if(JSON.stringify(c)===JSON.stringify(this.config.groups[e])){delete b[e];const _={...this._issues};delete _[e],this._issues=_}else b[e]=c;this._drafts=b,this._validateSoon()}_minuteAt(e,t){const s=e.getBoundingClientRect();return ct((t-s.left)/s.width*$)}_snap(e,t){const s=t?1:5;return ct(Math.round(e/s)*s)}_onMarkerDown(e,t,s){if(e.button!==0)return;e.stopPropagation(),this._selected={groupId:t,keyframeId:s.id};const i=e.currentTarget.closest(".lane");e.currentTarget.setPointerCapture(e.pointerId),this._drag={groupId:t,keyframeId:s.id,pointerId:e.pointerId,startX:e.clientX,moved:!1,lane:i}}_onMarkerMove(e){const t=this._drag;!t||t.pointerId!==e.pointerId||!t.moved&&Math.abs(e.clientX-t.startX)<4||(t.moved=!0,this._dragMinute=this._snap(this._minuteAt(t.lane,e.clientX),e.shiftKey||e.altKey))}_onMarkerUp(e){const t=this._drag;if(!(!t||t.pointerId!==e.pointerId))if(this._drag=void 0,t.moved){const s=this._snap(this._minuteAt(t.lane,e.clientX),e.shiftKey||e.altKey);this._dragMinute=null,this._moveKeyframe(t.groupId,t.keyframeId,s)}else this._dragMinute=null}_onMarkerKey(e,t,s){const i={ArrowLeft:e.shiftKey?-1:-5,ArrowDown:e.shiftKey?-1:-5,ArrowRight:e.shiftKey?1:5,ArrowUp:e.shiftKey?1:5,PageDown:-60,PageUp:60};if(e.key==="Enter"||e.key===" "){e.preventDefault(),this._selected={groupId:t,keyframeId:s.id};return}if(!(e.key in i))return;const a=this._minuteOf(t,s);a!==null&&(e.preventDefault(),this._selected={groupId:t,keyframeId:s.id},this._moveKeyframe(t,s.id,ct(a+i[e.key])))}_discard(){this._drafts={},this._issues={},this._optimistic={},this._dragMinute=null}async _saveAll(){if(!this.hass||this._saving)return;const e=Object.values(this._drafts);if(e.some(i=>nt(this._issues[i.id]??[])))return;this._saving=!0;const t={...this._drafts};let s=0;try{for(const i of e)try{const a=await At(this.hass,i);a.saved?(delete t[i.id],s++):this._issues={...this._issues,[i.id]:a.issues??[]}}catch(a){te(this,`Saving \u201C${i.name}\u201D failed: ${j(a)}`,"error")}}finally{this._drafts=t,this._saving=!1}s&&(te(this,`Saved ${s} Light Group${s===1?"":"s"}`,"info"),v(this,"config-saved")),Object.keys(t).length&&te(this,"Some Light Groups were not saved: fix their errors","error")}render(){const e=this._groups,t=this.hass?.locale?.language??this.hass?.language,s=this._date||this._today,i=Number(s.slice(0,4)),a=Object.keys(this._drafts).length,r=Object.keys(this._drafts).some(c=>nt(this._issues[c]??[])),l=s===this._today;return o`
      <div class="stack">
        <div class="card controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong>${de(s,t)}</strong></label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${Dt(i)}
                .value=${String(Nt(s))}
                aria-valuetext=${de(s,t)}
                @input=${c=>this._date=Et(i,Number(c.target.value))}
              />
              <button class="btn" ?disabled=${s===this._today} @click=${()=>this._date=this._today}>Today</button>
            </div>
          </div>
          <div class="row actions">
            ${a?o`<span class="badge warn">${a} Light Group${a===1?"":"s"} changed</span>`:o`<span class="muted small">Drag keyframes to move them. Arrow keys move a selected keyframe by 5 min.</span>`}
            <span class="spacer"></span>
            <button class="btn" ?disabled=${!a||this._saving} @click=${this._discard}>Discard</button>
            <button
              class="btn primary"
              ?disabled=${!a||r||this._saving}
              title=${r?"Fix the errors below to save":"Save every changed Light Group"}
              @click=${this._saveAll}
            >
              ${this._saving?"Saving\u2026":a>1?`Save all (${a})`:"Save"}
            </button>
          </div>
        </div>

        <div class="card house">
          ${e.length?o`
                <div class="grid">
                  <div class="name-col ruler-spacer"></div>
                  <div class="ruler" aria-hidden="true">
                    ${Array.from({length:25},(c,h)=>h).map(c=>o`<span class="tick ${c%3===0?"major":""}" style="left:${G(c*60)}">
                        ${c%3===0&&c<24?o`<span class="tick-label">${String(c).padStart(2,"0")}</span>`:d}
                      </span>`)}
                  </div>
                  ${e.map(c=>this._renderGroup(c,s,l))}
                </div>
              `:o`<div class="empty">No Light Groups yet. Create one from the Light Groups list.</div>`}
        </div>

        ${this._renderSelection(s)}
      </div>
    `}_renderGroup(e,t,s){const i=ge(e,t),a=this.status[e.id],r=this._evals[e.id],l=this._issues[e.id]??[],c=new Set(l.filter(y).flatMap(g=>g.keyframe_ids??[])),h=!!this._drafts[e.id],u=!!a&&(a.manual_hold.group||a.manual_hold.lights.length>0);return o`
      <div class="name-col">
        <button class="group-name" @click=${()=>v(this,"open-group",e.id)} title="Open “${e.name}”">
          <span class="ellipsis">${e.name}</span>${f(rt,16)}
        </button>
        <div class="row tight">
          ${h?o`<span class="badge warn">Unsaved</span>`:d}
          ${a?o`<span class="badge ${a.is_on?"on":""}">${a.is_on?"On":"Off"}</span>
                ${a.paused?o`<span class="badge">Paused</span>`:d}
                ${u?o`<span class="badge warn">Manual Hold</span>`:d}
                ${a.previewing?o`<span class="badge primary">Previewing</span>`:d}`:d}
        </div>
        <div class="muted small ellipsis">${i?i.name:"No Timeline for this day"}</div>
      </div>
      <div class="row-track">
        <div class="lane" role="group" aria-label="${e.name} keyframes">
          ${Array.from({length:9},(g,b)=>b*3).map(g=>o`<span class="grid-line" style="left:${G(g*60)}"></span>`)}
          ${r?.keyframes.map(g=>{const b=H(g.span.earliest),_=H(g.span.latest);if(b===null||_===null||b===_)return d;const z=`span ${c.has(g.keyframe_id)?"error":""}`;return b<=_?o`<span class=${z} style="left:${G(b)};width:${G(_-b)}"></span>`:o`<span class=${z} style="left:${G(b)};width:${G($-b)}"></span>
                  <span class=${z} style="left:0;width:${G(_)}"></span>`})}
          ${i?.keyframes.map(g=>this._renderMarker(e,g,c))}
          ${s?o`<span class="now" style="left:${G(this._nowMinute)}"></span>`:d}
        </div>
        <div class="strips">
          ${e.lights.map(g=>this._renderStrip(e.id,g))}
          ${s?o`<span class="now" style="left:${G(this._nowMinute)}"></span>`:d}
        </div>
        ${this._evalFailed[e.id]?o`<div class="muted small">Can’t show this day: fix the issues in this Light Group.</div>`:d}
        ${l.filter(y).map(g=>o`<div class="issue error">${f(V,16)}<span>${g.message}</span></div>`)}
      </div>
    `}_renderMarker(e,t,s){const i=this._minuteOf(e.id,t);if(i===null)return d;const a=this._selected?.groupId===e.id&&this._selected.keyframeId===t.id,r=ke(e,t.scene_id),l=q(i),c=a&&this._dragMinute!==null,h=["marker",t.kind,a?"selected":"",s.has(t.id)?"error":"",c?"dragging":""].join(" "),u=t.kind==="solar"?$e(t):"";return o`<div
      class=${h}
      style="left:${G(i)}"
      tabindex="0"
      role="slider"
      aria-label="${e.name}: ${r}"
      aria-valuemin="0"
      aria-valuemax=${$-1}
      aria-valuenow=${i}
      aria-valuetext="${l}, ${r}${u?`, ${u}`:""}"
      title="${r} — ${t.kind==="solar"?`${u} \u2192 ${l}`:l}"
      @pointerdown=${g=>this._onMarkerDown(g,e.id,t)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${g=>this._onMarkerKey(g,e.id,t)}
      @focus=${()=>!a&&(this._selected={groupId:e.id,keyframeId:t.id})}
    >
      <span class="stem"></span>
      <span class="head">
        ${t.kind==="solar"?o`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`:o`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mtime">${l}</span>
    </div>`}_renderStrip(e,t){const s=this.lights.find(r=>r.entity_id===t)?.name??t,i=this._evals[e]?.samples??[];let a="transparent";if(i.length){const r=i.length>1?i[1].minute-i[0].minute:$;a=`linear-gradient(90deg, ${i.map(l=>{const c=l.lights[t];return`${c?F(c.display_rgb):"transparent"} ${((l.minute+r/2)/$*100).toFixed(3)}%`}).join(", ")})`}return o`<div class="strip" style="background:${a}" title=${s}></div>`}_renderSelection(e){const t=this._selected,s=t?this._drafts[t.groupId]??this.config.groups[t.groupId]:void 0,i=s?ge(s,e):void 0,a=i?.keyframes.find(g=>g.id===t?.keyframeId);if(!t||!s||!a)return d;const r=this._minuteOf(s.id,a),l=this.config.groups[s.id],c=l?ge(l,e)?.keyframes.find(g=>g.id===a.id):void 0,h=!!c&&JSON.stringify(c)!==JSON.stringify(a),u=a.transition;return o`<div class="card selection">
      <div class="row">
        <span class="kind ${a.kind}">${a.kind==="clock"?"Clock Keyframe":"Solar Keyframe"}</span>
        <strong>${ke(s,a.scene_id)}</strong>
        <span class="muted">in ${s.name} · ${i.name}</span>
        <span class="spacer"></span>
        <button class="btn" @click=${()=>v(this,"open-group",s.id)}>Open Light Group</button>
      </div>
      <div class="row muted small">
        <span>${r===null?"--:--":q(r)} on ${de(e)}</span>
        ${a.kind==="solar"?o`<span>· ${$e(a)}</span>
              <span>· Compression ${a.sun?.compression??100} %</span>`:d}
        <span>· ${u.kind==="fade"?`Fade ${u.fade_minutes} min`:"Blend"}</span>
        ${a.auto_on?o`<span>· Auto On</span>`:d}
        ${h&&c?o`<span class="badge warn"
              >Moved from ${c.kind==="clock"?c.clock_time:`offset${It(c.sun?.offset_minutes??0)||" 0 min"}`}</span
            >`:d}
      </div>
      ${a.kind==="solar"?this._renderSolarNote(s.id,a,r):d}
    </div>`}_renderSolarNote(e,t,s){const i=this._evals[e]?.keyframes.find(l=>l.keyframe_id===t.id),a=t.sun?.clamp,r=s!==null&&!!a&&[a.earliest,a.latest].some(l=>l!==null&&H(l)===s);return o`<div class="muted small">
      Dragging a Solar Keyframe changes its offset from the Sun Event, so it keeps following the sun on other days.
      ${r?o`<strong>It is held by its Clamp Window (${Bi(a.earliest,a.latest)}) on this date</strong>;
            widen the Clamp Window in the Light Group to move it further.`:d}
      ${i?.pinned?o`<strong>It is pinned next to a neighbouring keyframe on this date.</strong>`:d}
    </div>`}};bs.styles=[D,I`
      :host {
        display: block;
      }
      .controls {
        display: flex;
        flex-direction: column;
        gap: 10px;
      }
      .label {
        display: block;
        font-size: 12px;
        color: var(--kl-text-2);
        margin-bottom: 4px;
      }
      .nowrap {
        flex-wrap: nowrap;
      }
      input[type="range"] {
        flex: 1 1 auto;
        min-width: 0;
        accent-color: var(--kl-primary);
      }
      .actions {
        justify-content: flex-end;
      }
      .tight {
        gap: 4px;
      }
      .ellipsis {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        min-width: 0;
      }
      .house {
        padding: 12px 16px 16px;
      }
      .grid {
        display: grid;
        grid-template-columns: minmax(120px, 180px) minmax(0, 1fr);
        column-gap: 12px;
        row-gap: 14px;
        align-items: start;
      }
      .name-col {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
        padding-top: 4px;
      }
      .group-name {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        max-width: 100%;
        padding: 0;
        border: none;
        background: none;
        font-weight: 500;
        font-size: 15px;
        cursor: pointer;
        text-align: left;
        color: var(--kl-text);
      }
      .group-name:hover,
      .group-name:focus-visible {
        color: var(--kl-primary);
      }
      .ruler {
        position: relative;
        height: 18px;
        border-bottom: 1px solid var(--kl-divider);
      }
      .tick {
        position: absolute;
        bottom: 0;
        width: 1px;
        height: 4px;
        background: var(--kl-divider);
      }
      .tick.major {
        height: 8px;
      }
      .tick-label {
        position: absolute;
        bottom: 8px;
        left: 2px;
        font-size: 11px;
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
      }
      .row-track {
        display: flex;
        flex-direction: column;
        gap: 4px;
        min-width: 0;
      }
      .lane {
        position: relative;
        height: 46px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 45%, transparent);
        touch-action: pan-y;
      }
      .grid-line {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 1px;
        background: var(--kl-divider);
        opacity: 0.6;
      }
      .span {
        position: absolute;
        top: 12px;
        height: 12px;
        border-radius: 6px;
        background: color-mix(in srgb, var(--kl-primary) 22%, transparent);
      }
      .span.error {
        background: color-mix(in srgb, var(--kl-error) 35%, transparent);
      }
      .marker {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 28px;
        margin-left: -14px;
        display: flex;
        flex-direction: column;
        align-items: center;
        color: var(--kl-primary);
        cursor: ew-resize;
        touch-action: none;
        outline: none;
        z-index: 1;
      }
      .marker.solar {
        color: var(--kl-warning);
      }
      .marker.error {
        color: var(--kl-error);
      }
      .marker.dragging {
        cursor: grabbing;
        z-index: 3;
      }
      .stem {
        position: absolute;
        top: 0;
        bottom: 0;
        left: 50%;
        width: 2px;
        margin-left: -1px;
        background: currentColor;
        opacity: 0.55;
      }
      .head {
        position: relative;
        margin-top: 6px;
        width: 22px;
        height: 22px;
        border-radius: 50%;
        background: var(--kl-card);
        border: 2px solid currentColor;
        display: flex;
        align-items: center;
        justify-content: center;
      }
      .head svg {
        width: 15px;
        height: 15px;
      }
      .marker.selected .head,
      .marker:focus-visible .head {
        background: currentColor;
      }
      .marker.selected .head svg,
      .marker:focus-visible .head svg {
        color: var(--kl-card);
      }
      .mtime {
        position: relative;
        margin-top: 1px;
        font-size: 10px;
        line-height: 1;
        padding: 1px 3px;
        border-radius: 4px;
        background: var(--kl-card);
        color: var(--kl-text-2);
        font-variant-numeric: tabular-nums;
        white-space: nowrap;
      }
      .marker.selected .mtime,
      .marker.dragging .mtime {
        color: var(--kl-text);
        font-weight: 500;
      }
      .strips {
        position: relative;
        display: flex;
        flex-direction: column;
        gap: 2px;
      }
      .strip {
        height: 7px;
        border-radius: 3px;
        background: var(--kl-surface);
      }
      .now {
        position: absolute;
        top: 0;
        bottom: 0;
        width: 2px;
        margin-left: -1px;
        background: var(--kl-error);
        pointer-events: none;
        z-index: 2;
      }
      .selection {
        display: flex;
        flex-direction: column;
        gap: 6px;
      }
      .kind {
        font-size: 12px;
        font-weight: 500;
        color: var(--kl-primary);
      }
      .kind.solar {
        color: var(--kl-warning);
      }
      :host([narrow]) .grid {
        grid-template-columns: minmax(0, 1fr);
        row-gap: 6px;
      }
      :host([narrow]) .name-col.ruler-spacer {
        display: none;
      }
      :host([narrow]) .name-col {
        flex-direction: row;
        flex-wrap: wrap;
        align-items: center;
        gap: 6px;
        padding-top: 10px;
      }
      :host([narrow]) .mtime {
        display: none;
      }
      :host([narrow]) .marker.selected .mtime,
      :host([narrow]) .marker.dragging .mtime {
        display: block;
      }
    `];let S=bs;C([p({attribute:!1})],S.prototype,"hass"),C([p({attribute:!1})],S.prototype,"config"),C([p({attribute:!1})],S.prototype,"lights"),C([p({attribute:!1})],S.prototype,"status"),C([p({attribute:!1})],S.prototype,"location"),C([p({type:Boolean,reflect:!0})],S.prototype,"narrow"),C([m()],S.prototype,"_date"),C([m()],S.prototype,"_today"),C([m()],S.prototype,"_nowMinute"),C([m()],S.prototype,"_drafts"),C([m()],S.prototype,"_evals"),C([m()],S.prototype,"_evalFailed"),C([m()],S.prototype,"_issues"),C([m()],S.prototype,"_selected"),C([m()],S.prototype,"_dragMinute"),C([m()],S.prototype,"_saving"),C([m()],S.prototype,"_optimistic"),N("kl-house-view",S);var Fi=Object.defineProperty,M=(n,e,t,s)=>{for(var i=void 0,a=n.length-1,r;a>=0;a--)(r=n[a])&&(i=r(e,t,i)||i);return i&&Fi(e,t,i),i};const ys=class extends A{constructor(){super(),this.narrow=!1,this._lights=[],this._status={},this._view={name:"groups"},this._original="",this._isNew=!1,this._issues=[],this._validating=!1,this._saving=!1,this._toasts=[],this._validateSeq=0,this._toastSeq=0,this._validateSoon=be(()=>{this._validate()},400),this._back=()=>this._view.name==="house"?this._leaveHouse(()=>this._toList()):this._guard(()=>this._toList()),this._openHouse=()=>{this._view={name:"house"}},this._discard=async()=>{!this._draft||!await this._ask({heading:"Discard changes?",message:this._isNew?"This new Light Group will not be created.":"The Light Group goes back to its saved state.",confirmLabel:"Discard",danger:!0})||(this._isNew?this._toList():(this._draft=JSON.parse(this._original),this._validateSoon()))},this._save=async()=>{if(!this.hass||!this._draft||this._saving)return;this._saving=!0;const e=De(this._draft);try{const t=await At(this.hass,e);if(this._issues=t.issues??[],t.saved)this._original=JSON.stringify(e),this._isNew=!1,this._showToast({message:`Saved \u201C${e.name}\u201D`,kind:"info"}),await this._load();else{const s=this._issues.filter(y).length;this._showToast({message:`Not saved: ${s} error${s===1?"":"s"} to fix`,kind:"error"})}}catch(t){this._showToast({message:`Save failed: ${j(t)}`,kind:"error"})}finally{this._saving=!1}},this._toggleMenu=()=>{this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))},this.addEventListener("kl-confirm",e=>this._onConfirmRequest(e)),this.addEventListener("kl-toast",e=>this._showToast(e.detail)),this.addEventListener("kl-release-hold",e=>{this._releaseHold(e)})}connectedCallback(){super.connectedCallback(),this._loadedFor&&this.hass&&!this._unsubStatus&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe(),this._validateSoon.cancel()}willUpdate(e){e.has("hass")&&this.hass&&this.hass.connection!==this._loadedFor&&(this._loadedFor=this.hass.connection,this._unsubscribe(),this._subscribe(),this._load())}get _dirty(){return!!this._draft&&(this._isNew||JSON.stringify(this._draft)!==this._original)}get _houseDirty(){return this._view.name==="house"&&!!this.renderRoot?.querySelector("kl-house-view")?.dirty}async _leaveHouse(e){this._houseDirty&&!await this._ask({heading:"Discard unsaved changes?",message:"Keyframes you moved in the house overview have not been saved.",confirmLabel:"Discard",cancelLabel:"Keep editing",danger:!0})||e()}async _load(){if(this.hass)try{const[e,t]=await Promise.all([qs(this.hass),Zs(this.hass)]);this._config=e.config,this._location=e.location,this._lights=t.lights,this._loadError=void 0}catch(e){const t=Xe(e);this._loadError=t==="unauthorized"?"Only administrators can edit Keyframe Lights.":t==="not_loaded"?"The Keyframe Lights integration isn\u2019t loaded. Check Settings \u2192 Devices & services.":j(e)}}_subscribe(){!this.hass||!this.isConnected||(this._unsubStatus=Ws(this.hass,e=>{this._status=e.status??{}}),this._unsubStatus.catch(()=>{this._unsubStatus=void 0}))}_unsubscribe(){const e=this._unsubStatus;this._unsubStatus=void 0,e?.then(t=>t()).catch(()=>{})}async _validate(){if(!this.hass||!this._draft)return;const e=++this._validateSeq;this._validating=!0;try{const t=await Ct(this.hass,this._draft);e===this._validateSeq&&(this._issues=t.issues??[])}catch(t){e===this._validateSeq&&(this._issues=[],this._showToast({message:`Validation failed: ${j(t)}`,kind:"error"}))}finally{e===this._validateSeq&&(this._validating=!1)}}async _releaseHold(e){e.stopPropagation();const{groupId:t,entityId:s}=e.detail;if(!this.hass)return;const i=this._config?.groups[t]?.name??"the Light Group",a=s?this._lights.find(r=>r.entity_id===s)?.name??s:void 0;try{await Ys(this.hass,t,s),this._showToast({message:a?`Released ${a}: back on the Timeline`:`Released ${i}: back on the Timeline`,kind:"info"})}catch(r){const l=Xe(r);this._showToast({message:l==="not_found"?"Nothing to release: the Manual Hold has already ended.":l==="unknown_command"?"Release needs a newer Keyframe Lights. Adjust the Group Light to end the Manual Hold.":`Release failed: ${j(r)}`,kind:l==="not_found"?"info":"error"})}}async _guard(e){this._dirty&&!await this._ask({heading:"Discard unsaved changes?",message:`Your changes to \u201C${this._draft?.name}\u201D have not been saved.`,confirmLabel:"Discard",cancelLabel:"Keep editing",danger:!0})||e()}_openGroup(e,t=!1){this._draft=De(e),this._original=JSON.stringify(e),this._isNew=t,this._issues=[],this._view={name:"group"},this._validateSoon()}_toList(){this._validateSoon.cancel(),this._validateSeq++,this._draft=void 0,this._isNew=!1,this._issues=[],this._view={name:"groups"}}async _deleteGroup(e){const t=this._config?.groups[e]??(this._draft?.id===e?this._draft:void 0);if(!t||!this.hass||!await this._ask({heading:`Delete \u201C${t.name}\u201D?`,message:"Its Scenes and Timelines are removed and its lights are no longer driven. This cannot be undone.",confirmLabel:"Delete",danger:!0}))return;const s=!!this._config?.groups[e];try{s&&await Bs(this.hass,e),this._draft?.id===e&&this._toList(),this._showToast({message:`Deleted \u201C${t.name}\u201D`,kind:"info"}),await this._load()}catch(i){this._showToast({message:`Delete failed: ${j(i)}`,kind:"error"})}}_ask(e){return new Promise(t=>this._onConfirmRequest(new CustomEvent("kl-confirm",{detail:{...e,resolve:t}})))}_onConfirmRequest(e){e.stopPropagation(),this._confirm?.resolve(!1),this._confirmReturnFocus=this._deepActiveElement(),this._confirm=e.detail,this.updateComplete.then(()=>{this.renderRoot.querySelector(".dialog [data-autofocus]")?.focus()})}_closeConfirm(e){const t=this._confirm;this._confirm=void 0,t?.resolve(e);const s=this._confirmReturnFocus;this._confirmReturnFocus=void 0,s?.isConnected&&s.focus()}_deepActiveElement(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}_onDialogKey(e){if(e.key==="Escape")e.preventDefault(),this._closeConfirm(!1);else if(e.key==="Tab"){const t=[...this.renderRoot.querySelectorAll(".dialog button")];if(!t.length)return;const s=t.indexOf(this.renderRoot.querySelector(".dialog button:focus")),i=e.shiftKey?s<=0?t.length-1:s-1:(s+1)%t.length;e.preventDefault(),t[i].focus()}}_showToast(e){const t={...e,id:++this._toastSeq};this._toasts=[...this._toasts,t].slice(-3),window.setTimeout(()=>{this._toasts=this._toasts.filter(s=>s.id!==t.id)},e.kind==="error"?6e3:3e3)}render(){const e=this._view.name==="group"&&this._draft,t=this._view.name==="house",s=this._issues.filter(y).length,i=!this._dirty||this._saving||nt(this._issues);return o`
      <div class="layout">
        <header class="toolbar">
          ${this.narrow?o`<button class="icon-btn" @click=${this._toggleMenu} aria-label="Open sidebar" title="Sidebar">
                ${f(ri)}
              </button>`:d}
          ${e||t?o`<button class="icon-btn" @click=${this._back} aria-label="Back to Light Groups" title="Back">
                ${f(oi)}
              </button>`:d}
          <h1 class="title">
            ${e?this._draft.name||"Unnamed Light Group":t?"Whole house":this.panel?.title||"Keyframe Lights"}
            ${e&&this._dirty?o`<span class="dirty" title="Unsaved changes">● <span>Unsaved</span></span>`:d}
          </h1>
          ${e?o`
                <button class="btn tb" @click=${this._discard} ?disabled=${!this._dirty||this._saving}>Discard</button>
                <button
                  class="btn tb primary"
                  @click=${this._save}
                  ?disabled=${i}
                  title=${s?`Fix ${s} error${s===1?"":"s"} to save`:this._dirty?"Save":"No changes"}
                >
                  ${this._saving?"Saving\u2026":"Save"}
                </button>
              `:d}
          ${!e&&!t&&this._config&&Object.keys(this._config.groups).length?o`<button class="btn tb" @click=${this._openHouse} title="All Light Groups on one timeline">
                ${f(pi,18)}<span class="tb-label">Whole house</span>
              </button>`:d}
        </header>
        <main class="content">${this._renderContent()}</main>
      </div>
      ${this._confirm?this._renderConfirm(this._confirm):d}
      <div class="toasts" role="status" aria-live="polite">
        ${this._toasts.map(a=>o`<div class="toast ${a.kind}">${a.message}</div>`)}
      </div>
    `}_renderContent(){return this._loadError?o`<div class="wrap"><div class="card stack">
        <h2>Could not load Keyframe Lights</h2>
        <p class="muted">${this._loadError}</p>
        <div><button class="btn" @click=${()=>this._load()}>Retry</button></div>
      </div></div>`:!this._config||!this._location?o`<div class="wrap"><div class="empty">Loading…</div></div>`:this._view.name==="group"&&this._draft?o`<kl-group-editor
        class="wrap"
        .hass=${this.hass}
        .group=${this._draft}
        .savedConfig=${this._config}
        .lights=${this._lights}
        .location=${this._location}
        .issues=${this._issues}
        .validating=${this._validating}
        .status=${this._status[this._draft.id]}
        .narrow=${this.narrow}
        .isNew=${this._isNew}
        @group-changed=${e=>{this._draft=e.detail,this._validateSoon()}}
        @delete-group=${()=>this._deleteGroup(this._draft.id)}
      ></kl-group-editor>`:this._view.name==="house"?o`<kl-house-view
        class="wrap"
        .hass=${this.hass}
        .config=${this._config}
        .lights=${this._lights}
        .status=${this._status}
        .location=${this._location}
        .narrow=${this.narrow}
        @open-group=${e=>this._leaveHouse(()=>{const t=this._config?.groups[e.detail];t&&this._openGroup(t)})}
        @config-saved=${()=>this._load()}
      ></kl-house-view>`:o`<kl-groups-view
      class="wrap"
      .config=${this._config}
      .lights=${this._lights}
      .status=${this._status}
      .timeZone=${this._location?.time_zone}
      @open-group=${e=>{const t=this._config?.groups[e.detail];t&&this._openGroup(t)}}
      @create-group=${()=>this._openGroup(ai(this._uniqueName()),!0)}
      @delete-group=${e=>this._deleteGroup(e.detail)}
    ></kl-groups-view>`}_uniqueName(){const e=new Set(Object.values(this._config?.groups??{}).map(s=>s.name));let t="New Light Group";for(let s=2;e.has(t);s++)t=`New Light Group ${s}`;return t}_renderConfirm(e){return o`
      <div class="scrim" @click=${()=>this._closeConfirm(!1)}></div>
      <div
        class="dialog card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-h"
        aria-describedby="dlg-m"
        @keydown=${this._onDialogKey}
      >
        <h2 id="dlg-h">${e.heading}</h2>
        <p id="dlg-m" class="muted">${e.message}</p>
        <div class="row actions">
          <button class="btn" data-autofocus @click=${()=>this._closeConfirm(!1)}>${e.cancelLabel??"Cancel"}</button>
          <button class="btn primary ${e.danger?"danger":""}" @click=${()=>this._closeConfirm(!0)}>
            ${e.confirmLabel??"OK"}
          </button>
        </div>
      </div>
    `}};ys.styles=[D,I`
      :host {
        display: block;
        height: 100%;
        background: var(--kl-bg);
        -webkit-font-smoothing: antialiased;
      }
      .layout {
        display: flex;
        flex-direction: column;
        height: 100%;
      }
      .toolbar {
        position: sticky;
        top: 0;
        z-index: 4;
        display: flex;
        align-items: center;
        gap: 4px;
        height: var(--header-height, 56px);
        padding: 0 12px;
        padding-left: max(12px, env(safe-area-inset-left));
        padding-right: max(12px, env(safe-area-inset-right));
        background: var(--app-header-background-color, var(--kl-primary));
        color: var(--app-header-text-color, var(--kl-on-primary));
        border-bottom: var(--app-header-border-bottom, none);
        flex: none;
      }
      .title {
        flex: 1 1 auto;
        margin: 0 0 0 8px;
        font-size: 20px;
        font-weight: 400;
        white-space: nowrap;
        overflow: hidden;
        text-overflow: ellipsis;
        min-width: 0;
      }
      .dirty {
        font-size: 12px;
        opacity: 0.85;
        margin-left: 8px;
        vertical-align: middle;
      }
      .btn.tb {
        color: inherit;
        border-color: color-mix(in srgb, currentColor 35%, transparent);
        margin-left: 4px;
      }
      .btn.tb.primary {
        background: var(--app-header-text-color, var(--kl-on-primary));
        color: var(--app-header-background-color, var(--kl-primary));
        border-color: transparent;
      }
      :host([narrow]) .dirty span {
        display: none;
      }
      :host([narrow]) .btn.tb {
        padding: 0 10px;
      }
      :host([narrow]) .tb-label {
        display: none;
      }
      .content {
        flex: 1 1 auto;
        overflow-x: hidden;
        overflow-y: auto;
        min-width: 0;
      }
      .wrap {
        display: block;
        max-width: 1280px;
        margin: 0 auto;
        padding: var(--kl-gutter);
        padding-bottom: calc(var(--kl-gutter) + env(safe-area-inset-bottom));
      }
      .scrim {
        position: fixed;
        inset: 0;
        background: rgba(0, 0, 0, 0.45);
        z-index: 10;
      }
      .dialog {
        position: fixed;
        z-index: 11;
        left: 50%;
        top: 50%;
        transform: translate(-50%, -50%);
        width: min(420px, calc(100vw - 32px));
        display: flex;
        flex-direction: column;
        gap: 8px;
        padding: 24px;
        border-radius: var(--ha-dialog-border-radius, 24px);
        box-shadow: 0 10px 40px rgba(0, 0, 0, 0.35);
      }
      .dialog p {
        margin: 0 0 8px;
      }
      .actions {
        justify-content: flex-end;
      }
      .toasts {
        position: fixed;
        z-index: 12;
        left: 50%;
        bottom: calc(16px + env(safe-area-inset-bottom));
        transform: translateX(-50%);
        display: flex;
        flex-direction: column;
        gap: 8px;
        width: min(480px, calc(100vw - 32px));
        pointer-events: none;
      }
      .toast {
        background: #323232;
        color: #fff;
        padding: 12px 16px;
        border-radius: 8px;
        box-shadow: 0 4px 16px rgba(0, 0, 0, 0.3);
      }
      .toast.error {
        border-left: 4px solid var(--kl-error);
      }
    `];let x=ys;M([p({attribute:!1})],x.prototype,"hass"),M([p({type:Boolean,reflect:!0})],x.prototype,"narrow"),M([p({attribute:!1})],x.prototype,"route"),M([p({attribute:!1})],x.prototype,"panel"),M([m()],x.prototype,"_config"),M([m()],x.prototype,"_location"),M([m()],x.prototype,"_lights"),M([m()],x.prototype,"_status"),M([m()],x.prototype,"_loadError"),M([m()],x.prototype,"_view"),M([m()],x.prototype,"_draft"),M([m()],x.prototype,"_original"),M([m()],x.prototype,"_isNew"),M([m()],x.prototype,"_issues"),M([m()],x.prototype,"_validating"),M([m()],x.prototype,"_saving"),M([m()],x.prototype,"_confirm"),M([m()],x.prototype,"_toasts"),N("keyframe-lights-panel",x);export{x as KeyframeLightsPanel};
