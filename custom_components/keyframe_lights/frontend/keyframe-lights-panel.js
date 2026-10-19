const vt=globalThis,Et=vt.ShadowRoot&&(vt.ShadyCSS===void 0||vt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Lt=Symbol(),Yt=new WeakMap;let Qt=class{constructor(i,t,e){if(this._$cssResult$=!0,e!==Lt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=t}get styleSheet(){let i=this.o;const t=this.t;if(Et&&i===void 0){const e=t!==void 0&&t.length===1;e&&(i=Yt.get(t)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),e&&Yt.set(t,i))}return i}toString(){return this.cssText}};const Ve=i=>new Qt(typeof i=="string"?i:i+"",void 0,Lt),L=(i,...t)=>{const e=i.length===1?i[0]:t.reduce((s,a,n)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+i[n+1],i[0]);return new Qt(e,i,Lt)},qe=(i,t)=>{if(Et)i.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const e of t){const s=document.createElement("style"),a=vt.litNonce;a!==void 0&&s.setAttribute("nonce",a),s.textContent=e.cssText,i.appendChild(s)}},te=Et?i=>i:i=>i instanceof CSSStyleSheet?(t=>{let e="";for(const s of t.cssRules)e+=s.cssText;return Ve(e)})(i):i,{is:Ge,defineProperty:Be,getOwnPropertyDescriptor:Ze,getOwnPropertyNames:Fe,getOwnPropertySymbols:We,getPrototypeOf:Xe}=Object,yt=globalThis,ee=yt.trustedTypes,Je=ee?ee.emptyScript:"",Ye=yt.reactiveElementPolyfillSupport,ot=(i,t)=>i,$t={toAttribute(i,t){switch(t){case Boolean:i=i?Je:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,t){let e=i;switch(t){case Boolean:e=i!==null;break;case Number:e=i===null?null:Number(i);break;case Object:case Array:try{e=JSON.parse(i)}catch{e=null}}return e}},It=(i,t)=>!Ge(i,t),se={attribute:!0,type:String,converter:$t,reflect:!1,useDefault:!1,hasChanged:It};Symbol.metadata??=Symbol("metadata"),yt.litPropertyMetadata??=new WeakMap;let Y=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,t=se){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(i,t),!t.noAccessor){const e=Symbol(),s=this.getPropertyDescriptor(i,e,t);s!==void 0&&Be(this.prototype,i,s)}}static getPropertyDescriptor(i,t,e){const{get:s,set:a}=Ze(this.prototype,i)??{get(){return this[t]},set(n){this[t]=n}};return{get:s,set(n){const r=s?.call(this);a?.call(this,n),this.requestUpdate(i,r,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??se}static _$Ei(){if(this.hasOwnProperty(ot("elementProperties")))return;const i=Xe(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(ot("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ot("properties"))){const t=this.properties,e=[...Fe(t),...We(t)];for(const s of e)this.createProperty(s,t[s])}const i=this[Symbol.metadata];if(i!==null){const t=litPropertyMetadata.get(i);if(t!==void 0)for(const[e,s]of t)this.elementProperties.set(e,s)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const s=this._$Eu(t,e);s!==void 0&&this._$Eh.set(s,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){const t=[];if(Array.isArray(i)){const e=new Set(i.flat(1/0).reverse());for(const s of e)t.unshift(te(s))}else i!==void 0&&t.push(te(i));return t}static _$Eu(i,t){const e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){const i=new Map,t=this.constructor.elementProperties;for(const e of t.keys())this.hasOwnProperty(e)&&(i.set(e,this[e]),delete this[e]);i.size>0&&(this._$Ep=i)}createRenderRoot(){const i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return qe(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,t,e){this._$AK(i,e)}_$ET(i,t){const e=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,e);if(s!==void 0&&e.reflect===!0){const a=(e.converter?.toAttribute!==void 0?e.converter:$t).toAttribute(t,e.type);this._$Em=i,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(i,t){const e=this.constructor,s=e._$Eh.get(i);if(s!==void 0&&this._$Em!==s){const a=e.getPropertyOptions(s),n=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:$t;this._$Em=s;const r=n.fromAttribute(t,a.type);this[s]=r??this._$Ej?.get(s)??r,this._$Em=null}}requestUpdate(i,t,e,s=!1,a){if(i!==void 0){const n=this.constructor;if(s===!1&&(a=this[i]),e??=n.getPropertyOptions(i),!((e.hasChanged??It)(a,t)||e.useDefault&&e.reflect&&a===this._$Ej?.get(i)&&!this.hasAttribute(n._$Eu(i,e))))return;this.C(i,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,t,{useDefault:e,reflect:s,wrapped:a},n){e&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,n??t??this[i]),a!==!0||n!==void 0)||(this._$AL.has(i)||(this.hasUpdated||e||(t=void 0),this._$AL.set(i,t)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[s,a]of e){const{wrapped:n}=a,r=this[s];n!==!0||this._$AL.has(s)||r===void 0||this.C(s,void 0,a,r)}}let i=!1;const t=this._$AL;try{i=this.shouldUpdate(t),i?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw i=!1,this._$EM(),e}i&&this._$AE(t)}willUpdate(i){}_$AE(i){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(i){}firstUpdated(i){}};Y.elementStyles=[],Y.shadowRootOptions={mode:"open"},Y[ot("elementProperties")]=new Map,Y[ot("finalized")]=new Map,Ye?.({ReactiveElement:Y}),(yt.reactiveElementVersions??=[]).push("2.1.2");const Ot=globalThis,ie=i=>i,kt=Ot.trustedTypes,ae=kt?kt.createPolicy("lit-html",{createHTML:i=>i}):void 0,ne="$lit$",j=`lit$${Math.random().toFixed(9).slice(2)}$`,re="?"+j,Qe=`<${re}>`,q=document,lt=()=>q.createComment(""),dt=i=>i===null||typeof i!="object"&&typeof i!="function",Pt=Array.isArray,ts=i=>Pt(i)||typeof i?.[Symbol.iterator]=="function",Ht=`[ 	
\f\r]`,ct=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,oe=/-->/g,le=/>/g,G=RegExp(`>|${Ht}(?:([^\\s"'>=/]+)(${Ht}*=${Ht}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),de=/'/g,ce=/"/g,he=/^(?:script|style|textarea|title)$/i,es=i=>(t,...e)=>({_$litType$:i,strings:t,values:e}),l=es(1),Q=Symbol.for("lit-noChange"),d=Symbol.for("lit-nothing"),pe=new WeakMap,B=q.createTreeWalker(q,129);function ue(i,t){if(!Pt(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return ae!==void 0?ae.createHTML(t):t}const ss=(i,t)=>{const e=i.length-1,s=[];let a,n=t===2?"<svg>":t===3?"<math>":"",r=ct;for(let o=0;o<e;o++){const c=i[o];let h,u,_=-1,w=0;for(;w<c.length&&(r.lastIndex=w,u=r.exec(c),u!==null);)w=r.lastIndex,r===ct?u[1]==="!--"?r=oe:u[1]!==void 0?r=le:u[2]!==void 0?(he.test(u[2])&&(a=RegExp("</"+u[2],"g")),r=G):u[3]!==void 0&&(r=G):r===G?u[0]===">"?(r=a??ct,_=-1):u[1]===void 0?_=-2:(_=r.lastIndex-u[2].length,h=u[1],r=u[3]===void 0?G:u[3]==='"'?ce:de):r===ce||r===de?r=G:r===oe||r===le?r=ct:(r=G,a=void 0);const v=r===G&&i[o+1].startsWith("/>")?" ":"";n+=r===ct?c+Qe:_>=0?(s.push(h),c.slice(0,_)+ne+c.slice(_)+j+v):c+j+(_===-2?o:v)}return[ue(i,n+(i[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),s]};class _t{constructor({strings:t,_$litType$:e},s){let a;this.parts=[];let n=0,r=0;const o=t.length-1,c=this.parts,[h,u]=ss(t,e);if(this.el=_t.createElement(h,s),B.currentNode=this.el.content,e===2||e===3){const _=this.el.content.firstChild;_.replaceWith(..._.childNodes)}for(;(a=B.nextNode())!==null&&c.length<o;){if(a.nodeType===1){if(a.hasAttributes())for(const _ of a.getAttributeNames())if(_.endsWith(ne)){const w=u[r++],v=a.getAttribute(_).split(j),bt=/([.?@])?(.*)/.exec(w);c.push({type:1,index:n,name:bt[2],strings:v,ctor:bt[1]==="."?as:bt[1]==="?"?ns:bt[1]==="@"?rs:xt}),a.removeAttribute(_)}else _.startsWith(j)&&(c.push({type:6,index:n}),a.removeAttribute(_));if(he.test(a.tagName)){const _=a.textContent.split(j),w=_.length-1;if(w>0){a.textContent=kt?kt.emptyScript:"";for(let v=0;v<w;v++)a.append(_[v],lt()),B.nextNode(),c.push({type:2,index:++n});a.append(_[w],lt())}}}else if(a.nodeType===8)if(a.data===re)c.push({type:2,index:n});else{let _=-1;for(;(_=a.data.indexOf(j,_+1))!==-1;)c.push({type:7,index:n}),_+=j.length-1}n++}}static createElement(t,e){const s=q.createElement("template");return s.innerHTML=t,s}}function tt(i,t,e=i,s){if(t===Q)return t;let a=s!==void 0?e._$Co?.[s]:e._$Cl;const n=dt(t)?void 0:t._$litDirective$;return a?.constructor!==n&&(a?._$AO?.(!1),n===void 0?a=void 0:(a=new n(i),a._$AT(i,e,s)),s!==void 0?(e._$Co??=[])[s]=a:e._$Cl=a),a!==void 0&&(t=tt(i,a._$AS(i,t.values),a,s)),t}class is{constructor(t,e){this._$AV=[],this._$AN=void 0,this._$AD=t,this._$AM=e}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(t){const{el:{content:e},parts:s}=this._$AD,a=(t?.creationScope??q).importNode(e,!0);B.currentNode=a;let n=B.nextNode(),r=0,o=0,c=s[0];for(;c!==void 0;){if(r===c.index){let h;c.type===2?h=new ft(n,n.nextSibling,this,t):c.type===1?h=new c.ctor(n,c.name,c.strings,this,t):c.type===6&&(h=new os(n,this,t)),this._$AV.push(h),c=s[++o]}r!==c?.index&&(n=B.nextNode(),r++)}return B.currentNode=q,a}p(t){let e=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(t,s,e),e+=s.strings.length-2):s._$AI(t[e])),e++}}class ft{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,s,a){this.type=2,this._$AH=d,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=s,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=tt(this,t,e),dt(t)?t===d||t==null||t===""?(this._$AH!==d&&this._$AR(),this._$AH=d):t!==this._$AH&&t!==Q&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):ts(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==d&&dt(this._$AH)?this._$AA.nextSibling.data=t:this.T(q.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:s}=t,a=typeof s=="number"?this._$AC(t):(s.el===void 0&&(s.el=_t.createElement(ue(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===a)this._$AH.p(e);else{const n=new is(a,this),r=n.u(this.options);n.p(e),this.T(r),this._$AH=n}}_$AC(t){let e=pe.get(t.strings);return e===void 0&&pe.set(t.strings,e=new _t(t)),e}k(t){Pt(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let s,a=0;for(const n of t)a===e.length?e.push(s=new ft(this.O(lt()),this.O(lt()),this,this.options)):s=e[a],s._$AI(n),a++;a<e.length&&(this._$AR(s&&s._$AB.nextSibling,a),e.length=a)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const s=ie(t).nextSibling;ie(t).remove(),t=s}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}class xt{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(t,e,s,a,n){this.type=1,this._$AH=d,this._$AN=void 0,this.element=t,this.name=e,this._$AM=a,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=d}_$AI(t,e=this,s,a){const n=this.strings;let r=!1;if(n===void 0)t=tt(this,t,e,0),r=!dt(t)||t!==this._$AH&&t!==Q,r&&(this._$AH=t);else{const o=t;let c,h;for(t=n[0],c=0;c<n.length-1;c++)h=tt(this,o[s+c],e,c),h===Q&&(h=this._$AH[c]),r||=!dt(h)||h!==this._$AH[c],h===d?t=d:t!==d&&(t+=(h??"")+n[c+1]),this._$AH[c]=h}r&&!a&&this.j(t)}j(t){t===d?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,t??"")}}class as extends xt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===d?void 0:t}}class ns extends xt{constructor(){super(...arguments),this.type=4}j(t){this.element.toggleAttribute(this.name,!!t&&t!==d)}}class rs extends xt{constructor(t,e,s,a,n){super(t,e,s,a,n),this.type=5}_$AI(t,e=this){if((t=tt(this,t,e,0)??d)===Q)return;const s=this._$AH,a=t===d&&s!==d||t.capture!==s.capture||t.once!==s.once||t.passive!==s.passive,n=t!==d&&(s===d||a);a&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class os{constructor(t,e,s){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(t){tt(this,t)}}const ls=Ot.litHtmlPolyfillSupport;ls?.(_t,ft),(Ot.litHtmlVersions??=[]).push("3.3.3");const ds=(i,t,e)=>{const s=e?.renderBefore??t;let a=s._$litPart$;if(a===void 0){const n=e?.renderBefore??null;s._$litPart$=a=new ft(t.insertBefore(lt(),n),n,void 0,e??{})}return a._$AI(i),a},Nt=globalThis;class C extends Y{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=ds(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Q}}C._$litElement$=!0,C.finalized=!0,Nt.litElementHydrateSupport?.({LitElement:C});const cs=Nt.litElementPolyfillSupport;cs?.({LitElement:C}),(Nt.litElementVersions??=[]).push("4.2.2");const hs={attribute:!0,type:String,converter:$t,reflect:!1,hasChanged:It},ps=(i=hs,t,e)=>{const{kind:s,metadata:a}=e;let n=globalThis.litPropertyMetadata.get(a);if(n===void 0&&globalThis.litPropertyMetadata.set(a,n=new Map),s==="setter"&&((i=Object.create(i)).wrapped=!0),n.set(e.name,i),s==="accessor"){const{name:r}=e;return{set(o){const c=t.get.call(this);t.set.call(this,o),this.requestUpdate(r,c,i,!0,o)},init(o){return o!==void 0&&this.C(r,void 0,i,o),o}}}if(s==="setter"){const{name:r}=e;return function(o){const c=this[r];t.call(this,o),this.requestUpdate(r,c,i,!0,o)}}throw Error("Unsupported decorator location: "+s)};function p(i){return(t,e)=>typeof e=="object"?ps(i,t,e):((s,a,n)=>{const r=a.hasOwnProperty(n);return a.constructor.createProperty(n,s),r?Object.getOwnPropertyDescriptor(a,n):void 0})(i,t,e)}function g(i){return p({...i,state:!0,attribute:!1})}const I="keyframe_lights",us=i=>i.connection.sendMessagePromise({type:`${I}/config`}),gs=i=>i.connection.sendMessagePromise({type:`${I}/lights`}),ms=(i,t)=>i.connection.sendMessagePromise({type:`${I}/validate`,group:t}),_s=(i,t)=>i.connection.sendMessagePromise({type:`${I}/group/save`,group:t}),fs=(i,t)=>i.connection.sendMessagePromise({type:`${I}/group/delete`,group_id:t}),bs=(i,t,e,s,a=5)=>i.connection.sendMessagePromise({type:`${I}/evaluate`,group:t,timeline_id:e,date:s,step_minutes:a}),vs=(i,t)=>i.connection.sendMessagePromise({type:`${I}/capture`,entity_ids:t}),ys=(i,t)=>i.connection.subscribeMessage(t,{type:`${I}/status/subscribe`}),$s=(i,t,e,s,a,n=240,r=60)=>i.connection.subscribeMessage(a,{type:`${I}/preview/play`,group:t,timeline_id:e,date:s,start_minute:n,duration_s:r}),ks=(i,t,e)=>i.connection.sendMessagePromise({type:`${I}/preview/scene`,group:t,scene:e}),ge=(i,t)=>i.connection.sendMessagePromise({type:`${I}/preview/stop`,group_id:t});function me(i){if(i&&typeof i=="object"&&"code"in i){const t=i.code;return typeof t=="string"?t:t!=null?String(t):void 0}}function U(i){return i&&typeof i=="object"&&"message"in i&&typeof i.message=="string"?i.message:typeof i=="string"?i:"Unknown error"}function O(){const i=new Uint8Array(10);(globalThis.crypto??window.crypto).getRandomValues(i);const t="abcdefghijklmnopqrstuvwxyz0123456789";let e=t[i[0]%26];for(let s=1;s<i.length;s++)e+=t[i[s]%t.length];return e}const Dt=i=>structuredClone(i);function wt(i,t){const e=Dt(i);return t(e),e}function zt(i,t){let e;const s=(...a)=>{window.clearTimeout(e),e=window.setTimeout(()=>i(...a),t)};return s.cancel=()=>window.clearTimeout(e),s}function f(i,t,e){i.dispatchEvent(new CustomEvent(t,{detail:e,bubbles:!0,composed:!0}))}const S=1440;function K(i){if(!i)return null;const t=/^(\d{1,2}):(\d{2})/.exec(i);return t?Number(t[1])*60+Number(t[2]):null}function et(i){const t=(Math.round(i)%S+S)%S;return`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`}function xs(i){if(!i)return"";const t=i>0?"+":"\u2212",e=Math.abs(Math.round(i)),s=Math.floor(e/60),a=e%60;return` ${t} ${s?`${s} h`:""}${s&&a?" ":""}${a?`${a} min`:""}`}function ws(i){const t=new Date;try{const e=new Intl.DateTimeFormat("en-CA",{timeZone:i,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(t),s=a=>e.find(n=>n.type===a)?.value??"00";return{date:`${s("year")}-${s("month")}-${s("day")}`,minute:Number(s("hour"))*60+Number(s("minute"))}}catch{const e=s=>String(s).padStart(2,"0");return{date:`${t.getFullYear()}-${e(t.getMonth()+1)}-${e(t.getDate())}`,minute:t.getHours()*60+t.getMinutes()}}}const _e=i=>String(i).padStart(2,"0");function Ss(i,t){const e=new Date(Date.UTC(i,0,t));return`${e.getUTCFullYear()}-${_e(e.getUTCMonth()+1)}-${_e(e.getUTCDate())}`}function Ms(i){const[t,e,s]=i.split("-").map(Number);return Math.round((Date.UTC(t,e-1,s)-Date.UTC(t,0,1))/864e5)+1}function As(i){return i%4===0&&i%100!==0||i%400===0?366:365}function fe(i){const[t,e,s]=i.split("-").map(Number);return(new Date(Date.UTC(t,e-1,s)).getUTCDay()+6)%7}function jt(i,t){const[e,s,a]=i.split("-").map(Number);try{return new Intl.DateTimeFormat(t||void 0,{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(e,s-1,a)))}catch{return i}}const be=["Mo","Tu","We","Th","Fr","Sa","Su"],st=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],Ut={enforce:{label:"Enforce",help:"Put the light back on the Timeline after a Manual Change."},hold_light:{label:"Hold Light",help:"Put only the changed light on Manual Hold."},hold_group:{label:"Hold Group",help:"Put the whole Light Group on Manual Hold."}},Kt={dawn:"Dawn",sunrise:"Sunrise",noon:"Solar noon",sunset:"Sunset",dusk:"Dusk",elevation:"Sun elevation"},ve={linear:"Linear",ease_in:"Ease in",ease_out:"Ease out",ease_in_out:"Ease in-out"};function Rt([i,t,e]){return`#${[i,t,e].map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}`}function Cs(i){const t=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(i.trim());return t?[parseInt(t[1],16),parseInt(t[2],16),parseInt(t[3],16)]:[255,255,255]}function ye(i){const t=Math.max(1e3,Math.min(4e4,i))/100;let e,s,a;t<=66?(e=255,s=99.4708025861*Math.log(t)-161.1195681661,a=t<=19?0:138.5177312231*Math.log(t-10)-305.0447927307):(e=329.698727446*Math.pow(t-60,-.1332047592),s=288.1221695283*Math.pow(t-60,-.0755148492),a=255);const n=r=>Math.max(0,Math.min(255,Math.round(r)));return[n(e),n(s),n(a)]}const it=i=>`rgb(${i[0]}, ${i[1]}, ${i[2]})`,Ts={brightness:!0,color_temp:!1,color:!1,min_kelvin:null,max_kelvin:null},Vt=2e3,qt=6500;function ht(){return{on:null,brightness:null,color_temp_kelvin:null,rgb_color:null}}function Gt(i,t){return t.find(e=>e.entity_id===i)?.capabilities??Ts}function Es(i){if(!i.length)return{brightness:!0,color_temp:!0,color:!0,min_kelvin:Vt,max_kelvin:qt};const t=i.filter(a=>a.color_temp),e=t.map(a=>a.min_kelvin??Vt),s=t.map(a=>a.max_kelvin??qt);return{brightness:i.some(a=>a.brightness),color_temp:t.length>0,color:i.some(a=>a.color),min_kelvin:t.length?Math.min(...e):null,max_kelvin:t.length?Math.max(...s):null}}function $e(i,t){const e=i??ht();if(!t)return{...e};const s=t.color_temp_kelvin!==null||t.rgb_color!==null;return{on:t.on??e.on,brightness:t.brightness??e.brightness,color_temp_kelvin:s?t.color_temp_kelvin:e.color_temp_kelvin,rgb_color:s?t.rgb_color:e.rgb_color}}function Ls(i,t){return{...i,brightness:t.brightness?i.brightness:null,color_temp_kelvin:t.color_temp?i.color_temp_kelvin:null,rgb_color:t.color?i.rgb_color:null}}function Bt(i,t){if(i.on===!1||i.brightness===0)return null;let e=[255,244,229];i.rgb_color&&(!t||t.color)?e=i.rgb_color:i.color_temp_kelvin&&(!t||t.color_temp)&&(e=ye(i.color_temp_kelvin));const s=.25+.75*((i.brightness??100)/100);return e.map(a=>Math.round(a*s))}function ke(i){if(i.on===!1)return"Off";const t=[];return i.brightness!==null&&t.push(`${Math.round(i.brightness)}%`),i.color_temp_kelvin!==null&&t.push(`${i.color_temp_kelvin} K`),i.rgb_color&&t.push(Rt(i.rgb_color)),t.length?t.join(" \xB7 "):i.on===!0?"On":"\u2014"}function Zt(i){if(i.kind==="clock")return i.clock_time??"--:--";const t=i.sun;if(!t)return"Sun Event";let e=Kt[t.event]??t.event;return t.event==="elevation"&&(e=`Sun at ${t.elevation??0}\xB0 ${t.direction==="setting"?"setting":"rising"}`),e+xs(t.offset_minutes)}function xe(i,t){if(!t)return null;for(const e of Object.values(i.timelines)){const s=e.keyframes.find(a=>a.id===t);if(s)return{timeline:e,keyframe:s}}return null}function Ft(i,t){return t&&i.scenes[t]?.name||"Unknown Scene"}const b=i=>i.severity==="error",Is=i=>i.some(b);function P(i,t){customElements.get(i)||customElements.define(i,t)}function we(i,t){return new Promise(e=>f(i,"kl-confirm",{...t,resolve:e}))}function St(i,t,e="info"){f(i,"kl-toast",{message:t,kind:e})}function Se(){return{kind:"blend",fade_minutes:10,easing:{preset:"linear",bezier:null}}}function Os(i){return{id:O(),name:i,default:{on:!0,brightness:80,color_temp_kelvin:null,rgb_color:null},lights:{}}}function Wt(){return{event:"sunset",elevation:null,direction:null,offset_minutes:0,compression:100,clamp:null}}function Mt(i,t){return{id:O(),scene_id:i,kind:"clock",clock_time:t,sun:null,transition:Se(),auto_on:!1,reset_dimmer:!1}}function Ps(i){return{id:O(),scene_id:i,kind:"solar",clock_time:null,sun:Wt(),transition:Se(),auto_on:!1,reset_dimmer:!1}}function Me(i,t){return{id:O(),name:i,weekdays:t,keyframes:[]}}function Hs(i){const t={id:O(),name:"Day",default:{on:!0,brightness:100,color_temp_kelvin:4e3,rgb_color:null},lights:{}},e={id:O(),name:"Evening",default:{on:!0,brightness:45,color_temp_kelvin:2700,rgb_color:null},lights:{}},s=Me("Every day",[0,1,2,3,4,5,6]);return s.keyframes=[Mt(t.id,"07:00"),Mt(e.id,"20:00")],{id:O(),name:i,lights:[],hold_policy:"hold_group",boost_color:"timeline",update_interval_s:30,scenes:{[t.id]:t,[e.id]:e},timelines:{[s.id]:s},dimmer_responses:{},light_options:{}}}const Ns="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",Ds="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",pt="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",zs="M8,5.14V19.14L19,12.14L8,5.14Z",js="M18,18H6V6H18V18Z",Us="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",Ks="M19,13H5V11H19V13Z",ut="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",Ae="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z",Ce="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",H="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",z="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",Rs="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z",Vs="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",qs="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",Gs="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";function m(i,t=24){return l`<svg class="icon" viewBox="0 0 24 24" width=${t} height=${t} aria-hidden="true" focusable="false"><path fill="currentColor" d=${i}></path></svg>`}const N=L`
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
`;var Bs=Object.defineProperty,Xt=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&Bs(t,e,a),a};const Te=class extends C{constructor(){super(...arguments),this.lights=[],this.status={}}render(){const t=Object.values(this.config?.groups??{}),e=this.lights.filter(s=>!s.group_id).length;return l`
      <div class="head row">
        <div class="stack-tight">
          <h2>Light Groups</h2>
          <span class="muted small">
            ${t.length} Light Group${t.length===1?"":"s"} · ${e} light${e===1?"":"s"} not in a group
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn primary" @click=${()=>f(this,"create-group")}>${m(pt,18)} New Light Group</button>
      </div>
      ${t.length?l`<ul class="grid" role="list">${t.map(s=>this._renderGroup(s,this.status[s.id]))}</ul>`:l`<div class="card empty">
            <h3>No Light Groups yet</h3>
            <p>A Light Group is a set of lights (typically one room) that share Scenes, Timelines and a dimmer.</p>
            <button class="btn primary" @click=${()=>f(this,"create-group")}>${m(pt,18)} Create your first Light Group</button>
          </div>`}
    `}_renderGroup(t,e){const s=e?.active_timeline_id?t.timelines[e.active_timeline_id]:void 0,a=xe(t,e?.previous_keyframe_id),n=xe(t,e?.next_keyframe_id),r=e?.manual_hold?.lights??[],o=t.lights.map(c=>this.lights.find(h=>h.entity_id===c)?.name??c);return l`
      <li class="card group">
        <button class="open" @click=${()=>f(this,"open-group",t.id)} aria-label="Edit ${t.name}">
          <div class="row top">
            <h3 class="name">${t.name}</h3>
            <span class="spacer"></span>
            ${m(Ce)}
          </div>
          <div class="row badges">
            ${e?l`
                  <span class="badge ${e.is_on?"on":""}">
                    ${e.is_on?`On${e.displayed_brightness!=null?` \xB7 ${Math.round(e.displayed_brightness)}%`:""}`:"Off"}
                  </span>
                  ${e.paused?l`<span class="badge warn">Timeline Pause</span>`:d}
                  ${e.manual_hold?.group?l`<span class="badge warn">Manual Hold</span>`:r.length?l`<span class="badge warn">Manual Hold · ${r.length} light${r.length===1?"":"s"}</span>`:d}
                  ${e.previewing?l`<span class="badge primary">Preview</span>`:d}
                `:l`<span class="badge">No status</span>`}
          </div>
          ${e?l`<div class="now small">
                ${a?l`<div><span class="muted">Now:</span> ${Ft(t,a.keyframe.scene_id)}
                      <span class="muted">(since ${Zt(a.keyframe)})</span></div>`:d}
                ${n?l`<div><span class="muted">Next:</span> ${Ft(t,n.keyframe.scene_id)}
                      <span class="muted">at ${Zt(n.keyframe)}</span></div>`:d}
                ${s?l`<div class="muted">Active Timeline: ${s.name}</div>`:d}
              </div>`:d}
          <div class="muted small members">
            ${o.length?o.join(", "):"No lights yet"}
          </div>
        </button>
        <div class="row foot">
          <span class="muted small">${Object.keys(t.scenes).length} Scenes · ${Object.keys(t.timelines).length} Timelines</span>
          <span class="spacer"></span>
          <button class="icon-btn danger" @click=${()=>f(this,"delete-group",t.id)} aria-label="Delete ${t.name}" title="Delete">
            ${m(ut,20)}
          </button>
        </div>
      </li>
    `}};Te.styles=[N,L`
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
    `];let At=Te;Xt([p({attribute:!1})],At.prototype,"config"),Xt([p({attribute:!1})],At.prototype,"lights"),Xt([p({attribute:!1})],At.prototype,"status"),P("kl-groups-view",At);var Zs=Object.defineProperty,at=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&Zs(t,e,a),a};function Fs(i){const t=[];return i.brightness&&t.push("brightness"),i.color_temp&&t.push(`white ${i.min_kelvin??"?"}\u2013${i.max_kelvin??"?"} K`),i.color&&t.push("colour"),t.length?t.join(" \xB7 "):"on/off only"}const Ee=class extends C{constructor(){super(...arguments),this.lights=[],this.issues=[],this.isNew=!1,this._filter=""}_change(t){f(this,"group-changed",wt(this.group,t))}_toggleLight(t,e){this._change(s=>{e&&!s.lights.includes(t)&&s.lights.push(t),e||(s.lights=s.lights.filter(a=>a!==t))})}render(){const t=this.group,e=this._filter.trim().toLowerCase(),s=new Set(this.lights.map(o=>o.entity_id)),a=t.lights.filter(o=>!s.has(o)),n=this.lights.filter(o=>!e||o.name.toLowerCase().includes(e)||o.entity_id.includes(e)).sort((o,c)=>{const h=t.lights.includes(o.entity_id)?0:1,u=t.lights.includes(c.entity_id)?0:1;return h-u||o.name.localeCompare(c.name)}),r=!t.name.trim();return l`
      <div class="layout">
        <section class="card stack">
          <h3>Light Group</h3>
          <label class="field">
            <span class="label">Name</span>
            <input
              type="text"
              .value=${t.name}
              aria-invalid=${r}
              @input=${o=>this._change(c=>c.name=o.target.value)}
            />
            ${r?l`<span class="small err">A name is required.</span>`:d}
          </label>
          ${this.issues.length?l`<div class="stack-s">
                ${this.issues.map(o=>l`<div class="issue ${b(o)?"error":"warning"}">
                    ${m(b(o)?z:H,18)}<span>${o.message}</span>
                  </div>`)}
              </div>`:d}
        </section>

        <section class="card stack lights">
          <div class="row">
            <h3>Lights</h3>
            <span class="badge">${t.lights.length} selected</span>
          </div>
          <p class="muted small">A light belongs to at most one Light Group; lights already in another group can’t be picked.</p>
          <input
            type="text"
            placeholder="Filter lights"
            aria-label="Filter lights"
            .value=${this._filter}
            @input=${o=>this._filter=o.target.value}
          />
          <ul class="light-list" role="list">
            ${a.map(o=>l`<li>
                <label class="light">
                  <input type="checkbox" checked @change=${()=>this._toggleLight(o,!1)} />
                  <span class="text">
                    <span>${o}</span>
                    <span class="small err">Not found in Home Assistant</span>
                  </span>
                </label>
              </li>`)}
            ${n.map(o=>{const c=t.lights.includes(o.entity_id),h=o.group_id&&o.group_id!==t.id?o.group_id:null,u=h?this.savedConfig?.groups[h]?.name??"another Light Group":null,_=!!u&&!c;return l`<li>
                <label class="light ${_?"disabled":""}">
                  <input
                    type="checkbox"
                    .checked=${c}
                    ?disabled=${_}
                    @change=${w=>this._toggleLight(o.entity_id,w.target.checked)}
                  />
                  <span class="text">
                    <span class="row nm">
                      <span class="ellipsis">${o.name}</span>
                      ${o.state==="unavailable"?l`<span class="badge">unavailable</span>`:l`<span class="badge ${o.state==="on"?"on":""}">${o.state}</span>`}
                    </span>
                    <span class="small muted ellipsis">${o.entity_id} · ${Fs(o.capabilities)}</span>
                    ${u?l`<span class="small muted">In ${u}</span>`:d}
                  </span>
                </label>
              </li>`})}
            ${!n.length&&!a.length?l`<li class="empty">No lights match.</li>`:d}
          </ul>
        </section>

        <section class="card stack">
          <h3 id="hold-h">Hold Policy</h3>
          <p class="muted small">What happens after a Manual Change — a light changed by something other than Keyframe Lights.</p>
          <div role="radiogroup" aria-labelledby="hold-h" class="stack-s">
            ${Object.keys(Ut).map(o=>l`<label class="check">
                <input
                  type="radio"
                  name="hold"
                  .checked=${t.hold_policy===o}
                  @change=${()=>this._change(c=>c.hold_policy=o)}
                />
                <span class="text">
                  <span>${Ut[o].label}</span>
                  <span class="small muted">${Ut[o].help}</span>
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
                  .value=${String(t.update_interval_s)}
                  @change=${o=>{const c=Math.round(Number(o.target.value));this._change(h=>h.update_interval_s=Number.isFinite(c)?Math.min(600,Math.max(5,c)):30)}}
                />
                <span class="small muted">How often the Timeline sends updated values to the lights during a Blend. Default 30 s.</span>
              </label>
            </div>
          </details>
        </section>

        ${this.isNew?d:l`<section class="card stack danger-zone">
              <h3>Delete Light Group</h3>
              <p class="muted small">Removes its Scenes, Timelines and Group Light. The lights themselves are not changed.</p>
              <div><button class="btn danger" @click=${()=>f(this,"delete-group")}>${m(ut,18)} Delete Light Group</button></div>
            </section>`}
      </div>
    `}};Ee.styles=[N,L`
      .layout {
        display: grid;
        grid-template-columns: minmax(0, 1fr) minmax(0, 1fr);
        gap: 16px;
        align-items: start;
      }
      .lights {
        grid-row: span 3;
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
    `];let Z=Ee;at([p({attribute:!1})],Z.prototype,"group"),at([p({attribute:!1})],Z.prototype,"savedConfig"),at([p({attribute:!1})],Z.prototype,"lights"),at([p({attribute:!1})],Z.prototype,"issues"),at([p({type:Boolean})],Z.prototype,"isNew"),at([g()],Z.prototype,"_filter"),P("kl-group-settings",Z);const Ct=new Map;function Le(i,t){const e=Ct.get(i);Ct.set(i,t),e&&e!==t&&e.yieldPreview()}function Ie(i,t){Ct.get(i)===t&&Ct.delete(i)}const Ws=6e4,Xs=250;class Js{constructor(t){this.host=t,this.active=!1,this._sentKey="",this._sendSoon=zt(()=>{this._send()},Xs),t.addController(this)}hostDisconnected(){this.stop()}start(t,e,s){this.active&&this.stop(),this._hass=t,this._group=e,this._scene=s,this.active=!0,Le(e.id,this),this._send(),this._keepAlive=window.setInterval(()=>{this._send()},Ws),this.host.requestUpdate()}sync(t,e,s){if(this.active){if(!t||!s||e.id!==this._group?.id||s.id!==this._scene?.id){this.stop();return}this._hass=t,this._group=e,this._scene=s,this._key()!==this._sentKey&&this._sendSoon()}}stop(){if(!this.active)return;const t=this._hass,e=this._group.id;this._cleanup(),Ie(e,this),t&&ge(t,e).catch(()=>{})}yieldPreview(){this.stop()}_cleanup(){this.active=!1,this._sendSoon.cancel(),window.clearInterval(this._keepAlive),this._keepAlive=void 0,this._sentKey="",this.host.requestUpdate()}_key(){return JSON.stringify([this._scene,this._group?.lights])}async _send(){if(!this.active||!this._hass||!this._group||!this._scene)return;const t=this._group;this._sentKey=this._key();try{await ks(this._hass,t,this._scene)}catch(e){if(!this.active||this._group?.id!==t.id)return;this.stop(),St(this.host,`Preview on lights failed: ${U(e)}`,"error")}}}var Ys=Object.defineProperty,Tt=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&Ys(t,e,a),a};let Qs=0;const Oe=class extends C{constructor(){super(...arguments),this.value=ht(),this.base=null,this.mode="default",this._id=`lse${++Qs}`}_emit(t){const e={...this.value,...t};this.dispatchEvent(new CustomEvent("value-changed",{detail:e,bubbles:!1,composed:!1}))}get _kelvinRange(){const t=this.capabilities;return[t.min_kelvin??Vt,t.max_kelvin??qt]}_colorMode(){return this.value.rgb_color?"color":this.value.color_temp_kelvin!==null?"temp":this.mode==="override"?"inherit":"none"}_setColorMode(t){const[e,s]=this._kelvinRange,a=this.base?.color_temp_kelvin;t==="inherit"||t==="none"?this._emit({color_temp_kelvin:null,rgb_color:null}):t==="temp"?this._emit({rgb_color:null,color_temp_kelvin:Math.min(s,Math.max(e,this.value.color_temp_kelvin??a??2700))}):this._emit({color_temp_kelvin:null,rgb_color:this.value.rgb_color??this.base?.rgb_color??[255,160,60]})}render(){const t=this.value,e=this.capabilities,s=this.mode==="override",a=t.on??(s?this.base?.on??!0:!0),n=this._colorMode(),[r,o]=this._kelvinRange,c=t.color_temp_kelvin!==null&&!e.color_temp,h=t.rgb_color!==null&&!e.color,u=t.color_temp_kelvin??this.base?.color_temp_kelvin??Math.round((r+o)/2),_=[0,.25,.5,.75,1].map(v=>it(ye(r+(o-r)*v))).join(", "),w=this.base?.brightness??100;return l`
      <div class="grid">
        <div class="field">
          <span class="label" id="${this._id}-p">Power</span>
          <div class="segmented" role="group" aria-labelledby="${this._id}-p">
            ${s?l`<button aria-pressed=${t.on===null} @click=${()=>this._emit({on:null})}>Scene Default</button>`:d}
            <button aria-pressed=${s?t.on===!0:t.on!==!1} @click=${()=>this._emit({on:!0})}>On</button>
            <button aria-pressed=${t.on===!1} @click=${()=>this._emit({on:!1})}>Off</button>
          </div>
        </div>

        ${a?l`
              ${e.brightness?l`<div class="field">
                    <span class="label" id="${this._id}-b">Brightness</span>
                    ${s?l`<div class="segmented" role="group" aria-labelledby="${this._id}-b">
                          <button aria-pressed=${t.brightness===null} @click=${()=>this._emit({brightness:null})}>
                            Scene Default (${Math.round(w)}%)
                          </button>
                          <button
                            aria-pressed=${t.brightness!==null}
                            @click=${()=>t.brightness===null&&this._emit({brightness:w})}
                          >
                            Custom
                          </button>
                        </div>`:d}
                    ${!s||t.brightness!==null?l`<div class="row slider-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            step="1"
                            aria-labelledby="${this._id}-b"
                            .value=${String(t.brightness??100)}
                            @input=${v=>this._emit({brightness:Number(v.target.value)})}
                          />
                          <output>${Math.round(t.brightness??100)}%</output>
                        </div>`:d}
                  </div>`:d}

              ${e.color_temp||e.color||h||c?l`<div class="field">
                    <span class="label" id="${this._id}-c">Colour</span>
                    <div class="segmented" role="group" aria-labelledby="${this._id}-c">
                      ${s?l`<button aria-pressed=${n==="inherit"} @click=${()=>this._setColorMode("inherit")}>
                            Scene Default
                          </button>`:l`<button aria-pressed=${n==="none"} @click=${()=>this._setColorMode("none")}>Not set</button>`}
                      ${e.color_temp?l`<button aria-pressed=${n==="temp"} @click=${()=>this._setColorMode("temp")}>White</button>`:d}
                      ${e.color?l`<button aria-pressed=${n==="color"} @click=${()=>this._setColorMode("color")}>Colour</button>`:d}
                    </div>
                    ${n==="temp"&&e.color_temp?l`<div class="row slider-row">
                          <input
                            class="kelvin"
                            type="range"
                            min=${r}
                            max=${o}
                            step="50"
                            aria-label="Colour temperature in kelvin"
                            style="--track: linear-gradient(90deg, ${_})"
                            .value=${String(u)}
                            @input=${v=>this._emit({color_temp_kelvin:Number(v.target.value)})}
                          />
                          <output>${u} K</output>
                        </div>
                        <span class="small muted">${r}–${o} K</span>`:d}
                    ${n==="color"&&e.color?l`<div class="row">
                          <input
                            type="color"
                            aria-label="Colour"
                            .value=${Rt(t.rgb_color??[255,255,255])}
                            @input=${v=>this._emit({rgb_color:Cs(v.target.value)})}
                          />
                          <code>${Rt(t.rgb_color??[255,255,255])}</code>
                        </div>`:d}
                    ${c||h?l`<div class="issue warning">
                          <span>
                            ${h?"A colour":"A colour temperature"} is set but not supported by
                            ${s?"this light":"any light in the group"}.
                          </span>
                          <button class="btn" @click=${()=>this._emit({color_temp_kelvin:null,rgb_color:null})}>Clear</button>
                        </div>`:d}
                  </div>`:d}
            `:l`<p class="muted small">Off in this Scene — a Transition into it dims this light all the way to off.</p>`}
      </div>
    `}};Oe.styles=[N,L`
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
    `];let gt=Oe;Tt([p({attribute:!1})],gt.prototype,"value"),Tt([p({attribute:!1})],gt.prototype,"capabilities"),Tt([p({attribute:!1})],gt.prototype,"base"),Tt([p()],gt.prototype,"mode"),P("kl-light-setting-editor",gt);var ti=Object.defineProperty,nt=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&ti(t,e,a),a};const Pe=class extends C{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedSceneId=null,this._capturing=!1,this._preview=new Js(this)}updated(){this._preview.sync(this.hass,this.group,this._scene)}_togglePreview(t){this._preview.active?this._preview.stop():this.hass&&this._preview.start(this.hass,this.group,t)}get _scene(){const t=this.group.scenes;return this.selectedSceneId&&t[this.selectedSceneId]||Object.values(t)[0]}_select(t){f(this,"selection-changed",{sceneId:t})}_change(t){f(this,"group-changed",wt(this.group,t))}_changeScene(t,e){this._change(s=>e(s.scenes[t]))}_usage(t){return Object.values(this.group.timelines).reduce((e,s)=>e+s.keyframes.filter(a=>a.scene_id===t).length,0)}_add(){const t=new Set(Object.values(this.group.scenes).map(a=>a.name));let e="New Scene";for(let a=2;t.has(e);a++)e=`New Scene ${a}`;const s=Os(e);this._change(a=>a.scenes[s.id]=s),this._select(s.id)}_duplicate(t){const e={...structuredClone(t),id:O(),name:`${t.name} (copy)`};this._change(s=>s.scenes[e.id]=e),this._select(e.id)}async _delete(t){const e=this._usage(t.id);await we(this,{heading:`Delete Scene \u201C${t.name}\u201D?`,message:e?`It is used by ${e} keyframe${e===1?"":"s"}; ${e===1?"it":"they"} will need another Scene before you can save.`:"It is not used by any keyframe.",confirmLabel:"Delete",danger:!0})&&(this._change(s=>delete s.scenes[t.id]),this._select(null))}async _capture(t){if(!(!this.hass||!this.group.lights.length)){this._capturing=!0;try{const e=await vs(this.hass,this.group.lights),s=Object.entries(e.lights??{});this._changeScene(t.id,a=>{for(const[n,r]of s)a.lights[n]=r}),St(this,`Captured ${s.length} light${s.length===1?"":"s"} into \u201C${t.name}\u201D`)}catch(e){St(this,`Capture failed: ${U(e)}`,"error")}finally{this._capturing=!1}}}render(){const t=Object.values(this.group.scenes),e=this._scene;return l`
      <div class="layout">
        <section class="card list">
          <div class="row list-head">
            <h3>Scenes</h3>
            <span class="spacer"></span>
            <button class="btn" @click=${this._add}>${m(pt,18)} New Scene</button>
          </div>
          ${t.length?l`<ul role="listbox" aria-label="Scenes">
                ${t.map(s=>{const a=this.issues.filter(r=>r.scene_id===s.id),n=this._usage(s.id);return l`<li>
                    <button
                      role="option"
                      aria-selected=${s.id===e?.id}
                      class="scene-item"
                      @click=${()=>this._select(s.id)}
                    >
                      <span class="swatches" aria-hidden="true">${this._swatches(s)}</span>
                      <span class="scene-text">
                        <span class="scene-name">${s.name||"Unnamed Scene"}</span>
                        <span class="small muted">${n?`${n} keyframe${n===1?"":"s"}`:"Not used"}</span>
                      </span>
                      ${a.length?l`<span class="icon-wrap ${a.some(b)?"error":"warning"}">
                            ${m(a.some(b)?z:H,18)}
                          </span>`:d}
                    </button>
                  </li>`})}
              </ul>`:l`<div class="empty">No Scenes yet.</div>`}
        </section>
        ${e?this._renderScene(e):l`<section class="card empty">Create a Scene to give your lights values.</section>`}
      </div>
    `}_swatches(t){const e=this.group.lights.slice(0,6);if(!e.length){const s=Bt(t.default??ht());return l`<span class="swatch ${s?"":"off"}" style=${s?`background:${it(s)}`:""}></span>`}return e.map(s=>{const a=Gt(s,this.lights),n=Bt($e(t.default,t.lights[s]),a);return l`<span class="swatch ${n?"":"off"}" style=${n?`background:${it(n)}`:""}></span>`})}_renderScene(t){const e=this.group.lights.map(n=>Gt(n,this.lights)),s=Es(e),a=this.issues.filter(n=>n.scene_id===t.id);return l`
      <div class="stack detail">
        <section class="card stack">
          <div class="row">
            <label class="field grow">
              <span class="label">Scene name</span>
              <input
                type="text"
                .value=${t.name}
                @input=${n=>this._changeScene(t.id,r=>r.name=n.target.value)}
              />
            </label>
          </div>
          <div class="row">
            <button
              class="btn"
              @click=${()=>this._capture(t)}
              ?disabled=${this._capturing||!this.group.lights.length||!this.hass}
              title="Copy the current state of the group’s lights into this Scene"
            >
              ${m(Rs,18)} ${this._capturing?"Capturing\u2026":"Capture"}
            </button>
            <button class="btn" @click=${()=>this._duplicate(t)}>${m(Ae,18)} Duplicate</button>
            <button
              class="btn ${this._preview.active?"primary":""}"
              role="switch"
              aria-checked=${this._preview.active}
              ?disabled=${!this.hass||!this.group.lights.length}
              title="Show this Scene on the group’s real lights while you edit it"
              @click=${()=>this._togglePreview(t)}
            >
              ${m(Us,18)} Preview on lights
            </button>
            <span class="spacer"></span>
            <button class="btn danger" @click=${()=>this._delete(t)}>${m(ut,18)} Delete</button>
          </div>
          ${this._preview.active?l`<div class="previewing" role="status">
                <span class="dot" aria-hidden="true"></span>
                <span><strong>Previewing on lights</strong> — the group’s lights show this Scene as you edit it. The Timeline takes over again when you stop.</span>
              </div>`:d}
          ${a.map(n=>l`<div class="issue ${b(n)?"error":"warning"}">
              ${m(b(n)?z:H,18)}<span>${n.message}</span>
            </div>`)}
        </section>

        <section class="card stack">
          <div>
            <h3>Scene Default</h3>
            <p class="muted small">Applies to all lights in the Scene; a light’s own Light Setting overrides it.</p>
          </div>
          <kl-light-setting-editor
            mode="default"
            .value=${t.default??{...ht(),on:!0}}
            .capabilities=${s}
            @value-changed=${n=>this._changeScene(t.id,r=>r.default=n.detail)}
          ></kl-light-setting-editor>
        </section>

        <section class="card stack">
          <h3>Light Settings</h3>
          ${this.group.lights.length?l`<ul class="lights" role="list">
                ${this.group.lights.map(n=>this._renderLight(t,n))}
              </ul>`:l`<p class="muted">Add lights to this Light Group in Settings.</p>`}
        </section>
      </div>
    `}_renderLight(t,e){const s=this.lights.find(h=>h.entity_id===e),a=Gt(e,this.lights),n=t.lights[e],r=Ls($e(t.default,n),a),o=Bt(r,a),c=this.issues.filter(h=>h.scene_id===t.id&&h.entity_id===e);return l`<li class="light">
      <div class="row light-head">
        <span class="swatch ${o?"":"off"}" style=${o?`background:${it(o)}`:""} aria-hidden="true"></span>
        <span class="light-text">
          <span class="light-name">${s?.name??e}</span>
          <span class="small muted">${n?"Own Light Setting":"Scene Default"} · ${ke(r)}</span>
        </span>
        <span class="spacer"></span>
        ${n?l`<button
              class="btn"
              @click=${()=>this._changeScene(t.id,h=>delete h.lights[e])}
              aria-label="Use Scene Default for ${s?.name??e}"
            >
              Use Scene Default
            </button>`:l`<button
              class="btn"
              @click=${()=>this._changeScene(t.id,h=>h.lights[e]=ht())}
              aria-label="Customise ${s?.name??e}"
            >
              Customise
            </button>`}
      </div>
      ${c.map(h=>l`<div class="issue ${b(h)?"error":"warning"}">
          ${m(b(h)?z:H,18)}<span>${h.message}</span>
        </div>`)}
      ${n?l`<kl-light-setting-editor
            class="override"
            mode="override"
            .value=${n}
            .base=${t.default}
            .capabilities=${a}
            @value-changed=${h=>this._changeScene(t.id,u=>u.lights[e]=h.detail)}
          ></kl-light-setting-editor>`:d}
    </li>`}};Pe.styles=[N,L`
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
    `];let F=Pe;nt([p({attribute:!1})],F.prototype,"hass"),nt([p({attribute:!1})],F.prototype,"group"),nt([p({attribute:!1})],F.prototype,"lights"),nt([p({attribute:!1})],F.prototype,"issues"),nt([p({attribute:!1})],F.prototype,"selectedSceneId"),nt([g()],F.prototype,"_capturing"),P("kl-scene-library",F);var ei=Object.defineProperty,rt=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&ei(t,e,a),a};const He=class extends C{constructor(){super(...arguments),this.resolved=null,this.issues=[],this.dateLabel="",this.index=0}_change(t,e=!1){f(this,"keyframe-changed",{keyframe:wt(this.keyframe,t),reorder:e})}_changeSun(t,e=!0){this._change(s=>{s.sun=s.sun??Wt(),t(s.sun)},e)}_setKind(t){t!==this.keyframe.kind&&this._change(e=>{e.kind=t,t==="clock"?(e.clock_time=this.resolved?.at??"12:00",e.sun=null):(e.clock_time=null,e.sun=Wt())},!0)}_num(t,e){const s=Number(t.target.value);return Number.isFinite(s)?s:e}render(){const t=this.keyframe,e=t.sun,s=Object.values(this.group.scenes),a=!!this.group.scenes[t.scene_id],n=this.resolved;return l`
      <div class="head row">
        <div class="title">
          <h3>${t.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${this.index+1}</h3>
          <span class="muted small">
            ${n?l`At <strong>${n.at}</strong>${this.dateLabel?` on ${this.dateLabel}`:""}`:"Not placed yet"}
            ${n&&n.span.earliest!==n.span.latest?l` · Yearly Span ${n.span.earliest}–${n.span.latest}`:d}
            ${n?.pinned?l` · <span class="pinned">Pinned</span>`:d}
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn danger" @click=${()=>f(this,"delete-keyframe",t.id)}>${m(ut,18)} Delete</button>
      </div>

      ${this.issues.length?l`<div class="issues">
            ${this.issues.map(r=>l`<div class="issue ${b(r)?"error":"warning"}">
                ${m(b(r)?z:H,18)}<span>${r.message}</span>
              </div>`)}
          </div>`:d}
      ${n?.pinned?l`<div class="issue warning">
            ${m(H,18)}
            <span>Pinning is holding this keyframe next to its neighbour because their Yearly Spans overlap. Adjust Compression or the Clamp Window to fix the Timeline.</span>
          </div>`:d}

      <div class="grid">
        <fieldset class="stack">
          <legend>Anchor</legend>
          <div class="segmented" role="group" aria-label="Keyframe kind">
            <button aria-pressed=${t.kind==="clock"} @click=${()=>this._setKind("clock")}>Clock</button>
            <button aria-pressed=${t.kind==="solar"} @click=${()=>this._setKind("solar")}>Solar</button>
          </div>

          ${t.kind==="clock"?l`<label class="field">
                <span class="label">Time</span>
                <input
                  type="time"
                  step="60"
                  required
                  .value=${t.clock_time??""}
                  aria-invalid=${!t.clock_time}
                  @change=${r=>{const o=r.target.value;o&&this._change(c=>c.clock_time=o.slice(0,5),!0)}}
                />
              </label>`:e?this._renderSun(e):d}
        </fieldset>

        <fieldset class="stack">
          <legend>Scene</legend>
          <div class="row nowrap">
            <select
              aria-label="Scene"
              aria-invalid=${!a}
              @change=${r=>this._change(o=>o.scene_id=r.target.value)}
            >
              ${a?d:l`<option value="" selected disabled>Unknown Scene</option>`}
              ${s.map(r=>l`<option value=${r.id} ?selected=${r.id===t.scene_id}>${r.name}</option>`)}
            </select>
            <button
              class="icon-btn"
              title="Edit Scene"
              aria-label="Edit Scene"
              ?disabled=${!a}
              @click=${()=>f(this,"edit-scene",t.scene_id)}
            >
              ${m(Vs,20)}
            </button>
          </div>

          <span class="label" id="tr-l">Transition</span>
          <div class="segmented" role="group" aria-labelledby="tr-l">
            ${["blend","fade"].map(r=>l`<button
                aria-pressed=${t.transition.kind===r}
                @click=${()=>this._change(o=>o.transition.kind=r)}
              >
                ${r==="blend"?"Blend":"Fade"}
              </button>`)}
          </div>
          <span class="small muted">
            ${t.transition.kind==="blend"?"Moves continuously from the previous keyframe\u2019s Scene across the whole gap.":"Holds the previous Scene, then changes over a short time ending at this keyframe."}
          </span>
          ${t.transition.kind==="fade"?l`<label class="field">
                <span class="label">Fade (minutes)</span>
                <input
                  type="number"
                  min="0.5"
                  max="720"
                  step="0.5"
                  .value=${String(t.transition.fade_minutes)}
                  @change=${r=>this._change(o=>o.transition.fade_minutes=Math.max(.5,this._num(r,o.transition.fade_minutes)))}
                />
              </label>`:d}
          <label class="field">
            <span class="label">Easing Curve</span>
            <select
              @change=${r=>this._change(o=>{o.transition.easing={preset:r.target.value,bezier:null}})}
            >
              ${t.transition.easing.bezier?l`<option selected disabled>Custom (${t.transition.easing.bezier.join(", ")})</option>`:d}
              ${Object.keys(ve).map(r=>l`<option value=${r} ?selected=${!t.transition.easing.bezier&&t.transition.easing.preset===r}>
                  ${ve[r]}
                </option>`)}
            </select>
          </label>
        </fieldset>

        <fieldset class="stack">
          <legend>Power</legend>
          <label class="check">
            <input type="checkbox" .checked=${t.auto_on} @change=${r=>this._change(o=>o.auto_on=r.target.checked)} />
            <span class="text">
              <span>Auto On</span>
              <span class="small muted">Switch the Light Group on when this keyframe (or its Transition) is reached, even if it was off.</span>
            </span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              .checked=${t.reset_dimmer}
              @change=${r=>this._change(o=>o.reset_dimmer=r.target.checked)}
            />
            <span class="text">
              <span>Reset Dimmer</span>
              <span class="small muted">At this keyframe, return the Dimmer Level to neutral and end any Manual Hold.</span>
            </span>
          </label>
        </fieldset>
      </div>
    `}_renderSun(t){const e=!!t.clamp;return l`
      <label class="field">
        <span class="label">Sun Event</span>
        <select
          @change=${s=>this._changeSun(a=>{a.event=s.target.value,a.event==="elevation"?(a.elevation=a.elevation??0,a.direction=a.direction??"setting"):(a.elevation=null,a.direction=null)})}
        >
          ${Object.keys(Kt).map(s=>l`<option value=${s} ?selected=${t.event===s}>${Kt[s]}</option>`)}
        </select>
      </label>
      ${t.event==="elevation"?l`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Elevation (°)</span>
              <input
                type="number"
                min="-18"
                max="90"
                step="0.5"
                .value=${String(t.elevation??0)}
                @change=${s=>this._changeSun(a=>a.elevation=Math.max(-18,Math.min(90,this._num(s,0))))}
              />
            </label>
            <div class="field">
              <span class="label" id="dir-l">Direction</span>
              <div class="segmented" role="group" aria-labelledby="dir-l">
                ${["rising","setting"].map(s=>l`<button aria-pressed=${t.direction===s} @click=${()=>this._changeSun(a=>a.direction=s)}>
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
          .value=${String(t.offset_minutes)}
          @change=${s=>this._changeSun(a=>a.offset_minutes=Math.max(-720,Math.min(720,this._num(s,0))))}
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
            .value=${String(t.compression)}
            @input=${s=>this._changeSun(a=>a.compression=this._num(s,100))}
          />
          <output>${Math.round(t.compression)}%</output>
        </div>
        <span class="small muted">100% follows the sun exactly; 0% is a fixed clock time all year.</span>
      </div>
      <label class="check">
        <input
          type="checkbox"
          .checked=${e}
          @change=${s=>this._changeSun(a=>{a.clamp=s.target.checked?{earliest:this.resolved?.span.earliest??null,latest:this.resolved?.span.latest??null}:null})}
        />
        <span class="text">
          <span>Clamp Window</span>
          <span class="small muted">Never earlier or later than these times (applied after Compression).</span>
        </span>
      </label>
      ${e?l`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Earliest</span>
              <input
                type="time"
                step="60"
                .value=${t.clamp?.earliest??""}
                @change=${s=>this._changeSun(a=>{a.clamp={earliest:s.target.value.slice(0,5)||null,latest:a.clamp?.latest??null}})}
              />
            </label>
            <label class="field grow">
              <span class="label">Latest</span>
              <input
                type="time"
                step="60"
                .value=${t.clamp?.latest??""}
                @change=${s=>this._changeSun(a=>{a.clamp={earliest:a.clamp?.earliest??null,latest:s.target.value.slice(0,5)||null}})}
              />
            </label>
          </div>`:d}
    `}};He.styles=[N,L`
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
    `];let W=He;rt([p({attribute:!1})],W.prototype,"keyframe"),rt([p({attribute:!1})],W.prototype,"group"),rt([p({attribute:!1})],W.prototype,"resolved"),rt([p({attribute:!1})],W.prototype,"issues"),rt([p()],W.prototype,"dateLabel"),rt([p({type:Number})],W.prototype,"index"),P("kl-keyframe-inspector",W);var si=Object.defineProperty,X=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&si(t,e,a),a};const Ne=240,ii=60,De=class extends C{constructor(){super(...arguments),this.timelineId=null,this.date="",this._playing=!1,this._minute=null,this._nextDay=!1,this._run=0,this._groupId=null,this._unsub=null}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(t){this._playing&&(t.has("timelineId")||this.group?.id!==this._groupId)&&this.stop()}get playing(){return this._playing}play(){if(!this.hass||!this.group||!this.timelineId||!this.date)return;this._playing&&this.stop();const t=this.hass,e=this.group.id,s=++this._run;Le(e,this),this._groupId=e,this._playing=!0,this._setMinute(Ne,!1),this._unsub=$s(t,structuredClone(this.group),this.timelineId,this.date,a=>{s===this._run&&(a.done?this.stop():this._setMinute(a.minute,a.day_offset===1))},Ne,ii),this._unsub.catch(a=>{s===this._run&&(this._unsub=null,this.stop(),St(this,`Play day failed: ${U(a)}`,"error"))})}stop(){if(!this._playing)return;this._run++;const t=this.hass,e=this._groupId,s=this._unsub;this._unsub=null,this._playing=!1,this._groupId=null,this._setMinute(null,!1),s?.then(a=>a()).catch(()=>{}),Ie(e,this),t&&ge(t,e).catch(()=>{})}yieldPreview(){this.stop()}_setMinute(t,e){const s=t===null?null:(Math.round(t)%S+S)%S;this._nextDay=e,s!==this._minute&&(this._minute=s,f(this,"play-minute",s))}render(){const t=!this.hass||!this.timelineId||!this.group?.lights.length;return l`
      ${this._playing?l`<span class="badge primary live" role="status">
            <span class="dot" aria-hidden="true"></span>
            Previewing on lights${this._minute!==null?l` · <strong>${et(this._minute)}</strong>`:d}${this._nextDay?l` <span class="muted">(next day)</span>`:d}
          </span>`:d}
      <button
        class="btn ${this._playing?"primary":""}"
        ?disabled=${!this._playing&&t}
        title=${this._playing?"Stop the preview; the Timeline takes over the lights again":"Play this Timeline for the chosen date on the real lights, 04:00 to 04:00 in 60 s"}
        @click=${()=>this._playing?this.stop():this.play()}
      >
        ${this._playing?l`${m(js,18)} Stop`:l`${m(zs,18)} Play day`}
      </button>
    `}};De.styles=[N,L`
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
    `];let R=De;X([p({attribute:!1})],R.prototype,"hass"),X([p({attribute:!1})],R.prototype,"group"),X([p({attribute:!1})],R.prototype,"timelineId"),X([p({attribute:!1})],R.prototype,"date"),X([g()],R.prototype,"_playing"),X([g()],R.prototype,"_minute"),X([g()],R.prototype,"_nextDay"),P("kl-play-day",R);var ai=Object.defineProperty,E=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&ai(t,e,a),a};const D=i=>`${i/S*100}%`,Jt=i=>Math.max(0,Math.min(S-1,i)),ze=class extends C{constructor(){super(...arguments),this.evaluation=null,this.lights=[],this.issues=[],this.selectedKeyframeId=null,this.nowMinute=null,this.cursorMinute=null,this.playMinute=null,this.zoom=1,this._width=0,this._dragging=null,this._resize=new ResizeObserver(t=>{this._width=t[0]?.contentRect.width??0}),this._lastZoom=1}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{const t=this.renderRoot.querySelector(".scroller");t&&this._resize.observe(t)})}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}updated(){if(this.playMinute!==null&&this.zoom>1){const t=this.renderRoot.querySelector(".scroller");if(t){const e=this.playMinute/S*t.scrollWidth;(e<t.scrollLeft||e>t.scrollLeft+t.clientWidth)&&(t.scrollLeft=e-t.clientWidth*.1)}}if(this.zoom!==this._lastZoom){const t=this.renderRoot.querySelector(".scroller");if(t){const e=this.cursorMinute??this.nowMinute??720,s=t.scrollWidth;t.scrollLeft=e/S*s-t.clientWidth/2}this._lastZoom=this.zoom}}minuteOf(t){if(t.kind==="clock")return K(t.clock_time);const e=this.evaluation?.keyframes.find(s=>s.keyframe_id===t.id);return e?K(e.at):null}_minuteAt(t){const e=this.renderRoot.querySelector(".track").getBoundingClientRect();return Jt((t-e.left)/e.width*S)}_snap(t,e){const s=e?1:5;return Jt(Math.round(t/s)*s)}_onMarkerDown(t,e){t.button===0&&(t.stopPropagation(),f(this,"select-keyframe",e.id),e.kind==="clock"&&(t.currentTarget.setPointerCapture(t.pointerId),this._drag={id:e.id,startX:t.clientX,moved:!1,pointerId:t.pointerId}))}_onMarkerMove(t){const e=this._drag;if(!e||e.pointerId!==t.pointerId||!e.moved&&Math.abs(t.clientX-e.startX)<4)return;e.moved=!0,this._dragging=e.id;const s=this._snap(this._minuteAt(t.clientX),t.shiftKey||t.altKey);f(this,"move-keyframe",{keyframeId:e.id,minute:s,final:!1})}_onMarkerUp(t){const e=this._drag;if(!(!e||e.pointerId!==t.pointerId)&&(this._drag=void 0,this._dragging=null,e.moved)){const s=this._snap(this._minuteAt(t.clientX),t.shiftKey||t.altKey);f(this,"move-keyframe",{keyframeId:e.id,minute:s,final:!0})}}_onMarkerKey(t,e){if(t.key==="Enter"||t.key===" "){t.preventDefault(),f(this,"select-keyframe",e.id);return}if(e.kind!=="clock")return;const s=K(e.clock_time)??0,a={ArrowLeft:t.shiftKey?-1:-5,ArrowDown:t.shiftKey?-1:-5,ArrowRight:t.shiftKey?1:5,ArrowUp:t.shiftKey?1:5,PageDown:-60,PageUp:60};let n=null;t.key in a?n=Jt(s+a[t.key]):t.key==="Home"?n=0:t.key==="End"&&(n=S-1),n!==null&&(t.preventDefault(),f(this,"select-keyframe",e.id),f(this,"move-keyframe",{keyframeId:e.id,minute:n,final:!0}))}_onTrackClick(t){t.target.closest(".marker")||f(this,"cursor",Math.round(this._minuteAt(t.clientX)))}_onLaneDblClick(t){t.target.closest(".marker")||f(this,"add-keyframe-at",this._snap(this._minuteAt(t.clientX),!1))}render(){const t=this._width*this.zoom/24||40,e=[1,2,3,4,6].find(o=>o*t>=40)??6,s=Array.from({length:25},(o,c)=>c),a=new Set(this.issues.flatMap(o=>b(o)?o.keyframe_ids:[])),n=new Set(this.issues.flatMap(o=>b(o)?[]:o.keyframe_ids)),r=this.group.lights;return l`
      <div class="scroller" tabindex="-1">
        <div class="track" style="width:${this.zoom*100}%" @click=${this._onTrackClick}>
          <div class="ruler" aria-hidden="true">
            ${s.map(o=>l`<span class="tick ${o%e===0?"major":""}" style="left:${D(o*60)}">
                ${o%e===0&&o<24?l`<span class="tick-label">${String(o).padStart(2,"0")}</span>`:d}
              </span>`)}
          </div>

          <div class="lane" @dblclick=${this._onLaneDblClick}>
            ${this._renderSpans(a)}
            ${s.map(o=>l`<span class="grid ${o%e===0?"major":""}" style="left:${D(o*60)}"></span>`)}
            ${this.timeline.keyframes.map((o,c)=>this._renderMarker(o,c,a,n))}
          </div>

          <div class="strips">
            ${r.length?r.map(o=>this._renderStrip(o)):l`<div class="strip-empty muted small">Add lights to see their colour through the day.</div>`}
          </div>

          ${(this.playMinute??this.nowMinute)!==null?l`<div class="playhead ${this.playMinute!==null?"playing":""}" style="left:${D(this.playMinute??this.nowMinute)}" aria-hidden="true">
                <span class="playhead-knob">${et(this.playMinute??this.nowMinute)}</span>
              </div>`:d}
          ${this.cursorMinute!==null?l`<div class="cursor" style="left:${D(this.cursorMinute)}" aria-hidden="true"></div>`:d}
        </div>
      </div>
    `}_renderSpans(t){return this.evaluation?this.evaluation.keyframes.map(e=>{const s=K(e.span.earliest),a=K(e.span.latest);if(s===null||a===null||s===a)return d;const n=`span ${t.has(e.keyframe_id)?"error":""} ${e.keyframe_id===this.selectedKeyframeId?"selected":""}`,r=`Yearly Span ${e.span.earliest}\u2013${e.span.latest}`;return a>s?l`<span class=${n} title=${r} style="left:${D(s)};width:${D(a-s)}"></span>`:l`<span class=${n} title=${r} style="left:${D(s)};width:${D(S-s)}"></span>
        <span class=${n} title=${r} style="left:0;width:${D(a)}"></span>`}):d}_renderMarker(t,e,s,a){const n=this.minuteOf(t);if(n===null)return d;const r=this.evaluation?.keyframes.find(v=>v.keyframe_id===t.id),o=t.id===this.selectedKeyframeId,c=Ft(this.group,t.scene_id),h=Zt(t),u=et(n),_=`${t.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${e+1}: ${c} at ${u}${t.kind==="solar"?` (${h})`:""}${r?.pinned?", pinned":""}`,w=["marker",t.kind,o?"selected":"",s.has(t.id)?"error":a.has(t.id)?"warning":"",r?.pinned?"pinned":"",this._dragging===t.id?"dragging":""].join(" ");return l`<div
      class=${w}
      style="left:${D(n)}"
      tabindex="0"
      role=${t.kind==="clock"?"slider":"button"}
      aria-label=${_}
      aria-pressed=${t.kind==="clock"?d:o}
      aria-valuemin=${t.kind==="clock"?0:d}
      aria-valuemax=${t.kind==="clock"?S-1:d}
      aria-valuenow=${t.kind==="clock"?n:d}
      aria-valuetext=${t.kind==="clock"?`${u}, ${c}`:d}
      title=${`${c} \u2014 ${t.kind==="clock"?u:`${h} \u2192 ${u}`}${r?.pinned?" (pinned)":""}`}
      @pointerdown=${v=>this._onMarkerDown(v,t)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${v=>this._onMarkerKey(v,t)}
      @focus=${()=>!o&&f(this,"select-keyframe",t.id)}
    >
      <span class="stem"></span>
      <span class="head">
        ${t.kind==="solar"?l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`:l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mlabel">${c}<br /><span class="mtime">${u}</span></span>
    </div>`}_renderStrip(t){const e=this.lights.find(n=>n.entity_id===t)?.name??t,s=this.evaluation?.samples??[];let a="transparent";if(s.length){const n=s.length>1?s[1].minute-s[0].minute:S;a=`linear-gradient(90deg, ${s.map(r=>{const o=r.lights[t];return`${o?it(o.display_rgb):"transparent"} ${((r.minute+n/2)/S*100).toFixed(3)}%`}).join(", ")})`}return l`<div class="strip" style="background:${a}" title=${e}>
      <span class="strip-label">${e}</span>
    </div>`}};ze.styles=[N,L`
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
    `];let T=ze;E([p({attribute:!1})],T.prototype,"group"),E([p({attribute:!1})],T.prototype,"timeline"),E([p({attribute:!1})],T.prototype,"evaluation"),E([p({attribute:!1})],T.prototype,"lights"),E([p({attribute:!1})],T.prototype,"issues"),E([p({attribute:!1})],T.prototype,"selectedKeyframeId"),E([p({attribute:!1})],T.prototype,"nowMinute"),E([p({attribute:!1})],T.prototype,"cursorMinute"),E([p({attribute:!1})],T.prototype,"playMinute"),E([p({type:Number})],T.prototype,"zoom"),E([g()],T.prototype,"_width"),E([g()],T.prototype,"_dragging"),P("kl-timeline-track",T);var ni=Object.defineProperty,k=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&ni(t,e,a),a};const V=[1,2,3,4,6,8],je="keyframe-lights:timelines-expanded",ri=new Set(["weekday_gap","weekday_overlap"]);function oi(){try{return localStorage.getItem(je)==="1"}catch{return!1}}const Ue=class extends C{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedTimelineId=null,this.selectedKeyframeId=null,this.narrow=!1,this._date="",this._today="",this._nowMinute=0,this._cursor=null,this._zoom=1,this._evaluation=null,this._evalError=null,this._evaluating=!1,this._timelinesExpanded=oi(),this._playMinute=null,this._evalKey="",this._sortKeys=new Map,this._pendingSort=null,this._evalSeq=0,this._evaluateSoon=zt(()=>{this._evaluate()},250),this._weekdayIssueKey=""}connectedCallback(){super.connectedCallback(),this._tick(),this._date||(this._date=this._today),this.narrow&&(this._zoom=3),this._clock=window.setInterval(()=>this._tick(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._evaluateSoon.cancel()}_tick(){const t=ws(this.location?.time_zone??this.hass?.config?.time_zone);this._today=t.date,this._nowMinute=t.minute}get _timeline(){const t=this.group.timelines;if(this.selectedTimelineId&&t[this.selectedTimelineId])return t[this.selectedTimelineId];const e=fe(this._date||this._today);return Object.values(t).find(s=>s.weekdays.includes(e))??Object.values(t)[0]}get _keyframe(){return this._timeline?.keyframes.find(t=>t.id===this.selectedKeyframeId)}_select(t){f(this,"selection-changed",t)}willUpdate(t){t.has("location")&&this.location&&this._tick(),this._expandForWeekdayIssues()}updated(){const t=this._timeline;if(!t||!this.hass||!this._date)return;const e=`${t.id}|${this._date}|${JSON.stringify(this.group)}`;e!==this._evalKey&&(this._evalKey=e,this._evaluateSoon())}async _evaluate(){const t=this._timeline;if(!t||!this.hass)return;const e=++this._evalSeq;this._evaluating=!0;try{const s=await bs(this.hass,this.group,t.id,this._date,5);if(e!==this._evalSeq)return;this._evaluation=s,this._evalError=null;for(const a of s.keyframes){const n=K(a.span.earliest),r=K(a.span.latest);n!==null&&r!==null&&this._sortKeys.set(a.keyframe_id,(n+r)/2)}this._applyPendingSort()}catch(s){if(e!==this._evalSeq)return;this._evaluation=null,this._evalError={code:me(s),message:U(s)}}finally{e===this._evalSeq&&(this._evaluating=!1)}}_toggleTimelines(){this._timelinesExpanded=!this._timelinesExpanded;try{localStorage.setItem(je,this._timelinesExpanded?"1":"0")}catch{}}_expandForWeekdayIssues(){const t=this._timeline?.id,e=this.issues.filter(a=>ri.has(a.code)&&(!a.timeline_id||a.timeline_id===t)).map(a=>`${a.code}|${a.timeline_id??""}|${a.message}`).join(`
`),s=e?`${t}
${e}`:"";s&&s!==this._weekdayIssueKey&&(this._timelinesExpanded=!0),this._weekdayIssueKey=s}_change(t){f(this,"group-changed",wt(this.group,t))}_changeTimeline(t){const e=this._timeline?.id;e&&this._change(s=>t(s.timelines[e],s))}_sortKey(t){return t.kind==="clock"?K(t.clock_time):this._sortKeys.get(t.id)??null}_sorted(t){const e=t.map((a,n)=>({k:a,i:n,m:this._sortKey(a)}));let s=-1;for(const a of e)a.m===null?a.m=s:s=a.m;return e.sort((a,n)=>a.m-n.m||a.i-n.i).map(a=>a.k)}get _outOfOrder(){const t=this._timeline?.keyframes??[];return this._sorted(t).some((e,s)=>e!==t[s])}_applyPendingSort(){const t=this._pendingSort,e=this._timeline;!t||!e||!this._sortKeys.has(t)||(this._pendingSort=null,this._sorted(e.keyframes).some((s,a)=>s!==e.keyframes[a])&&this._changeTimeline(s=>s.keyframes=this._sorted(s.keyframes)))}_onMove(t){const{keyframeId:e,minute:s,final:a}=t.detail;this._changeTimeline(n=>{const r=n.keyframes.find(o=>o.id===e);!r||r.kind!=="clock"||(r.clock_time=et(s),a&&(n.keyframes=this._sorted(n.keyframes)))})}_onKeyframeChanged(t){const{keyframe:e,reorder:s}=t.detail;this._changeTimeline(a=>{a.keyframes=a.keyframes.map(n=>n.id===e.id?e:n),s&&e.kind==="clock"&&(a.keyframes=this._sorted(a.keyframes))}),s&&e.kind==="solar"&&(this._sortKeys.delete(e.id),this._pendingSort=e.id)}_defaultSceneId(){return this._keyframe?.scene_id??Object.keys(this.group.scenes)[0]??""}_addClock(t){const e=t??this._cursor??(this._date===this._today?Math.round(this._nowMinute/5)*5:720),s=Mt(this._defaultSceneId(),et(e));this._changeTimeline(a=>a.keyframes=this._sorted([...a.keyframes,s])),this._select({keyframeId:s.id})}_addSolar(){const t=Ps(this._defaultSceneId());this._pendingSort=t.id,this._changeTimeline(e=>e.keyframes.push(t)),this._select({keyframeId:t.id})}async _deleteKeyframe(t){this._timeline?.keyframes.find(e=>e.id===t)&&(this._changeTimeline(e=>e.keyframes=e.keyframes.filter(s=>s.id!==t)),this._select({keyframeId:null}))}_toggleWeekday(t){const e=this._timeline;e&&this._change(s=>{const a=s.timelines[e.id];if(a.weekdays.includes(t))a.weekdays=a.weekdays.filter(n=>n!==t);else{for(const n of Object.values(s.timelines))n.weekdays=n.weekdays.filter(r=>r!==t);a.weekdays=[...a.weekdays,t].sort((n,r)=>n-r)}})}_addTimeline(){const t=new Set(Object.values(this.group.timelines).flatMap(n=>n.weekdays)),e=[0,1,2,3,4,5,6].filter(n=>!t.has(n)),s=Me(`Timeline ${Object.keys(this.group.timelines).length+1}`,e),a=Object.keys(this.group.scenes)[0];a&&(s.keyframes=[Mt(a,"07:00")]),this._change(n=>n.timelines[s.id]=s),this._select({timelineId:s.id,keyframeId:null}),this._timelinesExpanded=!0}_duplicateTimeline(t){const e={...structuredClone(t),id:O(),name:`${t.name} (copy)`,weekdays:[]};e.keyframes=e.keyframes.map(s=>({...s,id:O()})),this._change(s=>s.timelines[e.id]=e),this._select({timelineId:e.id,keyframeId:null}),this._timelinesExpanded=!0}async _deleteTimeline(t){await we(this,{heading:`Delete Timeline \u201C${t.name}\u201D?`,message:t.weekdays.length?`${t.weekdays.map(e=>st[e]).join(", ")} will need another Timeline before you can save.`:"It is not assigned to any day.",confirmLabel:"Delete",danger:!0})&&(this._change(e=>delete e.timelines[t.id]),this._select({timelineId:null,keyframeId:null}))}render(){const t=Object.values(this.group.timelines),e=this._timeline,s=new Map;for(const o of t)for(const c of o.weekdays)s.set(c,o);const a=[0,1,2,3,4,5,6].filter(o=>!s.has(o)),n=(e?this.issues.filter(o=>o.timeline_id===e.id||!o.timeline_id&&!o.keyframe_ids?.length):this.issues).filter(o=>!o.keyframe_ids?.length),r=this._timelinesExpanded;return l`
      <section class="card stack">
        <div class="row">
          <h3>Timelines</h3>
          <span class="spacer"></span>
          <button class="btn" @click=${this._addTimeline}>${m(pt,18)} New Timeline</button>
          ${e?l`<button
                class="icon-btn tl-toggle"
                aria-expanded=${r}
                aria-controls="tl-details"
                aria-label="Timeline name and days"
                title=${r?"Hide Timeline name and days":"Show Timeline name and days"}
                @click=${this._toggleTimelines}
              >
                ${m(Ce,24)}
              </button>`:d}
        </div>
        <div class="tl-chips" role="listbox" aria-label="Timelines">
          ${t.map(o=>{const c=this.issues.some(h=>h.timeline_id===o.id&&b(h));return l`<button
              role="option"
              class="tl-chip ${c?"error":""}"
              aria-selected=${o.id===e?.id}
              @click=${()=>this._select({timelineId:o.id,keyframeId:null})}
            >
              <span class="tl-name">${o.name||"Unnamed Timeline"}</span>
              <span class="tl-days small">${o.weekdays.length?o.weekdays.map(h=>be[h]).join(" "):"No days"}</span>
            </button>`})}
        </div>

        ${e?l`
              <div id="tl-details" class="tl-collapse ${r?"open":""}" ?inert=${!r}>
                <div class="tl-clip">
                  <div class="tl-details stack">
                    <div class="row tl-edit">
                      <label class="field grow">
                        <span class="label">Timeline name</span>
                        <input
                          type="text"
                          .value=${e.name}
                          @input=${o=>this._changeTimeline(c=>c.name=o.target.value)}
                        />
                      </label>
                      <button class="icon-btn" title="Duplicate Timeline" aria-label="Duplicate Timeline" @click=${()=>this._duplicateTimeline(e)}>
                        ${m(Ae,20)}
                      </button>
                      <button
                        class="icon-btn"
                        title="Delete Timeline"
                        aria-label="Delete Timeline"
                        ?disabled=${t.length<=1}
                        @click=${()=>this._deleteTimeline(e)}
                      >
                        ${m(ut,20)}
                      </button>
                    </div>
                    <div class="field">
                      <span class="label" id="wd-l">Days of the week</span>
                      <div class="weekdays" role="group" aria-labelledby="wd-l">
                        ${be.map((o,c)=>{const h=s.get(c),u=h?.id===e.id;return l`<button
                            class="wd ${u?"mine":h?"other":"none"}"
                            aria-pressed=${u}
                            aria-label="${st[c]}${h&&!u?` (now ${h.name})`:""}"
                            title=${h&&!u?`${st[c]}: ${h.name} \u2014 click to move here`:st[c]}
                            @click=${()=>this._toggleWeekday(c)}
                          >
                            ${o}
                          </button>`})}
                      </div>
                      ${a.length?l`<span class="small warn-text">Not covered by any Timeline: ${a.map(o=>st[o]).join(", ")}</span>`:l`<span class="small muted">Every day is covered by exactly one Timeline.</span>`}
                    </div>
                  </div>
                </div>
              </div>
            `:l`<p class="muted">No Timelines yet.</p>`}
        ${n.map(o=>l`<div class="issue ${b(o)?"error":"warning"}">
            ${m(b(o)?z:H,18)}<span>${o.message}</span>
          </div>`)}
      </section>

      ${e?this._renderTrackCard(e):d}
      ${e?this._renderInspector(e):d}
    `}_renderTrackCard(t){const e=Number((this._date||this._today).slice(0,4)),s=Ms(this._date),a=fe(this._date),n=t.weekdays.includes(a),r=this.hass?.locale?.language??this.hass?.language,o=this._date===this._today,c=this.issues.filter(u=>u.timeline_id===t.id),h=this._evalError?.code==="evaluation_failed";return l`
      <section class="card stack track-card">
        <div class="row controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong class="date-text">${jt(this._date,r)}</strong>
              ${n?d:l`<span class="warn-text"> — this Timeline isn’t assigned to ${st[a]}</span>`}
            </label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${As(e)}
                step="1"
                .value=${String(s)}
                aria-valuetext=${jt(this._date,r)}
                @input=${u=>this._date=Ss(e,Number(u.target.value))}
              />
              <button class="btn" ?disabled=${this._date===this._today} @click=${()=>this._date=this._today}>Today</button>
            </div>
          </div>
          <div class="row zoom" role="group" aria-label="Zoom">
            <button
              class="icon-btn"
              aria-label="Zoom out"
              title="Zoom out"
              ?disabled=${this._zoom<=V[0]}
              @click=${()=>this._zoom=V[Math.max(0,V.indexOf(this._zoom)-1)]}
            >
              ${m(Ks,20)}
            </button>
            <span class="small muted zoom-level">${this._zoom}×</span>
            <button
              class="icon-btn"
              aria-label="Zoom in"
              title="Zoom in"
              ?disabled=${this._zoom>=V[V.length-1]}
              @click=${()=>this._zoom=V[Math.min(V.length-1,V.indexOf(this._zoom)+1)]}
            >
              ${m(pt,20)}
            </button>
          </div>
          <kl-play-day
            .hass=${this.hass}
            .group=${this.group}
            .timelineId=${t.id}
            .date=${this._date}
            @play-minute=${u=>this._playMinute=u.detail}
          ></kl-play-day>
        </div>

        <kl-timeline-track
          .group=${this.group}
          .timeline=${t}
          .evaluation=${this._evaluation}
          .lights=${this.lights}
          .issues=${c}
          .selectedKeyframeId=${this.selectedKeyframeId}
          .nowMinute=${o?this._nowMinute:null}
          .cursorMinute=${this._cursor}
          .playMinute=${this._playMinute}
          .zoom=${this._zoom}
          @select-keyframe=${u=>this._select({keyframeId:u.detail})}
          @move-keyframe=${this._onMove}
          @cursor=${u=>this._cursor=u.detail}
          @add-keyframe-at=${u=>this._addClock(u.detail)}
        ></kl-timeline-track>

        <div class="row">
          <button class="btn" @click=${()=>this._addClock()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${m(Gs,18)} Add Clock Keyframe
          </button>
          <button class="btn" @click=${()=>this._addSolar()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${m(qs,18)} Add Solar Keyframe
          </button>
          ${this._outOfOrder?l`<button class="btn" @click=${()=>this._changeTimeline(u=>u.keyframes=this._sorted(u.keyframes))}>
                Sort keyframes by time
              </button>`:d}
          <span class="spacer"></span>
          <span class="small muted">
            ${this._evaluating?"Updating preview\u2026":this.narrow?"":"Drag Clock Keyframes \xB7 double-click to add \xB7 click the strips to inspect"}
          </span>
        </div>
        ${this._evalError?l`<div class="issue ${h?"warning":"error"}">
              ${m(h?H:z,18)}
              <span>
                ${h?"This draft can\u2019t be previewed yet \u2014 fix the issues shown above to see the colour strips.":`Preview unavailable: ${this._evalError.message}`}
              </span>
            </div>`:d}
        ${this._renderReadout()}
      </section>
    `}_renderReadout(){const t=this._evaluation?.samples??[];if(!t.length||!this.group.lights.length)return d;const e=this._cursor??(this._date===this._today?this._nowMinute:null);if(e===null)return l`<p class="small muted readout-hint">Click the track to see each light’s values at that time.</p>`;let s=t[0];for(const a of t)a.minute<=e&&(s=a);return l`
      <div class="readout">
        <div class="row">
          <strong>${et(e)}</strong>
          <span class="muted small">${this._cursor===null?"now":"cursor"}</span>
          ${this._cursor!==null?l`<button class="btn small-btn" @click=${()=>this._cursor=null}>Clear</button>`:d}
        </div>
        <ul role="list">
          ${this.group.lights.map(a=>{const n=s.lights[a],r=this.lights.find(o=>o.entity_id===a)?.name??a;return l`<li>
              <span class="swatch ${n&&n.on!==!1?"":"off"}" style=${n&&n.on!==!1?`background:${it(n.display_rgb)}`:""}></span>
              <span class="rname">${r}</span>
              <span class="muted small">${n?ke(n):"\u2014"}</span>
            </li>`})}
        </ul>
      </div>
    `}_renderInspector(t){const e=this._keyframe;if(!e)return l`<section class="card empty">
        ${t.keyframes.length?"Select a keyframe on the track to edit it.":"This Timeline has no keyframes yet \u2014 add one above."}
      </section>`;const s=this._evaluation?.keyframes.find(n=>n.keyframe_id===e.id)??null,a=this.hass?.locale?.language??this.hass?.language;return l`<section class="card">
      <kl-keyframe-inspector
        .keyframe=${e}
        .group=${this.group}
        .resolved=${s}
        .index=${t.keyframes.indexOf(e)}
        .dateLabel=${jt(this._date,a)}
        .issues=${this.issues.filter(n=>n.keyframe_ids?.includes(e.id))}
        @keyframe-changed=${this._onKeyframeChanged}
        @delete-keyframe=${n=>this._deleteKeyframe(n.detail)}
        @edit-scene=${n=>this._select({tab:"scenes",sceneId:n.detail})}
      ></kl-keyframe-inspector>
    </section>`}};Ue.styles=[N,L`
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
    `];let y=Ue;k([p({attribute:!1})],y.prototype,"hass"),k([p({attribute:!1})],y.prototype,"group"),k([p({attribute:!1})],y.prototype,"lights"),k([p({attribute:!1})],y.prototype,"location"),k([p({attribute:!1})],y.prototype,"issues"),k([p({attribute:!1})],y.prototype,"status"),k([p({attribute:!1})],y.prototype,"selectedTimelineId"),k([p({attribute:!1})],y.prototype,"selectedKeyframeId"),k([p({type:Boolean})],y.prototype,"narrow"),k([g()],y.prototype,"_date"),k([g()],y.prototype,"_today"),k([g()],y.prototype,"_nowMinute"),k([g()],y.prototype,"_cursor"),k([g()],y.prototype,"_zoom"),k([g()],y.prototype,"_evaluation"),k([g()],y.prototype,"_evalError"),k([g()],y.prototype,"_evaluating"),k([g()],y.prototype,"_timelinesExpanded"),k([g()],y.prototype,"_playMinute"),P("kl-timeline-editor",y);var li=Object.defineProperty,A=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&li(t,e,a),a};const J=[{id:"timelines",label:"Timelines"},{id:"scenes",label:"Scenes"},{id:"settings",label:"Settings"}],di=new Set(["weekday_gap","weekday_overlap","no_keyframes","overlap","order","invalid_keyframe"]);function mt(i){return i.timeline_id||di.has(i.code)?"timelines":i.scene_id||i.code==="unsupported_setting"?"scenes":"settings"}const Ke=class extends C{constructor(){super(...arguments),this.lights=[],this.issues=[],this.validating=!1,this.narrow=!1,this.isNew=!1,this._tab="timelines",this._sceneId=null,this._timelineId=null,this._keyframeId=null,this._issuesOpen=!1,this._select=t=>{t.stopPropagation();const e=t.detail;e.tab&&this._setTab(e.tab),e.sceneId!==void 0&&(this._sceneId=e.sceneId),e.timelineId!==void 0&&(this._timelineId=e.timelineId),e.keyframeId!==void 0&&(this._keyframeId=e.keyframeId)}}connectedCallback(){super.connectedCallback(),this.isNew&&(this._tab="settings")}_setTab(t){t!==this._tab&&(this._tab=t,this.getBoundingClientRect().top<0&&this.scrollIntoView({block:"start"}))}_goToIssue(t){this._setTab(mt(t)),t.scene_id&&(this._sceneId=t.scene_id),t.timeline_id&&(this._timelineId=t.timeline_id),t.keyframe_ids?.length&&(this._keyframeId=t.keyframe_ids[0])}_onTabKey(t){const e=J.findIndex(a=>a.id===this._tab);let s=e;if(t.key==="ArrowRight")s=(e+1)%J.length;else if(t.key==="ArrowLeft")s=(e-1+J.length)%J.length;else if(t.key==="Home")s=0;else if(t.key==="End")s=J.length-1;else return;t.preventDefault(),this._setTab(J[s].id),this.updateComplete.then(()=>this.renderRoot.querySelector('[role="tab"][aria-selected="true"]')?.focus())}render(){const t=this.issues.filter(b),e=this.issues.filter(a=>!b(a)),s=a=>this.issues.filter(n=>mt(n)===a);return l`
      ${this.issues.length?l`<section class="card summary ${t.length?"has-errors":""}">
            <button class="summary-head" aria-expanded=${this._issuesOpen} @click=${()=>this._issuesOpen=!this._issuesOpen}>
              ${m(t.length?z:H,20)}
              <span>
                ${t.length?`${t.length} error${t.length===1?"":"s"}`:""}
                ${t.length&&e.length?" \xB7 ":""}
                ${e.length?`${e.length} warning${e.length===1?"":"s"}`:""}
                ${t.length?l`<span class="muted"> — fix errors to save</span>`:d}
              </span>
              <span class="spacer"></span>
              <span class="muted small">${this._issuesOpen?"Hide":"Show"}</span>
            </button>
            ${this._issuesOpen?l`<ul class="issues">
                  ${this.issues.map(a=>l`<li>
                      <button class="issue ${b(a)?"error":"warning"}" @click=${()=>this._goToIssue(a)}>
                        ${m(b(a)?z:H,18)}<span>${a.message}</span>
                      </button>
                    </li>`)}
                </ul>`:d}
          </section>`:d}

      <div class="tabs" role="tablist" aria-label="Light Group editor" @keydown=${this._onTabKey}>
        ${J.map(a=>{const n=s(a.id),r=n.filter(b).length;return l`<button
            role="tab"
            id="tab-${a.id}"
            aria-selected=${this._tab===a.id}
            aria-controls="panel-${a.id}"
            tabindex=${this._tab===a.id?0:-1}
            @click=${()=>this._setTab(a.id)}
          >
            ${a.label}
            ${n.length?l`<span class="count ${r?"error":"warning"}" aria-label="${n.length} issues">${n.length}</span>`:d}
          </button>`})}
        <span class="spacer"></span>
        ${this.validating?l`<span class="muted small checking">Checking…</span>`:d}
      </div>

      <div role="tabpanel" id="panel-${this._tab}" aria-labelledby="tab-${this._tab}" @selection-changed=${this._select}>
        ${this._renderTab()}
      </div>
    `}_renderTab(){switch(this._tab){case"settings":return l`<kl-group-settings
          .group=${this.group}
          .savedConfig=${this.savedConfig}
          .lights=${this.lights}
          .issues=${this.issues.filter(t=>mt(t)==="settings")}
          .isNew=${this.isNew}
        ></kl-group-settings>`;case"scenes":return l`<kl-scene-library
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .issues=${this.issues.filter(t=>mt(t)==="scenes")}
          .selectedSceneId=${this._sceneId}
        ></kl-scene-library>`;case"timelines":return l`<kl-timeline-editor
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .location=${this.location}
          .issues=${this.issues.filter(t=>mt(t)==="timelines")}
          .status=${this.status}
          .narrow=${this.narrow}
          .selectedTimelineId=${this._timelineId}
          .selectedKeyframeId=${this._keyframeId}
        ></kl-timeline-editor>`}}};Ke.styles=[N,L`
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
    `];let M=Ke;A([p({attribute:!1})],M.prototype,"hass"),A([p({attribute:!1})],M.prototype,"group"),A([p({attribute:!1})],M.prototype,"savedConfig"),A([p({attribute:!1})],M.prototype,"lights"),A([p({attribute:!1})],M.prototype,"location"),A([p({attribute:!1})],M.prototype,"issues"),A([p({attribute:!1})],M.prototype,"status"),A([p({type:Boolean})],M.prototype,"validating"),A([p({type:Boolean})],M.prototype,"narrow"),A([p({type:Boolean})],M.prototype,"isNew"),A([g()],M.prototype,"_tab"),A([g()],M.prototype,"_sceneId"),A([g()],M.prototype,"_timelineId"),A([g()],M.prototype,"_keyframeId"),A([g()],M.prototype,"_issuesOpen"),P("kl-group-editor",M);var ci=Object.defineProperty,x=(i,t,e,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(t,e,a)||a);return a&&ci(t,e,a),a};const Re=class extends C{constructor(){super(),this.narrow=!1,this._lights=[],this._status={},this._view={name:"groups"},this._original="",this._isNew=!1,this._issues=[],this._validating=!1,this._saving=!1,this._toasts=[],this._validateSeq=0,this._toastSeq=0,this._validateSoon=zt(()=>{this._validate()},400),this._back=()=>this._guard(()=>this._toList()),this._discard=async()=>{!this._draft||!await this._ask({heading:"Discard changes?",message:this._isNew?"This new Light Group will not be created.":"The Light Group goes back to its saved state.",confirmLabel:"Discard",danger:!0})||(this._isNew?this._toList():(this._draft=JSON.parse(this._original),this._validateSoon()))},this._save=async()=>{if(!this.hass||!this._draft||this._saving)return;this._saving=!0;const t=Dt(this._draft);try{const e=await _s(this.hass,t);if(this._issues=e.issues??[],e.saved)this._original=JSON.stringify(t),this._isNew=!1,this._showToast({message:`Saved \u201C${t.name}\u201D`,kind:"info"}),await this._load();else{const s=this._issues.filter(b).length;this._showToast({message:`Not saved: ${s} error${s===1?"":"s"} to fix`,kind:"error"})}}catch(e){this._showToast({message:`Save failed: ${U(e)}`,kind:"error"})}finally{this._saving=!1}},this._toggleMenu=()=>{this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))},this.addEventListener("kl-confirm",t=>this._onConfirmRequest(t)),this.addEventListener("kl-toast",t=>this._showToast(t.detail))}connectedCallback(){super.connectedCallback(),this._loadedFor&&this.hass&&!this._unsubStatus&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe(),this._validateSoon.cancel()}willUpdate(t){t.has("hass")&&this.hass&&this.hass.connection!==this._loadedFor&&(this._loadedFor=this.hass.connection,this._unsubscribe(),this._subscribe(),this._load())}get _dirty(){return!!this._draft&&(this._isNew||JSON.stringify(this._draft)!==this._original)}async _load(){if(this.hass)try{const[t,e]=await Promise.all([us(this.hass),gs(this.hass)]);this._config=t.config,this._location=t.location,this._lights=e.lights,this._loadError=void 0}catch(t){const e=me(t);this._loadError=e==="unauthorized"?"Only administrators can edit Keyframe Lights.":e==="not_loaded"?"The Keyframe Lights integration isn\u2019t loaded. Check Settings \u2192 Devices & services.":U(t)}}_subscribe(){!this.hass||!this.isConnected||(this._unsubStatus=ys(this.hass,t=>{this._status=t.status??{}}),this._unsubStatus.catch(()=>{this._unsubStatus=void 0}))}_unsubscribe(){const t=this._unsubStatus;this._unsubStatus=void 0,t?.then(e=>e()).catch(()=>{})}async _validate(){if(!this.hass||!this._draft)return;const t=++this._validateSeq;this._validating=!0;try{const e=await ms(this.hass,this._draft);t===this._validateSeq&&(this._issues=e.issues??[])}catch(e){t===this._validateSeq&&(this._issues=[],this._showToast({message:`Validation failed: ${U(e)}`,kind:"error"}))}finally{t===this._validateSeq&&(this._validating=!1)}}async _guard(t){this._dirty&&!await this._ask({heading:"Discard unsaved changes?",message:`Your changes to \u201C${this._draft?.name}\u201D have not been saved.`,confirmLabel:"Discard",cancelLabel:"Keep editing",danger:!0})||t()}_openGroup(t,e=!1){this._draft=Dt(t),this._original=JSON.stringify(t),this._isNew=e,this._issues=[],this._view={name:"group"},this._validateSoon()}_toList(){this._validateSoon.cancel(),this._validateSeq++,this._draft=void 0,this._isNew=!1,this._issues=[],this._view={name:"groups"}}async _deleteGroup(t){const e=this._config?.groups[t]??(this._draft?.id===t?this._draft:void 0);if(!e||!this.hass||!await this._ask({heading:`Delete \u201C${e.name}\u201D?`,message:"Its Scenes and Timelines are removed and its lights are no longer driven. This cannot be undone.",confirmLabel:"Delete",danger:!0}))return;const s=!!this._config?.groups[t];try{s&&await fs(this.hass,t),this._draft?.id===t&&this._toList(),this._showToast({message:`Deleted \u201C${e.name}\u201D`,kind:"info"}),await this._load()}catch(a){this._showToast({message:`Delete failed: ${U(a)}`,kind:"error"})}}_ask(t){return new Promise(e=>this._onConfirmRequest(new CustomEvent("kl-confirm",{detail:{...t,resolve:e}})))}_onConfirmRequest(t){t.stopPropagation(),this._confirm?.resolve(!1),this._confirmReturnFocus=this._deepActiveElement(),this._confirm=t.detail,this.updateComplete.then(()=>{this.renderRoot.querySelector(".dialog [data-autofocus]")?.focus()})}_closeConfirm(t){const e=this._confirm;this._confirm=void 0,e?.resolve(t);const s=this._confirmReturnFocus;this._confirmReturnFocus=void 0,s?.isConnected&&s.focus()}_deepActiveElement(){let t=document.activeElement;for(;t?.shadowRoot?.activeElement;)t=t.shadowRoot.activeElement;return t}_onDialogKey(t){if(t.key==="Escape")t.preventDefault(),this._closeConfirm(!1);else if(t.key==="Tab"){const e=[...this.renderRoot.querySelectorAll(".dialog button")];if(!e.length)return;const s=e.indexOf(this.renderRoot.querySelector(".dialog button:focus")),a=t.shiftKey?s<=0?e.length-1:s-1:(s+1)%e.length;t.preventDefault(),e[a].focus()}}_showToast(t){const e={...t,id:++this._toastSeq};this._toasts=[...this._toasts,e].slice(-3),window.setTimeout(()=>{this._toasts=this._toasts.filter(s=>s.id!==e.id)},t.kind==="error"?6e3:3e3)}render(){const t=this._view.name==="group"&&this._draft,e=this._issues.filter(b).length,s=!this._dirty||this._saving||Is(this._issues);return l`
      <div class="layout">
        <header class="toolbar">
          ${this.narrow?l`<button class="icon-btn" @click=${this._toggleMenu} aria-label="Open sidebar" title="Sidebar">
                ${m(Ns)}
              </button>`:d}
          ${t?l`<button class="icon-btn" @click=${this._back} aria-label="Back to Light Groups" title="Back">
                ${m(Ds)}
              </button>`:d}
          <h1 class="title">
            ${t?this._draft.name||"Unnamed Light Group":this.panel?.title||"Keyframe Lights"}
            ${t&&this._dirty?l`<span class="dirty" title="Unsaved changes">● <span>Unsaved</span></span>`:d}
          </h1>
          ${t?l`
                <button class="btn tb" @click=${this._discard} ?disabled=${!this._dirty||this._saving}>Discard</button>
                <button
                  class="btn tb primary"
                  @click=${this._save}
                  ?disabled=${s}
                  title=${e?`Fix ${e} error${e===1?"":"s"} to save`:this._dirty?"Save":"No changes"}
                >
                  ${this._saving?"Saving\u2026":"Save"}
                </button>
              `:d}
        </header>
        <main class="content">${this._renderContent()}</main>
      </div>
      ${this._confirm?this._renderConfirm(this._confirm):d}
      <div class="toasts" role="status" aria-live="polite">
        ${this._toasts.map(a=>l`<div class="toast ${a.kind}">${a.message}</div>`)}
      </div>
    `}_renderContent(){return this._loadError?l`<div class="wrap"><div class="card stack">
        <h2>Could not load Keyframe Lights</h2>
        <p class="muted">${this._loadError}</p>
        <div><button class="btn" @click=${()=>this._load()}>Retry</button></div>
      </div></div>`:!this._config||!this._location?l`<div class="wrap"><div class="empty">Loading…</div></div>`:this._view.name==="group"&&this._draft?l`<kl-group-editor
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
        @group-changed=${t=>{this._draft=t.detail,this._validateSoon()}}
        @delete-group=${()=>this._deleteGroup(this._draft.id)}
      ></kl-group-editor>`:l`<kl-groups-view
      class="wrap"
      .config=${this._config}
      .lights=${this._lights}
      .status=${this._status}
      @open-group=${t=>{const e=this._config?.groups[t.detail];e&&this._openGroup(e)}}
      @create-group=${()=>this._openGroup(Hs(this._uniqueName()),!0)}
      @delete-group=${t=>this._deleteGroup(t.detail)}
    ></kl-groups-view>`}_uniqueName(){const t=new Set(Object.values(this._config?.groups??{}).map(s=>s.name));let e="New Light Group";for(let s=2;t.has(e);s++)e=`New Light Group ${s}`;return e}_renderConfirm(t){return l`
      <div class="scrim" @click=${()=>this._closeConfirm(!1)}></div>
      <div
        class="dialog card"
        role="alertdialog"
        aria-modal="true"
        aria-labelledby="dlg-h"
        aria-describedby="dlg-m"
        @keydown=${this._onDialogKey}
      >
        <h2 id="dlg-h">${t.heading}</h2>
        <p id="dlg-m" class="muted">${t.message}</p>
        <div class="row actions">
          <button class="btn" data-autofocus @click=${()=>this._closeConfirm(!1)}>${t.cancelLabel??"Cancel"}</button>
          <button class="btn primary ${t.danger?"danger":""}" @click=${()=>this._closeConfirm(!0)}>
            ${t.confirmLabel??"OK"}
          </button>
        </div>
      </div>
    `}};Re.styles=[N,L`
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
    `];let $=Re;x([p({attribute:!1})],$.prototype,"hass"),x([p({type:Boolean,reflect:!0})],$.prototype,"narrow"),x([p({attribute:!1})],$.prototype,"route"),x([p({attribute:!1})],$.prototype,"panel"),x([g()],$.prototype,"_config"),x([g()],$.prototype,"_location"),x([g()],$.prototype,"_lights"),x([g()],$.prototype,"_status"),x([g()],$.prototype,"_loadError"),x([g()],$.prototype,"_view"),x([g()],$.prototype,"_draft"),x([g()],$.prototype,"_original"),x([g()],$.prototype,"_isNew"),x([g()],$.prototype,"_issues"),x([g()],$.prototype,"_validating"),x([g()],$.prototype,"_saving"),x([g()],$.prototype,"_confirm"),x([g()],$.prototype,"_toasts"),P("keyframe-lights-panel",$);export{$ as KeyframeLightsPanel};
