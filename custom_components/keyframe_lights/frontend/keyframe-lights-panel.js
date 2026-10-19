const be=globalThis,Ae=be.ShadowRoot&&(be.ShadyCSS===void 0||be.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Me=Symbol(),Ze=new WeakMap;let Fe=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==Me)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o;const e=this.t;if(Ae&&i===void 0){const t=e!==void 0&&e.length===1;t&&(i=Ze.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&Ze.set(e,i))}return i}toString(){return this.cssText}};const It=i=>new Fe(typeof i=="string"?i:i+"",void 0,Me),L=(i,...e)=>{const t=i.length===1?i[0]:e.reduce((s,a,n)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(a)+i[n+1],i[0]);return new Fe(t,i,Me)},Nt=(i,e)=>{if(Ae)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const t of e){const s=document.createElement("style"),a=be.litNonce;a!==void 0&&s.setAttribute("nonce",a),s.textContent=t.cssText,i.appendChild(s)}},We=Ae?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return It(t)})(i):i,{is:Ht,defineProperty:Pt,getOwnPropertyDescriptor:Dt,getOwnPropertyNames:zt,getOwnPropertySymbols:jt,getPrototypeOf:Ut}=Object,_e=globalThis,Xe=_e.trustedTypes,Kt=Xe?Xe.emptyScript:"",Rt=_e.reactiveElementPolyfillSupport,ae=(i,e)=>i,ve={toAttribute(i,e){switch(e){case Boolean:i=i?Kt:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},Ce=(i,e)=>!Ht(i,e),Je={attribute:!0,type:String,converter:ve,reflect:!1,useDefault:!1,hasChanged:Ce};Symbol.metadata??=Symbol("metadata"),_e.litPropertyMetadata??=new WeakMap;let W=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=Je){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){const t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&Pt(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){const{get:s,set:a}=Dt(this.prototype,i)??{get(){return this[e]},set(n){this[e]=n}};return{get:s,set(n){const r=s?.call(this);a?.call(this,n),this.requestUpdate(i,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Je}static _$Ei(){if(this.hasOwnProperty(ae("elementProperties")))return;const i=Ut(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(ae("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(ae("properties"))){const e=this.properties,t=[...zt(e),...jt(e)];for(const s of t)this.createProperty(s,e[s])}const i=this[Symbol.metadata];if(i!==null){const e=litPropertyMetadata.get(i);if(e!==void 0)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){const e=[];if(Array.isArray(i)){const t=new Set(i.flat(1/0).reverse());for(const s of t)e.unshift(We(s))}else i!==void 0&&e.push(We(i));return e}static _$Eu(i,e){const t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){const i=new Map,e=this.constructor.elementProperties;for(const t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){const i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Nt(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){const t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){const a=(t.converter?.toAttribute!==void 0?t.converter:ve).toAttribute(e,t.type);this._$Em=i,a==null?this.removeAttribute(s):this.setAttribute(s,a),this._$Em=null}}_$AK(i,e){const t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){const a=t.getPropertyOptions(s),n=typeof a.converter=="function"?{fromAttribute:a.converter}:a.converter?.fromAttribute!==void 0?a.converter:ve;this._$Em=s;const r=n.fromAttribute(e,a.type);this[s]=r??this._$Ej?.get(s)??r,this._$Em=null}}requestUpdate(i,e,t,s=!1,a){if(i!==void 0){const n=this.constructor;if(s===!1&&(a=this[i]),t??=n.getPropertyOptions(i),!((t.hasChanged??Ce)(a,e)||t.useDefault&&t.reflect&&a===this._$Ej?.get(i)&&!this.hasAttribute(n._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:a},n){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,n??e??this[i]),a!==!0||n!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[s,a]of this._$Ep)this[s]=a;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[s,a]of t){const{wrapped:n}=a,r=this[s];n!==!0||this._$AL.has(s)||r===void 0||this.C(s,void 0,a,r)}}let i=!1;const e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};W.elementStyles=[],W.shadowRootOptions={mode:"open"},W[ae("elementProperties")]=new Map,W[ae("finalized")]=new Map,Rt?.({ReactiveElement:W}),(_e.reactiveElementVersions??=[]).push("2.1.2");const Te=globalThis,Ye=i=>i,ye=Te.trustedTypes,Qe=ye?ye.createPolicy("lit-html",{createHTML:i=>i}):void 0,et="$lit$",z=`lit$${Math.random().toFixed(9).slice(2)}$`,tt="?"+z,Vt=`<${tt}>`,R=document,ne=()=>R.createComment(""),re=i=>i===null||typeof i!="object"&&typeof i!="function",Ee=Array.isArray,qt=i=>Ee(i)||typeof i?.[Symbol.iterator]=="function",Le=`[ 	
\f\r]`,oe=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,st=/-->/g,it=/>/g,V=RegExp(`>|${Le}(?:([^\\s"'>=/]+)(${Le}*=${Le}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),at=/'/g,nt=/"/g,rt=/^(?:script|style|textarea|title)$/i,Gt=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),l=Gt(1),X=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),ot=new WeakMap,q=R.createTreeWalker(R,129);function lt(i,e){if(!Ee(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Qe!==void 0?Qe.createHTML(e):e}const Bt=(i,e)=>{const t=i.length-1,s=[];let a,n=e===2?"<svg>":e===3?"<math>":"",r=oe;for(let o=0;o<t;o++){const d=i[o];let h,u,g=-1,w=0;for(;w<d.length&&(r.lastIndex=w,u=r.exec(d),u!==null);)w=r.lastIndex,r===oe?u[1]==="!--"?r=st:u[1]!==void 0?r=it:u[2]!==void 0?(rt.test(u[2])&&(a=RegExp("</"+u[2],"g")),r=V):u[3]!==void 0&&(r=V):r===V?u[0]===">"?(r=a??oe,g=-1):u[1]===void 0?g=-2:(g=r.lastIndex-u[2].length,h=u[1],r=u[3]===void 0?V:u[3]==='"'?nt:at):r===nt||r===at?r=V:r===st||r===it?r=oe:(r=V,a=void 0);const v=r===V&&i[o+1].startsWith("/>")?" ":"";n+=r===oe?d+Vt:g>=0?(s.push(h),d.slice(0,g)+et+d.slice(g)+z+v):d+z+(g===-2?o:v)}return[lt(i,n+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]};class ge{constructor({strings:e,_$litType$:t},s){let a;this.parts=[];let n=0,r=0;const o=e.length-1,d=this.parts,[h,u]=Bt(e,t);if(this.el=ge.createElement(h,s),q.currentNode=this.el.content,t===2||t===3){const g=this.el.content.firstChild;g.replaceWith(...g.childNodes)}for(;(a=q.nextNode())!==null&&d.length<o;){if(a.nodeType===1){if(a.hasAttributes())for(const g of a.getAttributeNames())if(g.endsWith(et)){const w=u[r++],v=a.getAttribute(g).split(z),fe=/([.?@])?(.*)/.exec(w);d.push({type:1,index:n,name:fe[2],strings:v,ctor:fe[1]==="."?Ft:fe[1]==="?"?Wt:fe[1]==="@"?Xt:$e}),a.removeAttribute(g)}else g.startsWith(z)&&(d.push({type:6,index:n}),a.removeAttribute(g));if(rt.test(a.tagName)){const g=a.textContent.split(z),w=g.length-1;if(w>0){a.textContent=ye?ye.emptyScript:"";for(let v=0;v<w;v++)a.append(g[v],ne()),q.nextNode(),d.push({type:2,index:++n});a.append(g[w],ne())}}}else if(a.nodeType===8)if(a.data===tt)d.push({type:2,index:n});else{let g=-1;for(;(g=a.data.indexOf(z,g+1))!==-1;)d.push({type:7,index:n}),g+=z.length-1}n++}}static createElement(e,t){const s=R.createElement("template");return s.innerHTML=e,s}}function J(i,e,t=i,s){if(e===X)return e;let a=s!==void 0?t._$Co?.[s]:t._$Cl;const n=re(e)?void 0:e._$litDirective$;return a?.constructor!==n&&(a?._$AO?.(!1),n===void 0?a=void 0:(a=new n(i),a._$AT(i,t,s)),s!==void 0?(t._$Co??=[])[s]=a:t._$Cl=a),a!==void 0&&(e=J(i,a._$AS(i,e.values),a,s)),e}class Zt{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,a=(e?.creationScope??R).importNode(t,!0);q.currentNode=a;let n=q.nextNode(),r=0,o=0,d=s[0];for(;d!==void 0;){if(r===d.index){let h;d.type===2?h=new me(n,n.nextSibling,this,e):d.type===1?h=new d.ctor(n,d.name,d.strings,this,e):d.type===6&&(h=new Jt(n,this,e)),this._$AV.push(h),d=s[++o]}r!==d?.index&&(n=q.nextNode(),r++)}return q.currentNode=R,a}p(e){let t=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class me{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,a){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=a,this._$Cv=a?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=J(this,e,t),re(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==X&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):qt(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&re(this._$AH)?this._$AA.nextSibling.data=e:this.T(R.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,a=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=ge.createElement(lt(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===a)this._$AH.p(t);else{const n=new Zt(a,this),r=n.u(this.options);n.p(t),this.T(r),this._$AH=n}}_$AC(e){let t=ot.get(e.strings);return t===void 0&&ot.set(e.strings,t=new ge(e)),t}k(e){Ee(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,a=0;for(const n of e)a===t.length?t.push(s=new me(this.O(ne()),this.O(ne()),this,this.options)):s=t[a],s._$AI(n),a++;a<t.length&&(this._$AR(s&&s._$AB.nextSibling,a),t.length=a)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const s=Ye(e).nextSibling;Ye(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}}class $e{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,a,n){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=a,this.options=n,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(e,t=this,s,a){const n=this.strings;let r=!1;if(n===void 0)e=J(this,e,t,0),r=!re(e)||e!==this._$AH&&e!==X,r&&(this._$AH=e);else{const o=e;let d,h;for(e=n[0],d=0;d<n.length-1;d++)h=J(this,o[s+d],t,d),h===X&&(h=this._$AH[d]),r||=!re(h)||h!==this._$AH[d],h===c?e=c:e!==c&&(e+=(h??"")+n[d+1]),this._$AH[d]=h}r&&!a&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Ft extends $e{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}}class Wt extends $e{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}}class Xt extends $e{constructor(e,t,s,a,n){super(e,t,s,a,n),this.type=5}_$AI(e,t=this){if((e=J(this,e,t,0)??c)===X)return;const s=this._$AH,a=e===c&&s!==c||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,n=e!==c&&(s===c||a);a&&this.element.removeEventListener(this.name,this,s),n&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class Jt{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){J(this,e)}}const Yt=Te.litHtmlPolyfillSupport;Yt?.(ge,me),(Te.litHtmlVersions??=[]).push("3.3.3");const Qt=(i,e,t)=>{const s=t?.renderBefore??e;let a=s._$litPart$;if(a===void 0){const n=t?.renderBefore??null;s._$litPart$=a=new me(e.insertBefore(ne(),n),n,void 0,t??{})}return a._$AI(i),a},Oe=globalThis;class M extends W{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const e=super.createRenderRoot();return this.renderOptions.renderBefore??=e.firstChild,e}update(e){const t=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(e),this._$Do=Qt(t,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return X}}M._$litElement$=!0,M.finalized=!0,Oe.litElementHydrateSupport?.({LitElement:M});const es=Oe.litElementPolyfillSupport;es?.({LitElement:M}),(Oe.litElementVersions??=[]).push("4.2.2");const ts={attribute:!0,type:String,converter:ve,reflect:!1,hasChanged:Ce},ss=(i=ts,e,t)=>{const{kind:s,metadata:a}=t;let n=globalThis.litPropertyMetadata.get(a);if(n===void 0&&globalThis.litPropertyMetadata.set(a,n=new Map),s==="setter"&&((i=Object.create(i)).wrapped=!0),n.set(t.name,i),s==="accessor"){const{name:r}=t;return{set(o){const d=e.get.call(this);e.set.call(this,o),this.requestUpdate(r,d,i,!0,o)},init(o){return o!==void 0&&this.C(r,void 0,i,o),o}}}if(s==="setter"){const{name:r}=t;return function(o){const d=this[r];e.call(this,o),this.requestUpdate(r,d,i,!0,o)}}throw Error("Unsupported decorator location: "+s)};function p(i){return(e,t)=>typeof t=="object"?ss(i,e,t):((s,a,n)=>{const r=a.hasOwnProperty(n);return a.constructor.createProperty(n,s),r?Object.getOwnPropertyDescriptor(a,n):void 0})(i,e,t)}function m(i){return p({...i,state:!0,attribute:!1})}const j="keyframe_lights",is=i=>i.connection.sendMessagePromise({type:`${j}/config`}),as=i=>i.connection.sendMessagePromise({type:`${j}/lights`}),ns=(i,e)=>i.connection.sendMessagePromise({type:`${j}/validate`,group:e}),rs=(i,e)=>i.connection.sendMessagePromise({type:`${j}/group/save`,group:e}),os=(i,e)=>i.connection.sendMessagePromise({type:`${j}/group/delete`,group_id:e}),ls=(i,e,t,s,a=5)=>i.connection.sendMessagePromise({type:`${j}/evaluate`,group:e,timeline_id:t,date:s,step_minutes:a}),ds=(i,e)=>i.connection.sendMessagePromise({type:`${j}/capture`,entity_ids:e}),cs=(i,e)=>i.connection.subscribeMessage(e,{type:`${j}/status/subscribe`});function dt(i){if(i&&typeof i=="object"&&"code"in i){const e=i.code;return typeof e=="string"?e:e!=null?String(e):void 0}}function Y(i){return i&&typeof i=="object"&&"message"in i&&typeof i.message=="string"?i.message:typeof i=="string"?i:"Unknown error"}function O(){const i=new Uint8Array(10);(globalThis.crypto??window.crypto).getRandomValues(i);const e="abcdefghijklmnopqrstuvwxyz0123456789";let t=e[i[0]%26];for(let s=1;s<i.length;s++)t+=e[i[s]%e.length];return t}const Ie=i=>structuredClone(i);function ke(i,e){const t=Ie(i);return e(t),t}function ct(i,e){let t;const s=(...a)=>{window.clearTimeout(t),t=window.setTimeout(()=>i(...a),e)};return s.cancel=()=>window.clearTimeout(t),s}function b(i,e,t){i.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}const C=1440;function U(i){if(!i)return null;const e=/^(\d{1,2}):(\d{2})/.exec(i);return e?Number(e[1])*60+Number(e[2]):null}function le(i){const e=(Math.round(i)%C+C)%C;return`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`}function hs(i){if(!i)return"";const e=i>0?"+":"\u2212",t=Math.abs(Math.round(i)),s=Math.floor(t/60),a=t%60;return` ${e} ${s?`${s} h`:""}${s&&a?" ":""}${a?`${a} min`:""}`}function ps(i){const e=new Date;try{const t=new Intl.DateTimeFormat("en-CA",{timeZone:i,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(e),s=a=>t.find(n=>n.type===a)?.value??"00";return{date:`${s("year")}-${s("month")}-${s("day")}`,minute:Number(s("hour"))*60+Number(s("minute"))}}catch{const t=s=>String(s).padStart(2,"0");return{date:`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`,minute:e.getHours()*60+e.getMinutes()}}}const ht=i=>String(i).padStart(2,"0");function us(i,e){const t=new Date(Date.UTC(i,0,e));return`${t.getUTCFullYear()}-${ht(t.getUTCMonth()+1)}-${ht(t.getUTCDate())}`}function gs(i){const[e,t,s]=i.split("-").map(Number);return Math.round((Date.UTC(e,t-1,s)-Date.UTC(e,0,1))/864e5)+1}function ms(i){return i%4===0&&i%100!==0||i%400===0?366:365}function pt(i){const[e,t,s]=i.split("-").map(Number);return(new Date(Date.UTC(e,t-1,s)).getUTCDay()+6)%7}function Ne(i,e){const[t,s,a]=i.split("-").map(Number);try{return new Intl.DateTimeFormat(e||void 0,{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(t,s-1,a)))}catch{return i}}const ut=["Mo","Tu","We","Th","Fr","Sa","Su"],Q=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],He={enforce:{label:"Enforce",help:"Put the light back on the Timeline after a Manual Change."},hold_light:{label:"Hold Light",help:"Put only the changed light on Manual Hold."},hold_group:{label:"Hold Group",help:"Put the whole Light Group on Manual Hold."}},Pe={dawn:"Dawn",sunrise:"Sunrise",noon:"Solar noon",sunset:"Sunset",dusk:"Dusk",elevation:"Sun elevation"},gt={linear:"Linear",ease_in:"Ease in",ease_out:"Ease out",ease_in_out:"Ease in-out"};function De([i,e,t]){return`#${[i,e,t].map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}`}function fs(i){const e=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(i.trim());return e?[parseInt(e[1],16),parseInt(e[2],16),parseInt(e[3],16)]:[255,255,255]}function mt(i){const e=Math.max(1e3,Math.min(4e4,i))/100;let t,s,a;e<=66?(t=255,s=99.4708025861*Math.log(e)-161.1195681661,a=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),s=288.1221695283*Math.pow(e-60,-.0755148492),a=255);const n=r=>Math.max(0,Math.min(255,Math.round(r)));return[n(t),n(s),n(a)]}const ee=i=>`rgb(${i[0]}, ${i[1]}, ${i[2]})`,bs={brightness:!0,color_temp:!1,color:!1,min_kelvin:null,max_kelvin:null},ze=2e3,je=6500;function de(){return{on:null,brightness:null,color_temp_kelvin:null,rgb_color:null}}function Ue(i,e){return e.find(t=>t.entity_id===i)?.capabilities??bs}function _s(i){if(!i.length)return{brightness:!0,color_temp:!0,color:!0,min_kelvin:ze,max_kelvin:je};const e=i.filter(a=>a.color_temp),t=e.map(a=>a.min_kelvin??ze),s=e.map(a=>a.max_kelvin??je);return{brightness:i.some(a=>a.brightness),color_temp:e.length>0,color:i.some(a=>a.color),min_kelvin:e.length?Math.min(...t):null,max_kelvin:e.length?Math.max(...s):null}}function ft(i,e){const t=i??de();if(!e)return{...t};const s=e.color_temp_kelvin!==null||e.rgb_color!==null;return{on:e.on??t.on,brightness:e.brightness??t.brightness,color_temp_kelvin:s?e.color_temp_kelvin:t.color_temp_kelvin,rgb_color:s?e.rgb_color:t.rgb_color}}function vs(i,e){return{...i,brightness:e.brightness?i.brightness:null,color_temp_kelvin:e.color_temp?i.color_temp_kelvin:null,rgb_color:e.color?i.rgb_color:null}}function Ke(i,e){if(i.on===!1||i.brightness===0)return null;let t=[255,244,229];i.rgb_color&&(!e||e.color)?t=i.rgb_color:i.color_temp_kelvin&&(!e||e.color_temp)&&(t=mt(i.color_temp_kelvin));const s=.25+.75*((i.brightness??100)/100);return t.map(a=>Math.round(a*s))}function bt(i){if(i.on===!1)return"Off";const e=[];return i.brightness!==null&&e.push(`${Math.round(i.brightness)}%`),i.color_temp_kelvin!==null&&e.push(`${i.color_temp_kelvin} K`),i.rgb_color&&e.push(De(i.rgb_color)),e.length?e.join(" \xB7 "):i.on===!0?"On":"\u2014"}function Re(i){if(i.kind==="clock")return i.clock_time??"--:--";const e=i.sun;if(!e)return"Sun Event";let t=Pe[e.event]??e.event;return e.event==="elevation"&&(t=`Sun at ${e.elevation??0}\xB0 ${e.direction==="setting"?"setting":"rising"}`),t+hs(e.offset_minutes)}function _t(i,e){if(!e)return null;for(const t of Object.values(i.timelines)){const s=t.keyframes.find(a=>a.id===e);if(s)return{timeline:t,keyframe:s}}return null}function Ve(i,e){return e&&i.scenes[e]?.name||"Unknown Scene"}const _=i=>i.severity==="error",ys=i=>i.some(_);function H(i,e){customElements.get(i)||customElements.define(i,e)}function vt(i,e){return new Promise(t=>b(i,"kl-confirm",{...e,resolve:t}))}function yt(i,e,t="info"){b(i,"kl-toast",{message:e,kind:t})}function $t(){return{kind:"blend",fade_minutes:10,easing:{preset:"linear",bezier:null}}}function $s(i){return{id:O(),name:i,default:{on:!0,brightness:80,color_temp_kelvin:null,rgb_color:null},lights:{}}}function qe(){return{event:"sunset",elevation:null,direction:null,offset_minutes:0,compression:100,clamp:null}}function xe(i,e){return{id:O(),scene_id:i,kind:"clock",clock_time:e,sun:null,transition:$t(),auto_on:!1,reset_dimmer:!1}}function ks(i){return{id:O(),scene_id:i,kind:"solar",clock_time:null,sun:qe(),transition:$t(),auto_on:!1,reset_dimmer:!1}}function kt(i,e){return{id:O(),name:i,weekdays:e,keyframes:[]}}function xs(i){const e={id:O(),name:"Day",default:{on:!0,brightness:100,color_temp_kelvin:4e3,rgb_color:null},lights:{}},t={id:O(),name:"Evening",default:{on:!0,brightness:45,color_temp_kelvin:2700,rgb_color:null},lights:{}},s=kt("Every day",[0,1,2,3,4,5,6]);return s.keyframes=[xe(e.id,"07:00"),xe(t.id,"20:00")],{id:O(),name:i,lights:[],hold_policy:"hold_group",boost_color:"timeline",update_interval_s:30,scenes:{[e.id]:e,[t.id]:t},timelines:{[s.id]:s},dimmer_responses:{},light_options:{}}}const ws="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",Ss="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",ce="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",As="M19,13H5V11H19V13Z",he="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",xt="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z",Ms="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",I="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",P="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",Cs="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z",Ts="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",Es="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",Ls="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z";function f(i,e=24){return l`<svg class="icon" viewBox="0 0 24 24" width=${e} height=${e} aria-hidden="true" focusable="false"><path fill="currentColor" d=${i}></path></svg>`}const D=L`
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
`;var Os=Object.defineProperty,Ge=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Os(e,t,a),a};const wt=class extends M{constructor(){super(...arguments),this.lights=[],this.status={}}render(){const e=Object.values(this.config?.groups??{}),t=this.lights.filter(s=>!s.group_id).length;return l`
      <div class="head row">
        <div class="stack-tight">
          <h2>Light Groups</h2>
          <span class="muted small">
            ${e.length} Light Group${e.length===1?"":"s"} · ${t} light${t===1?"":"s"} not in a group
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn primary" @click=${()=>b(this,"create-group")}>${f(ce,18)} New Light Group</button>
      </div>
      ${e.length?l`<ul class="grid" role="list">${e.map(s=>this._renderGroup(s,this.status[s.id]))}</ul>`:l`<div class="card empty">
            <h3>No Light Groups yet</h3>
            <p>A Light Group is a set of lights (typically one room) that share Scenes, Timelines and a dimmer.</p>
            <button class="btn primary" @click=${()=>b(this,"create-group")}>${f(ce,18)} Create your first Light Group</button>
          </div>`}
    `}_renderGroup(e,t){const s=t?.active_timeline_id?e.timelines[t.active_timeline_id]:void 0,a=_t(e,t?.previous_keyframe_id),n=_t(e,t?.next_keyframe_id),r=t?.manual_hold?.lights??[],o=e.lights.map(d=>this.lights.find(h=>h.entity_id===d)?.name??d);return l`
      <li class="card group">
        <button class="open" @click=${()=>b(this,"open-group",e.id)} aria-label="Edit ${e.name}">
          <div class="row top">
            <h3 class="name">${e.name}</h3>
            <span class="spacer"></span>
            ${f(Ms)}
          </div>
          <div class="row badges">
            ${t?l`
                  <span class="badge ${t.is_on?"on":""}">
                    ${t.is_on?`On${t.displayed_brightness!=null?` \xB7 ${Math.round(t.displayed_brightness)}%`:""}`:"Off"}
                  </span>
                  ${t.paused?l`<span class="badge warn">Timeline Pause</span>`:c}
                  ${t.manual_hold?.group?l`<span class="badge warn">Manual Hold</span>`:r.length?l`<span class="badge warn">Manual Hold · ${r.length} light${r.length===1?"":"s"}</span>`:c}
                  ${t.previewing?l`<span class="badge primary">Preview</span>`:c}
                `:l`<span class="badge">No status</span>`}
          </div>
          ${t?l`<div class="now small">
                ${a?l`<div><span class="muted">Now:</span> ${Ve(e,a.keyframe.scene_id)}
                      <span class="muted">(since ${Re(a.keyframe)})</span></div>`:c}
                ${n?l`<div><span class="muted">Next:</span> ${Ve(e,n.keyframe.scene_id)}
                      <span class="muted">at ${Re(n.keyframe)}</span></div>`:c}
                ${s?l`<div class="muted">Active Timeline: ${s.name}</div>`:c}
              </div>`:c}
          <div class="muted small members">
            ${o.length?o.join(", "):"No lights yet"}
          </div>
        </button>
        <div class="row foot">
          <span class="muted small">${Object.keys(e.scenes).length} Scenes · ${Object.keys(e.timelines).length} Timelines</span>
          <span class="spacer"></span>
          <button class="icon-btn danger" @click=${()=>b(this,"delete-group",e.id)} aria-label="Delete ${e.name}" title="Delete">
            ${f(he,20)}
          </button>
        </div>
      </li>
    `}};wt.styles=[D,L`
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
    `];let we=wt;Ge([p({attribute:!1})],we.prototype,"config"),Ge([p({attribute:!1})],we.prototype,"lights"),Ge([p({attribute:!1})],we.prototype,"status"),H("kl-groups-view",we);var Is=Object.defineProperty,te=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Is(e,t,a),a};function Ns(i){const e=[];return i.brightness&&e.push("brightness"),i.color_temp&&e.push(`white ${i.min_kelvin??"?"}\u2013${i.max_kelvin??"?"} K`),i.color&&e.push("colour"),e.length?e.join(" \xB7 "):"on/off only"}const St=class extends M{constructor(){super(...arguments),this.lights=[],this.issues=[],this.isNew=!1,this._filter=""}_change(e){b(this,"group-changed",ke(this.group,e))}_toggleLight(e,t){this._change(s=>{t&&!s.lights.includes(e)&&s.lights.push(e),t||(s.lights=s.lights.filter(a=>a!==e))})}render(){const e=this.group,t=this._filter.trim().toLowerCase(),s=new Set(this.lights.map(o=>o.entity_id)),a=e.lights.filter(o=>!s.has(o)),n=this.lights.filter(o=>!t||o.name.toLowerCase().includes(t)||o.entity_id.includes(t)).sort((o,d)=>{const h=e.lights.includes(o.entity_id)?0:1,u=e.lights.includes(d.entity_id)?0:1;return h-u||o.name.localeCompare(d.name)}),r=!e.name.trim();return l`
      <div class="layout">
        <section class="card stack">
          <h3>Light Group</h3>
          <label class="field">
            <span class="label">Name</span>
            <input
              type="text"
              .value=${e.name}
              aria-invalid=${r}
              @input=${o=>this._change(d=>d.name=o.target.value)}
            />
            ${r?l`<span class="small err">A name is required.</span>`:c}
          </label>
          ${this.issues.length?l`<div class="stack-s">
                ${this.issues.map(o=>l`<div class="issue ${_(o)?"error":"warning"}">
                    ${f(_(o)?P:I,18)}<span>${o.message}</span>
                  </div>`)}
              </div>`:c}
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
            ${n.map(o=>{const d=e.lights.includes(o.entity_id),h=o.group_id&&o.group_id!==e.id?o.group_id:null,u=h?this.savedConfig?.groups[h]?.name??"another Light Group":null,g=!!u&&!d;return l`<li>
                <label class="light ${g?"disabled":""}">
                  <input
                    type="checkbox"
                    .checked=${d}
                    ?disabled=${g}
                    @change=${w=>this._toggleLight(o.entity_id,w.target.checked)}
                  />
                  <span class="text">
                    <span class="row nm">
                      <span class="ellipsis">${o.name}</span>
                      ${o.state==="unavailable"?l`<span class="badge">unavailable</span>`:l`<span class="badge ${o.state==="on"?"on":""}">${o.state}</span>`}
                    </span>
                    <span class="small muted ellipsis">${o.entity_id} · ${Ns(o.capabilities)}</span>
                    ${u?l`<span class="small muted">In ${u}</span>`:c}
                  </span>
                </label>
              </li>`})}
            ${!n.length&&!a.length?l`<li class="empty">No lights match.</li>`:c}
          </ul>
        </section>

        <section class="card stack">
          <h3 id="hold-h">Hold Policy</h3>
          <p class="muted small">What happens after a Manual Change — a light changed by something other than Keyframe Lights.</p>
          <div role="radiogroup" aria-labelledby="hold-h" class="stack-s">
            ${Object.keys(He).map(o=>l`<label class="check">
                <input
                  type="radio"
                  name="hold"
                  .checked=${e.hold_policy===o}
                  @change=${()=>this._change(d=>d.hold_policy=o)}
                />
                <span class="text">
                  <span>${He[o].label}</span>
                  <span class="small muted">${He[o].help}</span>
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
                  @change=${o=>{const d=Math.round(Number(o.target.value));this._change(h=>h.update_interval_s=Number.isFinite(d)?Math.min(600,Math.max(5,d)):30)}}
                />
                <span class="small muted">How often the Timeline sends updated values to the lights during a Blend. Default 30 s.</span>
              </label>
            </div>
          </details>
        </section>

        ${this.isNew?c:l`<section class="card stack danger-zone">
              <h3>Delete Light Group</h3>
              <p class="muted small">Removes its Scenes, Timelines and Group Light. The lights themselves are not changed.</p>
              <div><button class="btn danger" @click=${()=>b(this,"delete-group")}>${f(he,18)} Delete Light Group</button></div>
            </section>`}
      </div>
    `}};St.styles=[D,L`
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
    `];let G=St;te([p({attribute:!1})],G.prototype,"group"),te([p({attribute:!1})],G.prototype,"savedConfig"),te([p({attribute:!1})],G.prototype,"lights"),te([p({attribute:!1})],G.prototype,"issues"),te([p({type:Boolean})],G.prototype,"isNew"),te([m()],G.prototype,"_filter"),H("kl-group-settings",G);var Hs=Object.defineProperty,Se=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Hs(e,t,a),a};let Ps=0;const At=class extends M{constructor(){super(...arguments),this.value=de(),this.base=null,this.mode="default",this._id=`lse${++Ps}`}_emit(e){const t={...this.value,...e};this.dispatchEvent(new CustomEvent("value-changed",{detail:t,bubbles:!1,composed:!1}))}get _kelvinRange(){const e=this.capabilities;return[e.min_kelvin??ze,e.max_kelvin??je]}_colorMode(){return this.value.rgb_color?"color":this.value.color_temp_kelvin!==null?"temp":this.mode==="override"?"inherit":"none"}_setColorMode(e){const[t,s]=this._kelvinRange,a=this.base?.color_temp_kelvin;e==="inherit"||e==="none"?this._emit({color_temp_kelvin:null,rgb_color:null}):e==="temp"?this._emit({rgb_color:null,color_temp_kelvin:Math.min(s,Math.max(t,this.value.color_temp_kelvin??a??2700))}):this._emit({color_temp_kelvin:null,rgb_color:this.value.rgb_color??this.base?.rgb_color??[255,160,60]})}render(){const e=this.value,t=this.capabilities,s=this.mode==="override",a=e.on??(s?this.base?.on??!0:!0),n=this._colorMode(),[r,o]=this._kelvinRange,d=e.color_temp_kelvin!==null&&!t.color_temp,h=e.rgb_color!==null&&!t.color,u=e.color_temp_kelvin??this.base?.color_temp_kelvin??Math.round((r+o)/2),g=[0,.25,.5,.75,1].map(v=>ee(mt(r+(o-r)*v))).join(", "),w=this.base?.brightness??100;return l`
      <div class="grid">
        <div class="field">
          <span class="label" id="${this._id}-p">Power</span>
          <div class="segmented" role="group" aria-labelledby="${this._id}-p">
            ${s?l`<button aria-pressed=${e.on===null} @click=${()=>this._emit({on:null})}>Scene Default</button>`:c}
            <button aria-pressed=${s?e.on===!0:e.on!==!1} @click=${()=>this._emit({on:!0})}>On</button>
            <button aria-pressed=${e.on===!1} @click=${()=>this._emit({on:!1})}>Off</button>
          </div>
        </div>

        ${a?l`
              ${t.brightness?l`<div class="field">
                    <span class="label" id="${this._id}-b">Brightness</span>
                    ${s?l`<div class="segmented" role="group" aria-labelledby="${this._id}-b">
                          <button aria-pressed=${e.brightness===null} @click=${()=>this._emit({brightness:null})}>
                            Scene Default (${Math.round(w)}%)
                          </button>
                          <button
                            aria-pressed=${e.brightness!==null}
                            @click=${()=>e.brightness===null&&this._emit({brightness:w})}
                          >
                            Custom
                          </button>
                        </div>`:c}
                    ${!s||e.brightness!==null?l`<div class="row slider-row">
                          <input
                            type="range"
                            min="1"
                            max="100"
                            step="1"
                            aria-labelledby="${this._id}-b"
                            .value=${String(e.brightness??100)}
                            @input=${v=>this._emit({brightness:Number(v.target.value)})}
                          />
                          <output>${Math.round(e.brightness??100)}%</output>
                        </div>`:c}
                  </div>`:c}

              ${t.color_temp||t.color||h||d?l`<div class="field">
                    <span class="label" id="${this._id}-c">Colour</span>
                    <div class="segmented" role="group" aria-labelledby="${this._id}-c">
                      ${s?l`<button aria-pressed=${n==="inherit"} @click=${()=>this._setColorMode("inherit")}>
                            Scene Default
                          </button>`:l`<button aria-pressed=${n==="none"} @click=${()=>this._setColorMode("none")}>Not set</button>`}
                      ${t.color_temp?l`<button aria-pressed=${n==="temp"} @click=${()=>this._setColorMode("temp")}>White</button>`:c}
                      ${t.color?l`<button aria-pressed=${n==="color"} @click=${()=>this._setColorMode("color")}>Colour</button>`:c}
                    </div>
                    ${n==="temp"&&t.color_temp?l`<div class="row slider-row">
                          <input
                            class="kelvin"
                            type="range"
                            min=${r}
                            max=${o}
                            step="50"
                            aria-label="Colour temperature in kelvin"
                            style="--track: linear-gradient(90deg, ${g})"
                            .value=${String(u)}
                            @input=${v=>this._emit({color_temp_kelvin:Number(v.target.value)})}
                          />
                          <output>${u} K</output>
                        </div>
                        <span class="small muted">${r}–${o} K</span>`:c}
                    ${n==="color"&&t.color?l`<div class="row">
                          <input
                            type="color"
                            aria-label="Colour"
                            .value=${De(e.rgb_color??[255,255,255])}
                            @input=${v=>this._emit({rgb_color:fs(v.target.value)})}
                          />
                          <code>${De(e.rgb_color??[255,255,255])}</code>
                        </div>`:c}
                    ${d||h?l`<div class="issue warning">
                          <span>
                            ${h?"A colour":"A colour temperature"} is set but not supported by
                            ${s?"this light":"any light in the group"}.
                          </span>
                          <button class="btn" @click=${()=>this._emit({color_temp_kelvin:null,rgb_color:null})}>Clear</button>
                        </div>`:c}
                  </div>`:c}
            `:l`<p class="muted small">Off in this Scene — a Transition into it dims this light all the way to off.</p>`}
      </div>
    `}};At.styles=[D,L`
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
    `];let pe=At;Se([p({attribute:!1})],pe.prototype,"value"),Se([p({attribute:!1})],pe.prototype,"capabilities"),Se([p({attribute:!1})],pe.prototype,"base"),Se([p()],pe.prototype,"mode"),H("kl-light-setting-editor",pe);var Ds=Object.defineProperty,se=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Ds(e,t,a),a};const Mt=class extends M{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedSceneId=null,this._capturing=!1}get _scene(){const e=this.group.scenes;return this.selectedSceneId&&e[this.selectedSceneId]||Object.values(e)[0]}_select(e){b(this,"selection-changed",{sceneId:e})}_change(e){b(this,"group-changed",ke(this.group,e))}_changeScene(e,t){this._change(s=>t(s.scenes[e]))}_usage(e){return Object.values(this.group.timelines).reduce((t,s)=>t+s.keyframes.filter(a=>a.scene_id===e).length,0)}_add(){const e=new Set(Object.values(this.group.scenes).map(a=>a.name));let t="New Scene";for(let a=2;e.has(t);a++)t=`New Scene ${a}`;const s=$s(t);this._change(a=>a.scenes[s.id]=s),this._select(s.id)}_duplicate(e){const t={...structuredClone(e),id:O(),name:`${e.name} (copy)`};this._change(s=>s.scenes[t.id]=t),this._select(t.id)}async _delete(e){const t=this._usage(e.id);await vt(this,{heading:`Delete Scene \u201C${e.name}\u201D?`,message:t?`It is used by ${t} keyframe${t===1?"":"s"}; ${t===1?"it":"they"} will need another Scene before you can save.`:"It is not used by any keyframe.",confirmLabel:"Delete",danger:!0})&&(this._change(s=>delete s.scenes[e.id]),this._select(null))}async _capture(e){if(!(!this.hass||!this.group.lights.length)){this._capturing=!0;try{const t=await ds(this.hass,this.group.lights),s=Object.entries(t.lights??{});this._changeScene(e.id,a=>{for(const[n,r]of s)a.lights[n]=r}),yt(this,`Captured ${s.length} light${s.length===1?"":"s"} into \u201C${e.name}\u201D`)}catch(t){yt(this,`Capture failed: ${Y(t)}`,"error")}finally{this._capturing=!1}}}render(){const e=Object.values(this.group.scenes),t=this._scene;return l`
      <div class="layout">
        <section class="card list">
          <div class="row list-head">
            <h3>Scenes</h3>
            <span class="spacer"></span>
            <button class="btn" @click=${this._add}>${f(ce,18)} New Scene</button>
          </div>
          ${e.length?l`<ul role="listbox" aria-label="Scenes">
                ${e.map(s=>{const a=this.issues.filter(r=>r.scene_id===s.id),n=this._usage(s.id);return l`<li>
                    <button
                      role="option"
                      aria-selected=${s.id===t?.id}
                      class="scene-item"
                      @click=${()=>this._select(s.id)}
                    >
                      <span class="swatches" aria-hidden="true">${this._swatches(s)}</span>
                      <span class="scene-text">
                        <span class="scene-name">${s.name||"Unnamed Scene"}</span>
                        <span class="small muted">${n?`${n} keyframe${n===1?"":"s"}`:"Not used"}</span>
                      </span>
                      ${a.length?l`<span class="icon-wrap ${a.some(_)?"error":"warning"}">
                            ${f(a.some(_)?P:I,18)}
                          </span>`:c}
                    </button>
                  </li>`})}
              </ul>`:l`<div class="empty">No Scenes yet.</div>`}
        </section>
        ${t?this._renderScene(t):l`<section class="card empty">Create a Scene to give your lights values.</section>`}
      </div>
    `}_swatches(e){const t=this.group.lights.slice(0,6);if(!t.length){const s=Ke(e.default??de());return l`<span class="swatch ${s?"":"off"}" style=${s?`background:${ee(s)}`:""}></span>`}return t.map(s=>{const a=Ue(s,this.lights),n=Ke(ft(e.default,e.lights[s]),a);return l`<span class="swatch ${n?"":"off"}" style=${n?`background:${ee(n)}`:""}></span>`})}_renderScene(e){const t=this.group.lights.map(n=>Ue(n,this.lights)),s=_s(t),a=this.issues.filter(n=>n.scene_id===e.id);return l`
      <div class="stack detail">
        <section class="card stack">
          <div class="row">
            <label class="field grow">
              <span class="label">Scene name</span>
              <input
                type="text"
                .value=${e.name}
                @input=${n=>this._changeScene(e.id,r=>r.name=n.target.value)}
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
              ${f(Cs,18)} ${this._capturing?"Capturing\u2026":"Capture"}
            </button>
            <button class="btn" @click=${()=>this._duplicate(e)}>${f(xt,18)} Duplicate</button>
            <span class="spacer"></span>
            <button class="btn danger" @click=${()=>this._delete(e)}>${f(he,18)} Delete</button>
          </div>
          ${a.map(n=>l`<div class="issue ${_(n)?"error":"warning"}">
              ${f(_(n)?P:I,18)}<span>${n.message}</span>
            </div>`)}
        </section>

        <section class="card stack">
          <div>
            <h3>Scene Default</h3>
            <p class="muted small">Applies to all lights in the Scene; a light’s own Light Setting overrides it.</p>
          </div>
          <kl-light-setting-editor
            mode="default"
            .value=${e.default??{...de(),on:!0}}
            .capabilities=${s}
            @value-changed=${n=>this._changeScene(e.id,r=>r.default=n.detail)}
          ></kl-light-setting-editor>
        </section>

        <section class="card stack">
          <h3>Light Settings</h3>
          ${this.group.lights.length?l`<ul class="lights" role="list">
                ${this.group.lights.map(n=>this._renderLight(e,n))}
              </ul>`:l`<p class="muted">Add lights to this Light Group in Settings.</p>`}
        </section>
      </div>
    `}_renderLight(e,t){const s=this.lights.find(h=>h.entity_id===t),a=Ue(t,this.lights),n=e.lights[t],r=vs(ft(e.default,n),a),o=Ke(r,a),d=this.issues.filter(h=>h.scene_id===e.id&&h.entity_id===t);return l`<li class="light">
      <div class="row light-head">
        <span class="swatch ${o?"":"off"}" style=${o?`background:${ee(o)}`:""} aria-hidden="true"></span>
        <span class="light-text">
          <span class="light-name">${s?.name??t}</span>
          <span class="small muted">${n?"Own Light Setting":"Scene Default"} · ${bt(r)}</span>
        </span>
        <span class="spacer"></span>
        ${n?l`<button
              class="btn"
              @click=${()=>this._changeScene(e.id,h=>delete h.lights[t])}
              aria-label="Use Scene Default for ${s?.name??t}"
            >
              Use Scene Default
            </button>`:l`<button
              class="btn"
              @click=${()=>this._changeScene(e.id,h=>h.lights[t]=de())}
              aria-label="Customise ${s?.name??t}"
            >
              Customise
            </button>`}
      </div>
      ${d.map(h=>l`<div class="issue ${_(h)?"error":"warning"}">
          ${f(_(h)?P:I,18)}<span>${h.message}</span>
        </div>`)}
      ${n?l`<kl-light-setting-editor
            class="override"
            mode="override"
            .value=${n}
            .base=${e.default}
            .capabilities=${a}
            @value-changed=${h=>this._changeScene(e.id,u=>u.lights[t]=h.detail)}
          ></kl-light-setting-editor>`:c}
    </li>`}};Mt.styles=[D,L`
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
      .override {
        padding: 12px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 50%, transparent);
      }
    `];let B=Mt;se([p({attribute:!1})],B.prototype,"hass"),se([p({attribute:!1})],B.prototype,"group"),se([p({attribute:!1})],B.prototype,"lights"),se([p({attribute:!1})],B.prototype,"issues"),se([p({attribute:!1})],B.prototype,"selectedSceneId"),se([m()],B.prototype,"_capturing"),H("kl-scene-library",B);var zs=Object.defineProperty,ie=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&zs(e,t,a),a};const Ct=class extends M{constructor(){super(...arguments),this.resolved=null,this.issues=[],this.dateLabel="",this.index=0}_change(e,t=!1){b(this,"keyframe-changed",{keyframe:ke(this.keyframe,e),reorder:t})}_changeSun(e,t=!0){this._change(s=>{s.sun=s.sun??qe(),e(s.sun)},t)}_setKind(e){e!==this.keyframe.kind&&this._change(t=>{t.kind=e,e==="clock"?(t.clock_time=this.resolved?.at??"12:00",t.sun=null):(t.clock_time=null,t.sun=qe())},!0)}_num(e,t){const s=Number(e.target.value);return Number.isFinite(s)?s:t}render(){const e=this.keyframe,t=e.sun,s=Object.values(this.group.scenes),a=!!this.group.scenes[e.scene_id],n=this.resolved;return l`
      <div class="head row">
        <div class="title">
          <h3>${e.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${this.index+1}</h3>
          <span class="muted small">
            ${n?l`At <strong>${n.at}</strong>${this.dateLabel?` on ${this.dateLabel}`:""}`:"Not placed yet"}
            ${n&&n.span.earliest!==n.span.latest?l` · Yearly Span ${n.span.earliest}–${n.span.latest}`:c}
            ${n?.pinned?l` · <span class="pinned">Pinned</span>`:c}
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn danger" @click=${()=>b(this,"delete-keyframe",e.id)}>${f(he,18)} Delete</button>
      </div>

      ${this.issues.length?l`<div class="issues">
            ${this.issues.map(r=>l`<div class="issue ${_(r)?"error":"warning"}">
                ${f(_(r)?P:I,18)}<span>${r.message}</span>
              </div>`)}
          </div>`:c}
      ${n?.pinned?l`<div class="issue warning">
            ${f(I,18)}
            <span>Pinning is holding this keyframe next to its neighbour because their Yearly Spans overlap. Adjust Compression or the Clamp Window to fix the Timeline.</span>
          </div>`:c}

      <div class="grid">
        <fieldset class="stack">
          <legend>Anchor</legend>
          <div class="segmented" role="group" aria-label="Keyframe kind">
            <button aria-pressed=${e.kind==="clock"} @click=${()=>this._setKind("clock")}>Clock</button>
            <button aria-pressed=${e.kind==="solar"} @click=${()=>this._setKind("solar")}>Solar</button>
          </div>

          ${e.kind==="clock"?l`<label class="field">
                <span class="label">Time</span>
                <input
                  type="time"
                  step="60"
                  required
                  .value=${e.clock_time??""}
                  aria-invalid=${!e.clock_time}
                  @change=${r=>{const o=r.target.value;o&&this._change(d=>d.clock_time=o.slice(0,5),!0)}}
                />
              </label>`:t?this._renderSun(t):c}
        </fieldset>

        <fieldset class="stack">
          <legend>Scene</legend>
          <div class="row nowrap">
            <select
              aria-label="Scene"
              aria-invalid=${!a}
              @change=${r=>this._change(o=>o.scene_id=r.target.value)}
            >
              ${a?c:l`<option value="" selected disabled>Unknown Scene</option>`}
              ${s.map(r=>l`<option value=${r.id} ?selected=${r.id===e.scene_id}>${r.name}</option>`)}
            </select>
            <button
              class="icon-btn"
              title="Edit Scene"
              aria-label="Edit Scene"
              ?disabled=${!a}
              @click=${()=>b(this,"edit-scene",e.scene_id)}
            >
              ${f(Ts,20)}
            </button>
          </div>

          <span class="label" id="tr-l">Transition</span>
          <div class="segmented" role="group" aria-labelledby="tr-l">
            ${["blend","fade"].map(r=>l`<button
                aria-pressed=${e.transition.kind===r}
                @click=${()=>this._change(o=>o.transition.kind=r)}
              >
                ${r==="blend"?"Blend":"Fade"}
              </button>`)}
          </div>
          <span class="small muted">
            ${e.transition.kind==="blend"?"Moves continuously from the previous keyframe\u2019s Scene across the whole gap.":"Holds the previous Scene, then changes over a short time ending at this keyframe."}
          </span>
          ${e.transition.kind==="fade"?l`<label class="field">
                <span class="label">Fade (minutes)</span>
                <input
                  type="number"
                  min="0.5"
                  max="720"
                  step="0.5"
                  .value=${String(e.transition.fade_minutes)}
                  @change=${r=>this._change(o=>o.transition.fade_minutes=Math.max(.5,this._num(r,o.transition.fade_minutes)))}
                />
              </label>`:c}
          <label class="field">
            <span class="label">Easing Curve</span>
            <select
              @change=${r=>this._change(o=>{o.transition.easing={preset:r.target.value,bezier:null}})}
            >
              ${e.transition.easing.bezier?l`<option selected disabled>Custom (${e.transition.easing.bezier.join(", ")})</option>`:c}
              ${Object.keys(gt).map(r=>l`<option value=${r} ?selected=${!e.transition.easing.bezier&&e.transition.easing.preset===r}>
                  ${gt[r]}
                </option>`)}
            </select>
          </label>
        </fieldset>

        <fieldset class="stack">
          <legend>Power</legend>
          <label class="check">
            <input type="checkbox" .checked=${e.auto_on} @change=${r=>this._change(o=>o.auto_on=r.target.checked)} />
            <span class="text">
              <span>Auto On</span>
              <span class="small muted">Switch the Light Group on when this keyframe (or its Transition) is reached, even if it was off.</span>
            </span>
          </label>
          <label class="check">
            <input
              type="checkbox"
              .checked=${e.reset_dimmer}
              @change=${r=>this._change(o=>o.reset_dimmer=r.target.checked)}
            />
            <span class="text">
              <span>Reset Dimmer</span>
              <span class="small muted">At this keyframe, return the Dimmer Level to neutral and end any Manual Hold.</span>
            </span>
          </label>
        </fieldset>
      </div>
    `}_renderSun(e){const t=!!e.clamp;return l`
      <label class="field">
        <span class="label">Sun Event</span>
        <select
          @change=${s=>this._changeSun(a=>{a.event=s.target.value,a.event==="elevation"?(a.elevation=a.elevation??0,a.direction=a.direction??"setting"):(a.elevation=null,a.direction=null)})}
        >
          ${Object.keys(Pe).map(s=>l`<option value=${s} ?selected=${e.event===s}>${Pe[s]}</option>`)}
        </select>
      </label>
      ${e.event==="elevation"?l`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Elevation (°)</span>
              <input
                type="number"
                min="-18"
                max="90"
                step="0.5"
                .value=${String(e.elevation??0)}
                @change=${s=>this._changeSun(a=>a.elevation=Math.max(-18,Math.min(90,this._num(s,0))))}
              />
            </label>
            <div class="field">
              <span class="label" id="dir-l">Direction</span>
              <div class="segmented" role="group" aria-labelledby="dir-l">
                ${["rising","setting"].map(s=>l`<button aria-pressed=${e.direction===s} @click=${()=>this._changeSun(a=>a.direction=s)}>
                    ${s==="rising"?"Rising":"Setting"}
                  </button>`)}
              </div>
            </div>
          </div>`:c}
      <label class="field">
        <span class="label">Offset (minutes, negative = before)</span>
        <input
          type="number"
          min="-720"
          max="720"
          step="5"
          .value=${String(e.offset_minutes)}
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
            .value=${String(e.compression)}
            @input=${s=>this._changeSun(a=>a.compression=this._num(s,100))}
          />
          <output>${Math.round(e.compression)}%</output>
        </div>
        <span class="small muted">100% follows the sun exactly; 0% is a fixed clock time all year.</span>
      </div>
      <label class="check">
        <input
          type="checkbox"
          .checked=${t}
          @change=${s=>this._changeSun(a=>{a.clamp=s.target.checked?{earliest:this.resolved?.span.earliest??null,latest:this.resolved?.span.latest??null}:null})}
        />
        <span class="text">
          <span>Clamp Window</span>
          <span class="small muted">Never earlier or later than these times (applied after Compression).</span>
        </span>
      </label>
      ${t?l`<div class="row nowrap">
            <label class="field grow">
              <span class="label">Earliest</span>
              <input
                type="time"
                step="60"
                .value=${e.clamp?.earliest??""}
                @change=${s=>this._changeSun(a=>{a.clamp={earliest:s.target.value.slice(0,5)||null,latest:a.clamp?.latest??null}})}
              />
            </label>
            <label class="field grow">
              <span class="label">Latest</span>
              <input
                type="time"
                step="60"
                .value=${e.clamp?.latest??""}
                @change=${s=>this._changeSun(a=>{a.clamp={earliest:a.clamp?.earliest??null,latest:s.target.value.slice(0,5)||null}})}
              />
            </label>
          </div>`:c}
    `}};Ct.styles=[D,L`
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
    `];let Z=Ct;ie([p({attribute:!1})],Z.prototype,"keyframe"),ie([p({attribute:!1})],Z.prototype,"group"),ie([p({attribute:!1})],Z.prototype,"resolved"),ie([p({attribute:!1})],Z.prototype,"issues"),ie([p()],Z.prototype,"dateLabel"),ie([p({type:Number})],Z.prototype,"index"),H("kl-keyframe-inspector",Z);var js=Object.defineProperty,E=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&js(e,t,a),a};const N=i=>`${i/C*100}%`,Be=i=>Math.max(0,Math.min(C-1,i)),Tt=class extends M{constructor(){super(...arguments),this.evaluation=null,this.lights=[],this.issues=[],this.selectedKeyframeId=null,this.nowMinute=null,this.cursorMinute=null,this.zoom=1,this._width=0,this._dragging=null,this._resize=new ResizeObserver(e=>{this._width=e[0]?.contentRect.width??0}),this._lastZoom=1}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{const e=this.renderRoot.querySelector(".scroller");e&&this._resize.observe(e)})}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}updated(){if(this.zoom!==this._lastZoom){const e=this.renderRoot.querySelector(".scroller");if(e){const t=this.cursorMinute??this.nowMinute??720,s=e.scrollWidth;e.scrollLeft=t/C*s-e.clientWidth/2}this._lastZoom=this.zoom}}minuteOf(e){if(e.kind==="clock")return U(e.clock_time);const t=this.evaluation?.keyframes.find(s=>s.keyframe_id===e.id);return t?U(t.at):null}_minuteAt(e){const t=this.renderRoot.querySelector(".track").getBoundingClientRect();return Be((e-t.left)/t.width*C)}_snap(e,t){const s=t?1:5;return Be(Math.round(e/s)*s)}_onMarkerDown(e,t){e.button===0&&(e.stopPropagation(),b(this,"select-keyframe",t.id),t.kind==="clock"&&(e.currentTarget.setPointerCapture(e.pointerId),this._drag={id:t.id,startX:e.clientX,moved:!1,pointerId:e.pointerId}))}_onMarkerMove(e){const t=this._drag;if(!t||t.pointerId!==e.pointerId||!t.moved&&Math.abs(e.clientX-t.startX)<4)return;t.moved=!0,this._dragging=t.id;const s=this._snap(this._minuteAt(e.clientX),e.shiftKey||e.altKey);b(this,"move-keyframe",{keyframeId:t.id,minute:s,final:!1})}_onMarkerUp(e){const t=this._drag;if(!(!t||t.pointerId!==e.pointerId)&&(this._drag=void 0,this._dragging=null,t.moved)){const s=this._snap(this._minuteAt(e.clientX),e.shiftKey||e.altKey);b(this,"move-keyframe",{keyframeId:t.id,minute:s,final:!0})}}_onMarkerKey(e,t){if(e.key==="Enter"||e.key===" "){e.preventDefault(),b(this,"select-keyframe",t.id);return}if(t.kind!=="clock")return;const s=U(t.clock_time)??0,a={ArrowLeft:e.shiftKey?-1:-5,ArrowDown:e.shiftKey?-1:-5,ArrowRight:e.shiftKey?1:5,ArrowUp:e.shiftKey?1:5,PageDown:-60,PageUp:60};let n=null;e.key in a?n=Be(s+a[e.key]):e.key==="Home"?n=0:e.key==="End"&&(n=C-1),n!==null&&(e.preventDefault(),b(this,"select-keyframe",t.id),b(this,"move-keyframe",{keyframeId:t.id,minute:n,final:!0}))}_onTrackClick(e){e.target.closest(".marker")||b(this,"cursor",Math.round(this._minuteAt(e.clientX)))}_onLaneDblClick(e){e.target.closest(".marker")||b(this,"add-keyframe-at",this._snap(this._minuteAt(e.clientX),!1))}render(){const e=this._width*this.zoom/24||40,t=[1,2,3,4,6].find(o=>o*e>=40)??6,s=Array.from({length:25},(o,d)=>d),a=new Set(this.issues.flatMap(o=>_(o)?o.keyframe_ids:[])),n=new Set(this.issues.flatMap(o=>_(o)?[]:o.keyframe_ids)),r=this.group.lights;return l`
      <div class="scroller" tabindex="-1">
        <div class="track" style="width:${this.zoom*100}%" @click=${this._onTrackClick}>
          <div class="ruler" aria-hidden="true">
            ${s.map(o=>l`<span class="tick ${o%t===0?"major":""}" style="left:${N(o*60)}">
                ${o%t===0&&o<24?l`<span class="tick-label">${String(o).padStart(2,"0")}</span>`:c}
              </span>`)}
          </div>

          <div class="lane" @dblclick=${this._onLaneDblClick}>
            ${this._renderSpans(a)}
            ${s.map(o=>l`<span class="grid ${o%t===0?"major":""}" style="left:${N(o*60)}"></span>`)}
            ${this.timeline.keyframes.map((o,d)=>this._renderMarker(o,d,a,n))}
          </div>

          <div class="strips">
            ${r.length?r.map(o=>this._renderStrip(o)):l`<div class="strip-empty muted small">Add lights to see their colour through the day.</div>`}
          </div>

          ${this.nowMinute!==null?l`<div class="playhead" style="left:${N(this.nowMinute)}" aria-hidden="true">
                <span class="playhead-knob">${le(this.nowMinute)}</span>
              </div>`:c}
          ${this.cursorMinute!==null?l`<div class="cursor" style="left:${N(this.cursorMinute)}" aria-hidden="true"></div>`:c}
        </div>
      </div>
    `}_renderSpans(e){return this.evaluation?this.evaluation.keyframes.map(t=>{const s=U(t.span.earliest),a=U(t.span.latest);if(s===null||a===null||s===a)return c;const n=`span ${e.has(t.keyframe_id)?"error":""} ${t.keyframe_id===this.selectedKeyframeId?"selected":""}`,r=`Yearly Span ${t.span.earliest}\u2013${t.span.latest}`;return a>s?l`<span class=${n} title=${r} style="left:${N(s)};width:${N(a-s)}"></span>`:l`<span class=${n} title=${r} style="left:${N(s)};width:${N(C-s)}"></span>
        <span class=${n} title=${r} style="left:0;width:${N(a)}"></span>`}):c}_renderMarker(e,t,s,a){const n=this.minuteOf(e);if(n===null)return c;const r=this.evaluation?.keyframes.find(v=>v.keyframe_id===e.id),o=e.id===this.selectedKeyframeId,d=Ve(this.group,e.scene_id),h=Re(e),u=le(n),g=`${e.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${t+1}: ${d} at ${u}${e.kind==="solar"?` (${h})`:""}${r?.pinned?", pinned":""}`,w=["marker",e.kind,o?"selected":"",s.has(e.id)?"error":a.has(e.id)?"warning":"",r?.pinned?"pinned":"",this._dragging===e.id?"dragging":""].join(" ");return l`<div
      class=${w}
      style="left:${N(n)}"
      tabindex="0"
      role=${e.kind==="clock"?"slider":"button"}
      aria-label=${g}
      aria-pressed=${e.kind==="clock"?c:o}
      aria-valuemin=${e.kind==="clock"?0:c}
      aria-valuemax=${e.kind==="clock"?C-1:c}
      aria-valuenow=${e.kind==="clock"?n:c}
      aria-valuetext=${e.kind==="clock"?`${u}, ${d}`:c}
      title=${`${d} \u2014 ${e.kind==="clock"?u:`${h} \u2192 ${u}`}${r?.pinned?" (pinned)":""}`}
      @pointerdown=${v=>this._onMarkerDown(v,e)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${v=>this._onMarkerKey(v,e)}
      @focus=${()=>!o&&b(this,"select-keyframe",e.id)}
    >
      <span class="stem"></span>
      <span class="head">
        ${e.kind==="solar"?l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`:l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mlabel">${d}<br /><span class="mtime">${u}</span></span>
    </div>`}_renderStrip(e){const t=this.lights.find(n=>n.entity_id===e)?.name??e,s=this.evaluation?.samples??[];let a="transparent";if(s.length){const n=s.length>1?s[1].minute-s[0].minute:C;a=`linear-gradient(90deg, ${s.map(r=>{const o=r.lights[e];return`${o?ee(o.display_rgb):"transparent"} ${((r.minute+n/2)/C*100).toFixed(3)}%`}).join(", ")})`}return l`<div class="strip" style="background:${a}" title=${t}>
      <span class="strip-label">${t}</span>
    </div>`}};Tt.styles=[D,L`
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
    `];let T=Tt;E([p({attribute:!1})],T.prototype,"group"),E([p({attribute:!1})],T.prototype,"timeline"),E([p({attribute:!1})],T.prototype,"evaluation"),E([p({attribute:!1})],T.prototype,"lights"),E([p({attribute:!1})],T.prototype,"issues"),E([p({attribute:!1})],T.prototype,"selectedKeyframeId"),E([p({attribute:!1})],T.prototype,"nowMinute"),E([p({attribute:!1})],T.prototype,"cursorMinute"),E([p({type:Number})],T.prototype,"zoom"),E([m()],T.prototype,"_width"),E([m()],T.prototype,"_dragging"),H("kl-timeline-track",T);var Us=Object.defineProperty,x=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Us(e,t,a),a};const K=[1,2,3,4,6,8],Et=class extends M{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedTimelineId=null,this.selectedKeyframeId=null,this.narrow=!1,this._date="",this._today="",this._nowMinute=0,this._cursor=null,this._zoom=1,this._evaluation=null,this._evalError=null,this._evaluating=!1,this._evalKey="",this._sortKeys=new Map,this._pendingSort=null,this._evalSeq=0,this._evaluateSoon=ct(()=>{this._evaluate()},250)}connectedCallback(){super.connectedCallback(),this._tick(),this._date||(this._date=this._today),this.narrow&&(this._zoom=3),this._clock=window.setInterval(()=>this._tick(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._evaluateSoon.cancel()}_tick(){const e=ps(this.location?.time_zone??this.hass?.config?.time_zone);this._today=e.date,this._nowMinute=e.minute}get _timeline(){const e=this.group.timelines;if(this.selectedTimelineId&&e[this.selectedTimelineId])return e[this.selectedTimelineId];const t=pt(this._date||this._today);return Object.values(e).find(s=>s.weekdays.includes(t))??Object.values(e)[0]}get _keyframe(){return this._timeline?.keyframes.find(e=>e.id===this.selectedKeyframeId)}_select(e){b(this,"selection-changed",e)}willUpdate(e){e.has("location")&&this.location&&this._tick()}updated(){const e=this._timeline;if(!e||!this.hass||!this._date)return;const t=`${e.id}|${this._date}|${JSON.stringify(this.group)}`;t!==this._evalKey&&(this._evalKey=t,this._evaluateSoon())}async _evaluate(){const e=this._timeline;if(!e||!this.hass)return;const t=++this._evalSeq;this._evaluating=!0;try{const s=await ls(this.hass,this.group,e.id,this._date,5);if(t!==this._evalSeq)return;this._evaluation=s,this._evalError=null;for(const a of s.keyframes){const n=U(a.span.earliest),r=U(a.span.latest);n!==null&&r!==null&&this._sortKeys.set(a.keyframe_id,(n+r)/2)}this._applyPendingSort()}catch(s){if(t!==this._evalSeq)return;this._evaluation=null,this._evalError={code:dt(s),message:Y(s)}}finally{t===this._evalSeq&&(this._evaluating=!1)}}_change(e){b(this,"group-changed",ke(this.group,e))}_changeTimeline(e){const t=this._timeline?.id;t&&this._change(s=>e(s.timelines[t],s))}_sortKey(e){return e.kind==="clock"?U(e.clock_time):this._sortKeys.get(e.id)??null}_sorted(e){const t=e.map((a,n)=>({k:a,i:n,m:this._sortKey(a)}));let s=-1;for(const a of t)a.m===null?a.m=s:s=a.m;return t.sort((a,n)=>a.m-n.m||a.i-n.i).map(a=>a.k)}get _outOfOrder(){const e=this._timeline?.keyframes??[];return this._sorted(e).some((t,s)=>t!==e[s])}_applyPendingSort(){const e=this._pendingSort,t=this._timeline;!e||!t||!this._sortKeys.has(e)||(this._pendingSort=null,this._sorted(t.keyframes).some((s,a)=>s!==t.keyframes[a])&&this._changeTimeline(s=>s.keyframes=this._sorted(s.keyframes)))}_onMove(e){const{keyframeId:t,minute:s,final:a}=e.detail;this._changeTimeline(n=>{const r=n.keyframes.find(o=>o.id===t);!r||r.kind!=="clock"||(r.clock_time=le(s),a&&(n.keyframes=this._sorted(n.keyframes)))})}_onKeyframeChanged(e){const{keyframe:t,reorder:s}=e.detail;this._changeTimeline(a=>{a.keyframes=a.keyframes.map(n=>n.id===t.id?t:n),s&&t.kind==="clock"&&(a.keyframes=this._sorted(a.keyframes))}),s&&t.kind==="solar"&&(this._sortKeys.delete(t.id),this._pendingSort=t.id)}_defaultSceneId(){return this._keyframe?.scene_id??Object.keys(this.group.scenes)[0]??""}_addClock(e){const t=e??this._cursor??(this._date===this._today?Math.round(this._nowMinute/5)*5:720),s=xe(this._defaultSceneId(),le(t));this._changeTimeline(a=>a.keyframes=this._sorted([...a.keyframes,s])),this._select({keyframeId:s.id})}_addSolar(){const e=ks(this._defaultSceneId());this._pendingSort=e.id,this._changeTimeline(t=>t.keyframes.push(e)),this._select({keyframeId:e.id})}async _deleteKeyframe(e){this._timeline?.keyframes.find(t=>t.id===e)&&(this._changeTimeline(t=>t.keyframes=t.keyframes.filter(s=>s.id!==e)),this._select({keyframeId:null}))}_toggleWeekday(e){const t=this._timeline;t&&this._change(s=>{const a=s.timelines[t.id];if(a.weekdays.includes(e))a.weekdays=a.weekdays.filter(n=>n!==e);else{for(const n of Object.values(s.timelines))n.weekdays=n.weekdays.filter(r=>r!==e);a.weekdays=[...a.weekdays,e].sort((n,r)=>n-r)}})}_addTimeline(){const e=new Set(Object.values(this.group.timelines).flatMap(n=>n.weekdays)),t=[0,1,2,3,4,5,6].filter(n=>!e.has(n)),s=kt(`Timeline ${Object.keys(this.group.timelines).length+1}`,t),a=Object.keys(this.group.scenes)[0];a&&(s.keyframes=[xe(a,"07:00")]),this._change(n=>n.timelines[s.id]=s),this._select({timelineId:s.id,keyframeId:null})}_duplicateTimeline(e){const t={...structuredClone(e),id:O(),name:`${e.name} (copy)`,weekdays:[]};t.keyframes=t.keyframes.map(s=>({...s,id:O()})),this._change(s=>s.timelines[t.id]=t),this._select({timelineId:t.id,keyframeId:null})}async _deleteTimeline(e){await vt(this,{heading:`Delete Timeline \u201C${e.name}\u201D?`,message:e.weekdays.length?`${e.weekdays.map(t=>Q[t]).join(", ")} will need another Timeline before you can save.`:"It is not assigned to any day.",confirmLabel:"Delete",danger:!0})&&(this._change(t=>delete t.timelines[e.id]),this._select({timelineId:null,keyframeId:null}))}render(){const e=Object.values(this.group.timelines),t=this._timeline,s=new Map;for(const r of e)for(const o of r.weekdays)s.set(o,r);const a=[0,1,2,3,4,5,6].filter(r=>!s.has(r)),n=(t?this.issues.filter(r=>r.timeline_id===t.id||!r.timeline_id&&!r.keyframe_ids?.length):this.issues).filter(r=>!r.keyframe_ids?.length);return l`
      <section class="card stack">
        <div class="row">
          <h3>Timelines</h3>
          <span class="spacer"></span>
          <button class="btn" @click=${this._addTimeline}>${f(ce,18)} New Timeline</button>
        </div>
        <div class="tl-chips" role="listbox" aria-label="Timelines">
          ${e.map(r=>{const o=this.issues.some(d=>d.timeline_id===r.id&&_(d));return l`<button
              role="option"
              class="tl-chip ${o?"error":""}"
              aria-selected=${r.id===t?.id}
              @click=${()=>this._select({timelineId:r.id,keyframeId:null})}
            >
              <span class="tl-name">${r.name||"Unnamed Timeline"}</span>
              <span class="tl-days small">${r.weekdays.length?r.weekdays.map(d=>ut[d]).join(" "):"No days"}</span>
            </button>`})}
        </div>

        ${t?l`
              <div class="row tl-edit">
                <label class="field grow">
                  <span class="label">Timeline name</span>
                  <input
                    type="text"
                    .value=${t.name}
                    @input=${r=>this._changeTimeline(o=>o.name=r.target.value)}
                  />
                </label>
                <button class="icon-btn" title="Duplicate Timeline" aria-label="Duplicate Timeline" @click=${()=>this._duplicateTimeline(t)}>
                  ${f(xt,20)}
                </button>
                <button
                  class="icon-btn"
                  title="Delete Timeline"
                  aria-label="Delete Timeline"
                  ?disabled=${e.length<=1}
                  @click=${()=>this._deleteTimeline(t)}
                >
                  ${f(he,20)}
                </button>
              </div>
              <div class="field">
                <span class="label" id="wd-l">Days of the week</span>
                <div class="weekdays" role="group" aria-labelledby="wd-l">
                  ${ut.map((r,o)=>{const d=s.get(o),h=d?.id===t.id;return l`<button
                      class="wd ${h?"mine":d?"other":"none"}"
                      aria-pressed=${h}
                      aria-label="${Q[o]}${d&&!h?` (now ${d.name})`:""}"
                      title=${d&&!h?`${Q[o]}: ${d.name} \u2014 click to move here`:Q[o]}
                      @click=${()=>this._toggleWeekday(o)}
                    >
                      ${r}
                    </button>`})}
                </div>
                ${a.length?l`<span class="small warn-text">Not covered by any Timeline: ${a.map(r=>Q[r]).join(", ")}</span>`:l`<span class="small muted">Every day is covered by exactly one Timeline.</span>`}
              </div>
            `:l`<p class="muted">No Timelines yet.</p>`}
        ${n.map(r=>l`<div class="issue ${_(r)?"error":"warning"}">
            ${f(_(r)?P:I,18)}<span>${r.message}</span>
          </div>`)}
      </section>

      ${t?this._renderTrackCard(t):c}
      ${t?this._renderInspector(t):c}
    `}_renderTrackCard(e){const t=Number((this._date||this._today).slice(0,4)),s=gs(this._date),a=pt(this._date),n=e.weekdays.includes(a),r=this.hass?.locale?.language??this.hass?.language,o=this._date===this._today,d=this.issues.filter(u=>u.timeline_id===e.id),h=this._evalError?.code==="evaluation_failed";return l`
      <section class="card stack track-card">
        <div class="row controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong class="date-text">${Ne(this._date,r)}</strong>
              ${n?c:l`<span class="warn-text"> — this Timeline isn’t assigned to ${Q[a]}</span>`}
            </label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${ms(t)}
                step="1"
                .value=${String(s)}
                aria-valuetext=${Ne(this._date,r)}
                @input=${u=>this._date=us(t,Number(u.target.value))}
              />
              <button class="btn" ?disabled=${this._date===this._today} @click=${()=>this._date=this._today}>Today</button>
            </div>
          </div>
          <div class="row zoom" role="group" aria-label="Zoom">
            <button
              class="icon-btn"
              aria-label="Zoom out"
              title="Zoom out"
              ?disabled=${this._zoom<=K[0]}
              @click=${()=>this._zoom=K[Math.max(0,K.indexOf(this._zoom)-1)]}
            >
              ${f(As,20)}
            </button>
            <span class="small muted zoom-level">${this._zoom}×</span>
            <button
              class="icon-btn"
              aria-label="Zoom in"
              title="Zoom in"
              ?disabled=${this._zoom>=K[K.length-1]}
              @click=${()=>this._zoom=K[Math.min(K.length-1,K.indexOf(this._zoom)+1)]}
            >
              ${f(ce,20)}
            </button>
          </div>
        </div>

        <kl-timeline-track
          .group=${this.group}
          .timeline=${e}
          .evaluation=${this._evaluation}
          .lights=${this.lights}
          .issues=${d}
          .selectedKeyframeId=${this.selectedKeyframeId}
          .nowMinute=${o?this._nowMinute:null}
          .cursorMinute=${this._cursor}
          .zoom=${this._zoom}
          @select-keyframe=${u=>this._select({keyframeId:u.detail})}
          @move-keyframe=${this._onMove}
          @cursor=${u=>this._cursor=u.detail}
          @add-keyframe-at=${u=>this._addClock(u.detail)}
        ></kl-timeline-track>

        <div class="row">
          <button class="btn" @click=${()=>this._addClock()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${f(Ls,18)} Add Clock Keyframe
          </button>
          <button class="btn" @click=${()=>this._addSolar()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${f(Es,18)} Add Solar Keyframe
          </button>
          ${this._outOfOrder?l`<button class="btn" @click=${()=>this._changeTimeline(u=>u.keyframes=this._sorted(u.keyframes))}>
                Sort keyframes by time
              </button>`:c}
          <span class="spacer"></span>
          <span class="small muted">
            ${this._evaluating?"Updating preview\u2026":this.narrow?"":"Drag Clock Keyframes \xB7 double-click to add \xB7 click the strips to inspect"}
          </span>
        </div>
        ${this._evalError?l`<div class="issue ${h?"warning":"error"}">
              ${f(h?I:P,18)}
              <span>
                ${h?"This draft can\u2019t be previewed yet \u2014 fix the issues shown above to see the colour strips.":`Preview unavailable: ${this._evalError.message}`}
              </span>
            </div>`:c}
        ${this._renderReadout()}
      </section>
    `}_renderReadout(){const e=this._evaluation?.samples??[];if(!e.length||!this.group.lights.length)return c;const t=this._cursor??(this._date===this._today?this._nowMinute:null);if(t===null)return l`<p class="small muted readout-hint">Click the track to see each light’s values at that time.</p>`;let s=e[0];for(const a of e)a.minute<=t&&(s=a);return l`
      <div class="readout">
        <div class="row">
          <strong>${le(t)}</strong>
          <span class="muted small">${this._cursor===null?"now":"cursor"}</span>
          ${this._cursor!==null?l`<button class="btn small-btn" @click=${()=>this._cursor=null}>Clear</button>`:c}
        </div>
        <ul role="list">
          ${this.group.lights.map(a=>{const n=s.lights[a],r=this.lights.find(o=>o.entity_id===a)?.name??a;return l`<li>
              <span class="swatch ${n&&n.on!==!1?"":"off"}" style=${n&&n.on!==!1?`background:${ee(n.display_rgb)}`:""}></span>
              <span class="rname">${r}</span>
              <span class="muted small">${n?bt(n):"\u2014"}</span>
            </li>`})}
        </ul>
      </div>
    `}_renderInspector(e){const t=this._keyframe;if(!t)return l`<section class="card empty">
        ${e.keyframes.length?"Select a keyframe on the track to edit it.":"This Timeline has no keyframes yet \u2014 add one above."}
      </section>`;const s=this._evaluation?.keyframes.find(n=>n.keyframe_id===t.id)??null,a=this.hass?.locale?.language??this.hass?.language;return l`<section class="card">
      <kl-keyframe-inspector
        .keyframe=${t}
        .group=${this.group}
        .resolved=${s}
        .index=${e.keyframes.indexOf(t)}
        .dateLabel=${Ne(this._date,a)}
        .issues=${this.issues.filter(n=>n.keyframe_ids?.includes(t.id))}
        @keyframe-changed=${this._onKeyframeChanged}
        @delete-keyframe=${n=>this._deleteKeyframe(n.detail)}
        @edit-scene=${n=>this._select({tab:"scenes",sceneId:n.detail})}
      ></kl-keyframe-inspector>
    </section>`}};Et.styles=[D,L`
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
    `];let $=Et;x([p({attribute:!1})],$.prototype,"hass"),x([p({attribute:!1})],$.prototype,"group"),x([p({attribute:!1})],$.prototype,"lights"),x([p({attribute:!1})],$.prototype,"location"),x([p({attribute:!1})],$.prototype,"issues"),x([p({attribute:!1})],$.prototype,"status"),x([p({attribute:!1})],$.prototype,"selectedTimelineId"),x([p({attribute:!1})],$.prototype,"selectedKeyframeId"),x([p({type:Boolean})],$.prototype,"narrow"),x([m()],$.prototype,"_date"),x([m()],$.prototype,"_today"),x([m()],$.prototype,"_nowMinute"),x([m()],$.prototype,"_cursor"),x([m()],$.prototype,"_zoom"),x([m()],$.prototype,"_evaluation"),x([m()],$.prototype,"_evalError"),x([m()],$.prototype,"_evaluating"),H("kl-timeline-editor",$);var Ks=Object.defineProperty,A=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Ks(e,t,a),a};const F=[{id:"timelines",label:"Timelines"},{id:"scenes",label:"Scenes"},{id:"settings",label:"Settings"}],Rs=new Set(["weekday_gap","weekday_overlap","no_keyframes","overlap","order","invalid_keyframe"]);function ue(i){return i.timeline_id||Rs.has(i.code)?"timelines":i.scene_id||i.code==="unsupported_setting"?"scenes":"settings"}const Lt=class extends M{constructor(){super(...arguments),this.lights=[],this.issues=[],this.validating=!1,this.narrow=!1,this.isNew=!1,this._tab="timelines",this._sceneId=null,this._timelineId=null,this._keyframeId=null,this._issuesOpen=!1,this._select=e=>{e.stopPropagation();const t=e.detail;t.tab&&this._setTab(t.tab),t.sceneId!==void 0&&(this._sceneId=t.sceneId),t.timelineId!==void 0&&(this._timelineId=t.timelineId),t.keyframeId!==void 0&&(this._keyframeId=t.keyframeId)}}connectedCallback(){super.connectedCallback(),this.isNew&&(this._tab="settings")}_setTab(e){e!==this._tab&&(this._tab=e,this.getBoundingClientRect().top<0&&this.scrollIntoView({block:"start"}))}_goToIssue(e){this._setTab(ue(e)),e.scene_id&&(this._sceneId=e.scene_id),e.timeline_id&&(this._timelineId=e.timeline_id),e.keyframe_ids?.length&&(this._keyframeId=e.keyframe_ids[0])}_onTabKey(e){const t=F.findIndex(a=>a.id===this._tab);let s=t;if(e.key==="ArrowRight")s=(t+1)%F.length;else if(e.key==="ArrowLeft")s=(t-1+F.length)%F.length;else if(e.key==="Home")s=0;else if(e.key==="End")s=F.length-1;else return;e.preventDefault(),this._setTab(F[s].id),this.updateComplete.then(()=>this.renderRoot.querySelector('[role="tab"][aria-selected="true"]')?.focus())}render(){const e=this.issues.filter(_),t=this.issues.filter(a=>!_(a)),s=a=>this.issues.filter(n=>ue(n)===a);return l`
      ${this.issues.length?l`<section class="card summary ${e.length?"has-errors":""}">
            <button class="summary-head" aria-expanded=${this._issuesOpen} @click=${()=>this._issuesOpen=!this._issuesOpen}>
              ${f(e.length?P:I,20)}
              <span>
                ${e.length?`${e.length} error${e.length===1?"":"s"}`:""}
                ${e.length&&t.length?" \xB7 ":""}
                ${t.length?`${t.length} warning${t.length===1?"":"s"}`:""}
                ${e.length?l`<span class="muted"> — fix errors to save</span>`:c}
              </span>
              <span class="spacer"></span>
              <span class="muted small">${this._issuesOpen?"Hide":"Show"}</span>
            </button>
            ${this._issuesOpen?l`<ul class="issues">
                  ${this.issues.map(a=>l`<li>
                      <button class="issue ${_(a)?"error":"warning"}" @click=${()=>this._goToIssue(a)}>
                        ${f(_(a)?P:I,18)}<span>${a.message}</span>
                      </button>
                    </li>`)}
                </ul>`:c}
          </section>`:c}

      <div class="tabs" role="tablist" aria-label="Light Group editor" @keydown=${this._onTabKey}>
        ${F.map(a=>{const n=s(a.id),r=n.filter(_).length;return l`<button
            role="tab"
            id="tab-${a.id}"
            aria-selected=${this._tab===a.id}
            aria-controls="panel-${a.id}"
            tabindex=${this._tab===a.id?0:-1}
            @click=${()=>this._setTab(a.id)}
          >
            ${a.label}
            ${n.length?l`<span class="count ${r?"error":"warning"}" aria-label="${n.length} issues">${n.length}</span>`:c}
          </button>`})}
        <span class="spacer"></span>
        ${this.validating?l`<span class="muted small checking">Checking…</span>`:c}
      </div>

      <div role="tabpanel" id="panel-${this._tab}" aria-labelledby="tab-${this._tab}" @selection-changed=${this._select}>
        ${this._renderTab()}
      </div>
    `}_renderTab(){switch(this._tab){case"settings":return l`<kl-group-settings
          .group=${this.group}
          .savedConfig=${this.savedConfig}
          .lights=${this.lights}
          .issues=${this.issues.filter(e=>ue(e)==="settings")}
          .isNew=${this.isNew}
        ></kl-group-settings>`;case"scenes":return l`<kl-scene-library
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .issues=${this.issues.filter(e=>ue(e)==="scenes")}
          .selectedSceneId=${this._sceneId}
        ></kl-scene-library>`;case"timelines":return l`<kl-timeline-editor
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .location=${this.location}
          .issues=${this.issues.filter(e=>ue(e)==="timelines")}
          .status=${this.status}
          .narrow=${this.narrow}
          .selectedTimelineId=${this._timelineId}
          .selectedKeyframeId=${this._keyframeId}
        ></kl-timeline-editor>`}}};Lt.styles=[D,L`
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
    `];let S=Lt;A([p({attribute:!1})],S.prototype,"hass"),A([p({attribute:!1})],S.prototype,"group"),A([p({attribute:!1})],S.prototype,"savedConfig"),A([p({attribute:!1})],S.prototype,"lights"),A([p({attribute:!1})],S.prototype,"location"),A([p({attribute:!1})],S.prototype,"issues"),A([p({attribute:!1})],S.prototype,"status"),A([p({type:Boolean})],S.prototype,"validating"),A([p({type:Boolean})],S.prototype,"narrow"),A([p({type:Boolean})],S.prototype,"isNew"),A([m()],S.prototype,"_tab"),A([m()],S.prototype,"_sceneId"),A([m()],S.prototype,"_timelineId"),A([m()],S.prototype,"_keyframeId"),A([m()],S.prototype,"_issuesOpen"),H("kl-group-editor",S);var Vs=Object.defineProperty,k=(i,e,t,s)=>{for(var a=void 0,n=i.length-1,r;n>=0;n--)(r=i[n])&&(a=r(e,t,a)||a);return a&&Vs(e,t,a),a};const Ot=class extends M{constructor(){super(),this.narrow=!1,this._lights=[],this._status={},this._view={name:"groups"},this._original="",this._isNew=!1,this._issues=[],this._validating=!1,this._saving=!1,this._toasts=[],this._validateSeq=0,this._toastSeq=0,this._validateSoon=ct(()=>{this._validate()},400),this._back=()=>this._guard(()=>this._toList()),this._discard=async()=>{!this._draft||!await this._ask({heading:"Discard changes?",message:this._isNew?"This new Light Group will not be created.":"The Light Group goes back to its saved state.",confirmLabel:"Discard",danger:!0})||(this._isNew?this._toList():(this._draft=JSON.parse(this._original),this._validateSoon()))},this._save=async()=>{if(!this.hass||!this._draft||this._saving)return;this._saving=!0;const e=Ie(this._draft);try{const t=await rs(this.hass,e);if(this._issues=t.issues??[],t.saved)this._original=JSON.stringify(e),this._isNew=!1,this._showToast({message:`Saved \u201C${e.name}\u201D`,kind:"info"}),await this._load();else{const s=this._issues.filter(_).length;this._showToast({message:`Not saved: ${s} error${s===1?"":"s"} to fix`,kind:"error"})}}catch(t){this._showToast({message:`Save failed: ${Y(t)}`,kind:"error"})}finally{this._saving=!1}},this._toggleMenu=()=>{this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))},this.addEventListener("kl-confirm",e=>this._onConfirmRequest(e)),this.addEventListener("kl-toast",e=>this._showToast(e.detail))}connectedCallback(){super.connectedCallback(),this._loadedFor&&this.hass&&!this._unsubStatus&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe(),this._validateSoon.cancel()}willUpdate(e){e.has("hass")&&this.hass&&this.hass.connection!==this._loadedFor&&(this._loadedFor=this.hass.connection,this._unsubscribe(),this._subscribe(),this._load())}get _dirty(){return!!this._draft&&(this._isNew||JSON.stringify(this._draft)!==this._original)}async _load(){if(this.hass)try{const[e,t]=await Promise.all([is(this.hass),as(this.hass)]);this._config=e.config,this._location=e.location,this._lights=t.lights,this._loadError=void 0}catch(e){const t=dt(e);this._loadError=t==="unauthorized"?"Only administrators can edit Keyframe Lights.":t==="not_loaded"?"The Keyframe Lights integration isn\u2019t loaded. Check Settings \u2192 Devices & services.":Y(e)}}_subscribe(){!this.hass||!this.isConnected||(this._unsubStatus=cs(this.hass,e=>{this._status=e.status??{}}),this._unsubStatus.catch(()=>{this._unsubStatus=void 0}))}_unsubscribe(){const e=this._unsubStatus;this._unsubStatus=void 0,e?.then(t=>t()).catch(()=>{})}async _validate(){if(!this.hass||!this._draft)return;const e=++this._validateSeq;this._validating=!0;try{const t=await ns(this.hass,this._draft);e===this._validateSeq&&(this._issues=t.issues??[])}catch(t){e===this._validateSeq&&(this._issues=[],this._showToast({message:`Validation failed: ${Y(t)}`,kind:"error"}))}finally{e===this._validateSeq&&(this._validating=!1)}}async _guard(e){this._dirty&&!await this._ask({heading:"Discard unsaved changes?",message:`Your changes to \u201C${this._draft?.name}\u201D have not been saved.`,confirmLabel:"Discard",cancelLabel:"Keep editing",danger:!0})||e()}_openGroup(e,t=!1){this._draft=Ie(e),this._original=JSON.stringify(e),this._isNew=t,this._issues=[],this._view={name:"group"},this._validateSoon()}_toList(){this._validateSoon.cancel(),this._validateSeq++,this._draft=void 0,this._isNew=!1,this._issues=[],this._view={name:"groups"}}async _deleteGroup(e){const t=this._config?.groups[e]??(this._draft?.id===e?this._draft:void 0);if(!t||!this.hass||!await this._ask({heading:`Delete \u201C${t.name}\u201D?`,message:"Its Scenes and Timelines are removed and its lights are no longer driven. This cannot be undone.",confirmLabel:"Delete",danger:!0}))return;const s=!!this._config?.groups[e];try{s&&await os(this.hass,e),this._draft?.id===e&&this._toList(),this._showToast({message:`Deleted \u201C${t.name}\u201D`,kind:"info"}),await this._load()}catch(a){this._showToast({message:`Delete failed: ${Y(a)}`,kind:"error"})}}_ask(e){return new Promise(t=>this._onConfirmRequest(new CustomEvent("kl-confirm",{detail:{...e,resolve:t}})))}_onConfirmRequest(e){e.stopPropagation(),this._confirm?.resolve(!1),this._confirmReturnFocus=this._deepActiveElement(),this._confirm=e.detail,this.updateComplete.then(()=>{this.renderRoot.querySelector(".dialog [data-autofocus]")?.focus()})}_closeConfirm(e){const t=this._confirm;this._confirm=void 0,t?.resolve(e);const s=this._confirmReturnFocus;this._confirmReturnFocus=void 0,s?.isConnected&&s.focus()}_deepActiveElement(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}_onDialogKey(e){if(e.key==="Escape")e.preventDefault(),this._closeConfirm(!1);else if(e.key==="Tab"){const t=[...this.renderRoot.querySelectorAll(".dialog button")];if(!t.length)return;const s=t.indexOf(this.renderRoot.querySelector(".dialog button:focus")),a=e.shiftKey?s<=0?t.length-1:s-1:(s+1)%t.length;e.preventDefault(),t[a].focus()}}_showToast(e){const t={...e,id:++this._toastSeq};this._toasts=[...this._toasts,t].slice(-3),window.setTimeout(()=>{this._toasts=this._toasts.filter(s=>s.id!==t.id)},e.kind==="error"?6e3:3e3)}render(){const e=this._view.name==="group"&&this._draft,t=this._issues.filter(_).length,s=!this._dirty||this._saving||ys(this._issues);return l`
      <div class="layout">
        <header class="toolbar">
          ${this.narrow?l`<button class="icon-btn" @click=${this._toggleMenu} aria-label="Open sidebar" title="Sidebar">
                ${f(ws)}
              </button>`:c}
          ${e?l`<button class="icon-btn" @click=${this._back} aria-label="Back to Light Groups" title="Back">
                ${f(Ss)}
              </button>`:c}
          <h1 class="title">
            ${e?this._draft.name||"Unnamed Light Group":this.panel?.title||"Keyframe Lights"}
            ${e&&this._dirty?l`<span class="dirty" title="Unsaved changes">● <span>Unsaved</span></span>`:c}
          </h1>
          ${e?l`
                <button class="btn tb" @click=${this._discard} ?disabled=${!this._dirty||this._saving}>Discard</button>
                <button
                  class="btn tb primary"
                  @click=${this._save}
                  ?disabled=${s}
                  title=${t?`Fix ${t} error${t===1?"":"s"} to save`:this._dirty?"Save":"No changes"}
                >
                  ${this._saving?"Saving\u2026":"Save"}
                </button>
              `:c}
        </header>
        <main class="content">${this._renderContent()}</main>
      </div>
      ${this._confirm?this._renderConfirm(this._confirm):c}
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
        @group-changed=${e=>{this._draft=e.detail,this._validateSoon()}}
        @delete-group=${()=>this._deleteGroup(this._draft.id)}
      ></kl-group-editor>`:l`<kl-groups-view
      class="wrap"
      .config=${this._config}
      .lights=${this._lights}
      .status=${this._status}
      @open-group=${e=>{const t=this._config?.groups[e.detail];t&&this._openGroup(t)}}
      @create-group=${()=>this._openGroup(xs(this._uniqueName()),!0)}
      @delete-group=${e=>this._deleteGroup(e.detail)}
    ></kl-groups-view>`}_uniqueName(){const e=new Set(Object.values(this._config?.groups??{}).map(s=>s.name));let t="New Light Group";for(let s=2;e.has(t);s++)t=`New Light Group ${s}`;return t}_renderConfirm(e){return l`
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
    `}};Ot.styles=[D,L`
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
    `];let y=Ot;k([p({attribute:!1})],y.prototype,"hass"),k([p({type:Boolean,reflect:!0})],y.prototype,"narrow"),k([p({attribute:!1})],y.prototype,"route"),k([p({attribute:!1})],y.prototype,"panel"),k([m()],y.prototype,"_config"),k([m()],y.prototype,"_location"),k([m()],y.prototype,"_lights"),k([m()],y.prototype,"_status"),k([m()],y.prototype,"_loadError"),k([m()],y.prototype,"_view"),k([m()],y.prototype,"_draft"),k([m()],y.prototype,"_original"),k([m()],y.prototype,"_isNew"),k([m()],y.prototype,"_issues"),k([m()],y.prototype,"_validating"),k([m()],y.prototype,"_saving"),k([m()],y.prototype,"_confirm"),k([m()],y.prototype,"_toasts"),H("keyframe-lights-panel",y);export{y as KeyframeLightsPanel};
