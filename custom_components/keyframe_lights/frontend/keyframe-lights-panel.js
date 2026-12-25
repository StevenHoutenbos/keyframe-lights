const xt=globalThis,Kt=xt.ShadowRoot&&(xt.ShadyCSS===void 0||xt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,Gt=Symbol(),me=new WeakMap;let fe=class{constructor(s,t,e){if(this._$cssResult$=!0,e!==Gt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=s,this.t=t}get styleSheet(){let s=this.o;const t=this.t;if(Kt&&s===void 0){const e=t!==void 0&&t.length===1;e&&(s=me.get(t)),s===void 0&&((this.o=s=new CSSStyleSheet).replaceSync(this.cssText),e&&me.set(t,s))}return s}toString(){return this.cssText}};const Ii=s=>new fe(typeof s=="string"?s:s+"",void 0,Gt),C=(s,...t)=>{const e=s.length===1?s[0]:t.reduce((i,n,r)=>i+(o=>{if(o._$cssResult$===!0)return o.cssText;if(typeof o=="number")return o;throw Error("Value passed to 'css' function must be a 'css' function result: "+o+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+s[r+1],s[0]);return new fe(e,s,Gt)},Pi=(s,t)=>{if(Kt)s.adoptedStyleSheets=t.map(e=>e instanceof CSSStyleSheet?e:e.styleSheet);else for(const e of t){const i=document.createElement("style"),n=xt.litNonce;n!==void 0&&i.setAttribute("nonce",n),i.textContent=e.cssText,s.appendChild(i)}},be=Kt?s=>s:s=>s instanceof CSSStyleSheet?(t=>{let e="";for(const i of t.cssRules)e+=i.cssText;return Ii(e)})(s):s,{is:Di,defineProperty:Hi,getOwnPropertyDescriptor:Ni,getOwnPropertyNames:Ui,getOwnPropertySymbols:zi,getPrototypeOf:ji}=Object,$t=globalThis,ve=$t.trustedTypes,Ri=ve?ve.emptyScript:"",Vi=$t.reactiveElementPolyfillSupport,dt=(s,t)=>s,_t={toAttribute(s,t){switch(t){case Boolean:s=s?Ri:null;break;case Object:case Array:s=s==null?s:JSON.stringify(s)}return s},fromAttribute(s,t){let e=s;switch(t){case Boolean:e=s!==null;break;case Number:e=s===null?null:Number(s);break;case Object:case Array:try{e=JSON.parse(s)}catch{e=null}}return e}},Ft=(s,t)=>!Di(s,t),ye={attribute:!0,type:String,converter:_t,reflect:!1,useDefault:!1,hasChanged:Ft};Symbol.metadata??=Symbol("metadata"),$t.litPropertyMetadata??=new WeakMap;let et=class extends HTMLElement{static addInitializer(s){this._$Ei(),(this.l??=[]).push(s)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(s,t=ye){if(t.state&&(t.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(s)&&((t=Object.create(t)).wrapped=!0),this.elementProperties.set(s,t),!t.noAccessor){const e=Symbol(),i=this.getPropertyDescriptor(s,e,t);i!==void 0&&Hi(this.prototype,s,i)}}static getPropertyDescriptor(s,t,e){const{get:i,set:n}=Ni(this.prototype,s)??{get(){return this[t]},set(r){this[t]=r}};return{get:i,set(r){const o=i?.call(this);n?.call(this,r),this.requestUpdate(s,o,e)},configurable:!0,enumerable:!0}}static getPropertyOptions(s){return this.elementProperties.get(s)??ye}static _$Ei(){if(this.hasOwnProperty(dt("elementProperties")))return;const s=ji(this);s.finalize(),s.l!==void 0&&(this.l=[...s.l]),this.elementProperties=new Map(s.elementProperties)}static finalize(){if(this.hasOwnProperty(dt("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(dt("properties"))){const t=this.properties,e=[...Ui(t),...zi(t)];for(const i of e)this.createProperty(i,t[i])}const s=this[Symbol.metadata];if(s!==null){const t=litPropertyMetadata.get(s);if(t!==void 0)for(const[e,i]of t)this.elementProperties.set(e,i)}this._$Eh=new Map;for(const[t,e]of this.elementProperties){const i=this._$Eu(t,e);i!==void 0&&this._$Eh.set(i,t)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(s){const t=[];if(Array.isArray(s)){const e=new Set(s.flat(1/0).reverse());for(const i of e)t.unshift(be(i))}else s!==void 0&&t.push(be(s));return t}static _$Eu(s,t){const e=t.attribute;return e===!1?void 0:typeof e=="string"?e:typeof s=="string"?s.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(s=>this.enableUpdating=s),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(s=>s(this))}addController(s){(this._$EO??=new Set).add(s),this.renderRoot!==void 0&&this.isConnected&&s.hostConnected?.()}removeController(s){this._$EO?.delete(s)}_$E_(){const s=new Map,t=this.constructor.elementProperties;for(const e of t.keys())this.hasOwnProperty(e)&&(s.set(e,this[e]),delete this[e]);s.size>0&&(this._$Ep=s)}createRenderRoot(){const s=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return Pi(s,this.constructor.elementStyles),s}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(s=>s.hostConnected?.())}enableUpdating(s){}disconnectedCallback(){this._$EO?.forEach(s=>s.hostDisconnected?.())}attributeChangedCallback(s,t,e){this._$AK(s,e)}_$ET(s,t){const e=this.constructor.elementProperties.get(s),i=this.constructor._$Eu(s,e);if(i!==void 0&&e.reflect===!0){const n=(e.converter?.toAttribute!==void 0?e.converter:_t).toAttribute(t,e.type);this._$Em=s,n==null?this.removeAttribute(i):this.setAttribute(i,n),this._$Em=null}}_$AK(s,t){const e=this.constructor,i=e._$Eh.get(s);if(i!==void 0&&this._$Em!==i){const n=e.getPropertyOptions(i),r=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:_t;this._$Em=i;const o=r.fromAttribute(t,n.type);this[i]=o??this._$Ej?.get(i)??o,this._$Em=null}}requestUpdate(s,t,e,i=!1,n){if(s!==void 0){const r=this.constructor;if(i===!1&&(n=this[s]),e??=r.getPropertyOptions(s),!((e.hasChanged??Ft)(n,t)||e.useDefault&&e.reflect&&n===this._$Ej?.get(s)&&!this.hasAttribute(r._$Eu(s,e))))return;this.C(s,t,e)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(s,t,{useDefault:e,reflect:i,wrapped:n},r){e&&!(this._$Ej??=new Map).has(s)&&(this._$Ej.set(s,r??t??this[s]),n!==!0||r!==void 0)||(this._$AL.has(s)||(this.hasUpdated||e||(t=void 0),this._$AL.set(s,t)),i===!0&&this._$Em!==s&&(this._$Eq??=new Set).add(s))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(t){Promise.reject(t)}const s=this.scheduleUpdate();return s!=null&&await s,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[i,n]of this._$Ep)this[i]=n;this._$Ep=void 0}const e=this.constructor.elementProperties;if(e.size>0)for(const[i,n]of e){const{wrapped:r}=n,o=this[i];r!==!0||this._$AL.has(i)||o===void 0||this.C(i,void 0,n,o)}}let s=!1;const t=this._$AL;try{s=this.shouldUpdate(t),s?(this.willUpdate(t),this._$EO?.forEach(e=>e.hostUpdate?.()),this.update(t)):this._$EM()}catch(e){throw s=!1,this._$EM(),e}s&&this._$AE(t)}willUpdate(s){}_$AE(s){this._$EO?.forEach(t=>t.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(s)),this.updated(s)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(s){return!0}update(s){this._$Eq&&=this._$Eq.forEach(t=>this._$ET(t,this[t])),this._$EM()}updated(s){}firstUpdated(s){}};et.elementStyles=[],et.shadowRootOptions={mode:"open"},et[dt("elementProperties")]=new Map,et[dt("finalized")]=new Map,Vi?.({ReactiveElement:et}),($t.reactiveElementVersions??=[]).push("2.1.2");const qt=globalThis,ke=s=>s,wt=qt.trustedTypes,xe=wt?wt.createPolicy("lit-html",{createHTML:s=>s}):void 0,$e="$lit$",V=`lit$${Math.random().toFixed(9).slice(2)}$`,_e="?"+V,Bi=`<${_e}>`,F=document,ht=()=>F.createComment(""),pt=s=>s===null||typeof s!="object"&&typeof s!="function",Zt=Array.isArray,Ki=s=>Zt(s)||typeof s?.[Symbol.iterator]=="function",Wt=`[ 	
\f\r]`,ut=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,we=/-->/g,Me=/>/g,q=RegExp(`>|${Wt}(?:([^\\s"'>=/]+)(${Wt}*=${Wt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),Ae=/'/g,Se=/"/g,Ce=/^(?:script|style|textarea|title)$/i,Le=s=>(t,...e)=>({_$litType$:s,strings:t,values:e}),d=Le(1),L=Le(2),it=Symbol.for("lit-noChange"),g=Symbol.for("lit-nothing"),Ee=new WeakMap,Z=F.createTreeWalker(F,129);function Oe(s,t){if(!Zt(s)||!s.hasOwnProperty("raw"))throw Error("invalid template strings array");return xe!==void 0?xe.createHTML(t):t}const Gi=(s,t)=>{const e=s.length-1,i=[];let n,r=t===2?"<svg>":t===3?"<math>":"",o=ut;for(let l=0;l<e;l++){const c=s[l];let h,u,p=-1,m=0;for(;m<c.length&&(o.lastIndex=m,u=o.exec(c),u!==null);)m=o.lastIndex,o===ut?u[1]==="!--"?o=we:u[1]!==void 0?o=Me:u[2]!==void 0?(Ce.test(u[2])&&(n=RegExp("</"+u[2],"g")),o=q):u[3]!==void 0&&(o=q):o===q?u[0]===">"?(o=n??ut,p=-1):u[1]===void 0?p=-2:(p=o.lastIndex-u[2].length,h=u[1],o=u[3]===void 0?q:u[3]==='"'?Se:Ae):o===Se||o===Ae?o=q:o===we||o===Me?o=ut:(o=q,n=void 0);const b=o===q&&s[l+1].startsWith("/>")?" ":"";r+=o===ut?c+Bi:p>=0?(i.push(h),c.slice(0,p)+$e+c.slice(p)+V+b):c+V+(p===-2?l:b)}return[Oe(s,r+(s[e]||"<?>")+(t===2?"</svg>":t===3?"</math>":"")),i]};class yt{constructor({strings:t,_$litType$:e},i){let n;this.parts=[];let r=0,o=0;const l=t.length-1,c=this.parts,[h,u]=Gi(t,e);if(this.el=yt.createElement(h,i),Z.currentNode=this.el.content,e===2||e===3){const p=this.el.content.firstChild;p.replaceWith(...p.childNodes)}for(;(n=Z.nextNode())!==null&&c.length<l;){if(n.nodeType===1){if(n.hasAttributes())for(const p of n.getAttributeNames())if(p.endsWith($e)){const m=u[o++],b=n.getAttribute(p).split(V),f=/([.?@])?(.*)/.exec(m);c.push({type:1,index:r,name:f[2],strings:b,ctor:f[1]==="."?qi:f[1]==="?"?Zi:f[1]==="@"?Wi:Mt}),n.removeAttribute(p)}else p.startsWith(V)&&(c.push({type:6,index:r}),n.removeAttribute(p));if(Ce.test(n.tagName)){const p=n.textContent.split(V),m=p.length-1;if(m>0){n.textContent=wt?wt.emptyScript:"";for(let b=0;b<m;b++)n.append(p[b],ht()),Z.nextNode(),c.push({type:2,index:++r});n.append(p[m],ht())}}}else if(n.nodeType===8)if(n.data===_e)c.push({type:2,index:r});else{let p=-1;for(;(p=n.data.indexOf(V,p+1))!==-1;)c.push({type:7,index:r}),p+=V.length-1}r++}}static createElement(t,e){const i=F.createElement("template");return i.innerHTML=t,i}}function st(s,t,e=s,i){if(t===it)return t;let n=i!==void 0?e._$Co?.[i]:e._$Cl;const r=pt(t)?void 0:t._$litDirective$;return n?.constructor!==r&&(n?._$AO?.(!1),r===void 0?n=void 0:(n=new r(s),n._$AT(s,e,i)),i!==void 0?(e._$Co??=[])[i]=n:e._$Cl=n),n!==void 0&&(t=st(s,n._$AS(s,t.values),n,i)),t}let Fi=class{constructor(s,t){this._$AV=[],this._$AN=void 0,this._$AD=s,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(s){const{el:{content:t},parts:e}=this._$AD,i=(s?.creationScope??F).importNode(t,!0);Z.currentNode=i;let n=Z.nextNode(),r=0,o=0,l=e[0];for(;l!==void 0;){if(r===l.index){let c;l.type===2?c=new kt(n,n.nextSibling,this,s):l.type===1?c=new l.ctor(n,l.name,l.strings,this,s):l.type===6&&(c=new Xi(n,this,s)),this._$AV.push(c),l=e[++o]}r!==l?.index&&(n=Z.nextNode(),r++)}return Z.currentNode=F,i}p(s){let t=0;for(const e of this._$AV)e!==void 0&&(e.strings!==void 0?(e._$AI(s,e,t),t+=e.strings.length-2):e._$AI(s[t])),t++}};class kt{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(t,e,i,n){this.type=2,this._$AH=g,this._$AN=void 0,this._$AA=t,this._$AB=e,this._$AM=i,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let t=this._$AA.parentNode;const e=this._$AM;return e!==void 0&&t?.nodeType===11&&(t=e.parentNode),t}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(t,e=this){t=st(this,t,e),pt(t)?t===g||t==null||t===""?(this._$AH!==g&&this._$AR(),this._$AH=g):t!==this._$AH&&t!==it&&this._(t):t._$litType$!==void 0?this.$(t):t.nodeType!==void 0?this.T(t):Ki(t)?this.k(t):this._(t)}O(t){return this._$AA.parentNode.insertBefore(t,this._$AB)}T(t){this._$AH!==t&&(this._$AR(),this._$AH=this.O(t))}_(t){this._$AH!==g&&pt(this._$AH)?this._$AA.nextSibling.data=t:this.T(F.createTextNode(t)),this._$AH=t}$(t){const{values:e,_$litType$:i}=t,n=typeof i=="number"?this._$AC(t):(i.el===void 0&&(i.el=yt.createElement(Oe(i.h,i.h[0]),this.options)),i);if(this._$AH?._$AD===n)this._$AH.p(e);else{const r=new Fi(n,this),o=r.u(this.options);r.p(e),this.T(o),this._$AH=r}}_$AC(t){let e=Ee.get(t.strings);return e===void 0&&Ee.set(t.strings,e=new yt(t)),e}k(t){Zt(this._$AH)||(this._$AH=[],this._$AR());const e=this._$AH;let i,n=0;for(const r of t)n===e.length?e.push(i=new kt(this.O(ht()),this.O(ht()),this,this.options)):i=e[n],i._$AI(r),n++;n<e.length&&(this._$AR(i&&i._$AB.nextSibling,n),e.length=n)}_$AR(t=this._$AA.nextSibling,e){for(this._$AP?.(!1,!0,e);t!==this._$AB;){const i=ke(t).nextSibling;ke(t).remove(),t=i}}setConnected(t){this._$AM===void 0&&(this._$Cv=t,this._$AP?.(t))}}let Mt=class{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(s,t,e,i,n){this.type=1,this._$AH=g,this._$AN=void 0,this.element=s,this.name=t,this._$AM=i,this.options=n,e.length>2||e[0]!==""||e[1]!==""?(this._$AH=Array(e.length-1).fill(new String),this.strings=e):this._$AH=g}_$AI(s,t=this,e,i){const n=this.strings;let r=!1;if(n===void 0)s=st(this,s,t,0),r=!pt(s)||s!==this._$AH&&s!==it,r&&(this._$AH=s);else{const o=s;let l,c;for(s=n[0],l=0;l<n.length-1;l++)c=st(this,o[e+l],t,l),c===it&&(c=this._$AH[l]),r||=!pt(c)||c!==this._$AH[l],c===g?s=g:s!==g&&(s+=(c??"")+n[l+1]),this._$AH[l]=c}r&&!i&&this.j(s)}j(s){s===g?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,s??"")}};class qi extends Mt{constructor(){super(...arguments),this.type=3}j(t){this.element[this.name]=t===g?void 0:t}}let Zi=class extends Mt{constructor(){super(...arguments),this.type=4}j(s){this.element.toggleAttribute(this.name,!!s&&s!==g)}};class Wi extends Mt{constructor(t,e,i,n,r){super(t,e,i,n,r),this.type=5}_$AI(t,e=this){if((t=st(this,t,e,0)??g)===it)return;const i=this._$AH,n=t===g&&i!==g||t.capture!==i.capture||t.once!==i.once||t.passive!==i.passive,r=t!==g&&(i===g||n);n&&this.element.removeEventListener(this.name,this,i),r&&this.element.addEventListener(this.name,this,t),this._$AH=t}handleEvent(t){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,t):this._$AH.handleEvent(t)}}class Xi{constructor(t,e,i){this.element=t,this.type=6,this._$AN=void 0,this._$AM=e,this.options=i}get _$AU(){return this._$AM._$AU}_$AI(t){st(this,t)}}const Yi=qt.litHtmlPolyfillSupport;Yi?.(yt,kt),(qt.litHtmlVersions??=[]).push("3.3.3");const Ji=(s,t,e)=>{const i=e?.renderBefore??t;let n=i._$litPart$;if(n===void 0){const r=e?.renderBefore??null;i._$litPart$=n=new kt(t.insertBefore(ht(),r),r,void 0,e??{})}return n._$AI(s),n},Xt=globalThis;class gt extends et{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const t=super.createRenderRoot();return this.renderOptions.renderBefore??=t.firstChild,t}update(t){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(t),this._$Do=Ji(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return it}}gt._$litElement$=!0,gt.finalized=!0,Xt.litElementHydrateSupport?.({LitElement:gt});const Qi=Xt.litElementPolyfillSupport;Qi?.({LitElement:gt}),(Xt.litElementVersions??=[]).push("4.2.2");const ts={attribute:!0,type:String,converter:_t,reflect:!1,hasChanged:Ft},es=(s=ts,t,e)=>{const{kind:i,metadata:n}=e;let r=globalThis.litPropertyMetadata.get(n);if(r===void 0&&globalThis.litPropertyMetadata.set(n,r=new Map),i==="setter"&&((s=Object.create(s)).wrapped=!0),r.set(e.name,s),i==="accessor"){const{name:o}=e;return{set(l){const c=t.get.call(this);t.set.call(this,l),this.requestUpdate(o,c,s,!0,l)},init(l){return l!==void 0&&this.C(o,void 0,s,l),l}}}if(i==="setter"){const{name:o}=e;return function(l){const c=this[o];t.call(this,l),this.requestUpdate(o,c,s,!0,l)}}throw Error("Unsupported decorator location: "+i)};function O(s){return(t,e)=>typeof e=="object"?es(s,t,e):((i,n,r)=>{const o=n.hasOwnProperty(r);return n.constructor.createProperty(r,i),o?Object.getOwnPropertyDescriptor(n,r):void 0})(s,t,e)}function M(s){return O({...s,state:!0,attribute:!1})}const is="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",ss="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",At="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",Te="M8,5.14V19.14L19,12.14L8,5.14Z",Ie="M18,18H6V6H18V18Z",ns="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",St="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",Ct="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",rs="M12,5.69L17,10.19V18H15V12H9V18H7V10.19L12,5.69M12,3L2,12H5V20H11V14H13V20H19V12H22L12,3Z",as="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",Pe="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",os="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",ls="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z";function k(s,t=24){return d`<svg class="icon" viewBox="0 0 24 24" width=${t} height=${t} aria-hidden="true" focusable="false"><path fill="currentColor" d=${s}></path></svg>`}const cs="M13,3A9,9 0 0,0 4,12H1L4.89,15.89L4.96,16.03L9,12H6A7,7 0 0,1 13,5A7,7 0 0,1 20,12A7,7 0 0,1 13,19C11.07,19 9.32,18.21 8.06,16.94L6.64,18.36C8.27,20 10.5,21 13,21A9,9 0 0,0 22,12A9,9 0 0,0 13,3M12,8V13L16.28,15.54L17,14.33L13.5,12.25V8H12Z",De="M7.41,8.58L12,13.17L16.59,8.58L18,10L12,16L6,10L7.41,8.58Z",ds="M19,19H5V8H19M16,1V3H8V1H6V3H5C3.89,3 3,3.89 3,5V19A2,2 0 0,0 5,21H19A2,2 0 0,0 21,19V5C21,3.89 20.1,3 19,3H18V1",hs="M12.5,8C9.85,8 7.45,9 5.6,10.6L2,7V16H11L7.38,12.38C8.77,11.22 10.54,10.5 12.5,10.5C16.04,10.5 19.05,12.81 20.1,16L22.47,15.22C21.08,11.03 17.15,8 12.5,8Z",T=C`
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

  /* --- one look for every control ---
   * Every control is 40 px high with one radius, and neutral by default. The accent colour only marks what is
   * selected, the one main action and text links; the lights supply the rest of the colour. */
  :host {
    --r: 10px;
    --fill: color-mix(in srgb, var(--kl-text) 7%, transparent);
    --fill-2: color-mix(in srgb, var(--kl-text) 13%, transparent);
    /* The theme's accent, deep enough for white text; and mixed with the text colour, so links read on any theme. */
    --accent: color-mix(in srgb, var(--kl-primary) 72%, black);
    --link: color-mix(in srgb, var(--kl-primary) 65%, var(--kl-text));
    --tint: color-mix(in srgb, var(--kl-primary) 16%, transparent);
    --night: #17161a;
    -webkit-tap-highlight-color: transparent;
  }
  button, select, a, input { touch-action: manipulation; }
  h2 { font-size: 20px; }
  h2, h3 { text-wrap: balance; }
  .card { padding: 20px; }
  .ellipsis { min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }

  .btn { min-height: 40px; border: 0; border-radius: var(--r); background: var(--fill); color: var(--kl-text); }
  .btn:hover:not(:disabled) { background: var(--fill-2); }
  .btn[aria-pressed="true"], .btn[aria-expanded="true"] { background: var(--tint); }
  .btn.primary { background: var(--accent); color: #fff; }
  .btn.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--accent) 88%, black); }
  .btn.danger.primary:hover:not(:disabled) { background: color-mix(in srgb, var(--kl-error) 85%, black); }
  .icon-btn { border-radius: var(--r); color: var(--kl-text-2); transition: background-color 0.15s; }
  .icon-btn:hover:not(:disabled) { background: var(--fill); color: var(--kl-text); }
  .icon-btn[aria-pressed="true"] { background: var(--tint); color: var(--kl-text); }
  .icon-btn.danger:hover:not(:disabled) { color: var(--kl-error); }
  .link { border: 0; background: none; padding: 4px 0; color: var(--link); font-weight: 500; cursor: pointer; }
  .link:hover { text-decoration: underline; }

  .segmented { border: 0; border-radius: var(--r); background: var(--fill); padding: 3px; gap: 2px; flex-wrap: nowrap; }
  .segmented button { flex: 1; border: 0; border-radius: 7px; min-height: 34px; padding: 0 14px; white-space: nowrap; color: var(--kl-text-2); transition: background-color 0.15s; }
  .segmented button:hover { color: var(--kl-text); }
  .segmented button[aria-pressed="true"] { background: color-mix(in srgb, white 14%, var(--kl-card)); color: var(--kl-text); box-shadow: 0 1px 3px rgb(0 0 0 / 0.2); }

  .field, label.field { gap: 6px; }
  input[type="number"] { appearance: textfield; font-variant-numeric: tabular-nums; }
  input[type="number"]::-webkit-inner-spin-button { appearance: none; }
  input[type="text"], input[type="number"], input[type="time"], select { background-color: var(--fill); border: 0; border-radius: var(--r); padding: 0 12px; height: 40px; }
  input[type="text"]:hover, input[type="number"]:hover, input[type="time"]:hover, select:hover { background-color: var(--fill-2); }
  input:focus, select:focus { border: 0; }
  input:focus-visible, select:focus-visible { outline: 2px solid var(--kl-primary); outline-offset: 1px; }
  /* Safari on iPhone sizes its own time control past the field; without its appearance it behaves like the others. */
  input[type="time"] { appearance: none; -webkit-appearance: none; box-sizing: border-box; display: inline-flex; align-items: center; max-width: 100%; color-scheme: inherit; font-variant-numeric: tabular-nums; }
  input[type="time"]::-webkit-date-and-time-value { text-align: left; margin: 0; }
  /* Below 16px, Safari on iPhone zooms the page in when a field gets focus. */
  @media (pointer: coarse) { input[type="text"], input[type="number"], input[type="time"], select { font-size: 16px; } }
  input[type="time"]::-webkit-calendar-picker-indicator { opacity: 0.5; margin-inline-start: 0; }
  select {
    appearance: none; padding-right: 32px; text-overflow: ellipsis;
    background-image: url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' fill='none' stroke='%23888' stroke-width='2'%3E%3Cpath d='M1 1l5 5 5-5'/%3E%3C/svg%3E");
    background-repeat: no-repeat; background-position: right 12px center;
  }
  option { background: var(--kl-card); color: var(--kl-text); }
  input[type="range"] { appearance: none; height: 24px; margin: 0; background: linear-gradient(var(--fill-2), var(--fill-2)) center / 100% 4px no-repeat; }
  input[type="range"]::-webkit-slider-thumb { appearance: none; width: 20px; height: 20px; border-radius: 50%; background: var(--accent); border: 3px solid var(--kl-card); box-shadow: 0 0 0 1px var(--fill-2); }
  input[type="range"]::-moz-range-thumb { width: 14px; height: 14px; border-radius: 50%; background: var(--accent); border: 3px solid var(--kl-card); }
  input[type="checkbox"], input[type="radio"] { accent-color: var(--accent); }
  .pill, .pt { -webkit-touch-callout: none; user-select: none; -webkit-user-select: none; }
  /* Held by a finger: lifted, with its time above the fingertip. */
  .pill.held { z-index: 3; box-shadow: 0 0 0 4px var(--tint), 0 6px 16px rgb(0 0 0 / 0.35); }
  .pill.held::before { content: attr(data-time); position: absolute; bottom: calc(100% + 14px); left: 50%; transform: translateX(-50%); padding: 6px 12px; border-radius: var(--r); background: var(--accent); color: #fff; font-size: 18px; font-weight: 500; line-height: 1.2; font-variant-numeric: tabular-nums; pointer-events: none; }
  .issue { border-radius: var(--r); padding: 8px 8px 8px 14px; align-items: center; font-size: 14px; }

  @keyframes rise { from { opacity: 0; transform: translateY(8px); } }
  .rise { animation: rise 0.18s ease-out; }
  @media (prefers-reduced-motion: reduce) { *, *::before { animation: none !important; transition: none !important; } }
`,He=2700,Ne=1e3,Ue=15e3,ps=6/29,ze=24389/27,je=[[.4124564,.3575761,.1804375],[.2126729,.7151522,.072175],[.0193339,.119192,.9503041]],us=[[3.2404542,-1.5371385,-.4985314],[-.969266,1.8760108,.041556],[.0556434,-.2040259,1.0572252]],Lt=(s,t,e)=>s+(t-s)*e,nt=(s,t,e)=>Math.min(Math.max(s,t),e),Yt=(s,t)=>s.map(e=>e[0]*t[0]+e[1]*t[1]+e[2]*t[2]);function Re(s){const t=nt(s,0,100)/100;return t>ps**3?116*Math.cbrt(t)-16:t*ze}function gs(s){const t=nt(s,0,100);return t>8?100*((t+16)/116)**3:100*t/ze}const ms=s=>{const t=nt(s,0,1);return t<=.0031308?12.92*t:1.055*t**(1/2.4)-.055},Et=s=>s.map(t=>{const e=nt(t,0,255)/255;return e<=.04045?e/12.92:((e+.055)/1.055)**2.4}),Jt=s=>s.map(t=>Math.round(ms(t)*255));function Ve(s){return[(.860117757+.000154118254*s+128641212e-15*s*s)/(1+.000842420235*s+708145163e-15*s*s),(.317398726+422806245e-13*s+420481691e-16*s*s)/(1-289741816e-13*s+161456053e-15*s*s)]}function W(s){const[t,e]=Ve(nt(s,Ne,Ue)),i=2*t-8*e+4,n=3*t/i,r=2*e/i,o=Yt(us,[n/r,1,(1-n-r)/r]).map(c=>Math.max(c,0)),l=Math.max(...o);return Jt(o.map(c=>c/l))}const Be=new Map;function fs(s){const t=s.join();let e=Be.get(t);return e===void 0&&Be.set(t,e=bs(s)),e}function bs(s){const[t,e,i]=Yt(je,Et(s)),n=t+15*e+3*i;if(n<=1e-9)return He;const r=4*t/n,o=6*e/n,l=f=>{const[$,x]=Ve(1e6/f);return($-r)**2+(x-o)**2},c=1e6/Ue,h=1e6/Ne;let u=h;for(let f=c;f<h;f+=5)l(f)<l(u)&&(u=f);let p=Math.max(c,u-5),m=Math.min(h,u+5);const b=(Math.sqrt(5)-1)/2;for(let f=0;f<40;f++){const $=m-b*(m-p),x=p+b*(m-p);l($)<l(x)?m=x:p=$}return 1e6/((p+m)/2)}function Ke(s){const[t,e,i]=Et(s),n=Math.cbrt(.4122214708*t+.5363325363*e+.0514459929*i),r=Math.cbrt(.2119034982*t+.6806995451*e+.1073969566*i),o=Math.cbrt(.0883024619*t+.2817188376*e+.6299787005*i);return[.2104542553*n+.793617785*r-.0040720468*o,1.9779984951*n-2.428592205*r+.4505937099*o,.0259040371*n+.7827717662*r-.808675766*o]}function vs([s,t,e]){const i=(s+.3963377774*t+.2158037573*e)**3,n=(s-.1055613458*t-.0638541728*e)**3,r=(s-.0894841775*t-1.291485548*e)**3;return Jt([4.0767416621*i-3.3077115913*n+.2309699292*r,-1.2684380046*i+2.6097574011*n-.3413193965*r,-.0041960863*i-.7034186147*n+1.707614701*r])}function ys(s,t,e){const[i,n]=[Ke(s),Ke(t)],r=vs(i.map((c,h)=>Lt(c,n[h],e))),o=Math.max(...r);if(o<=0)return r;const l=Lt(Math.max(...s),Math.max(...t),e);return r.map(c=>Math.min(255,Math.round(c*l/o)))}function ks(s){const t=Yt(je,Et(s))[1];return 1.05/(t+.05)>(t+.05)/.0571}function xs(s,t,e,i){if(!s||t<=0)return[0,0,0];const n=nt(t,0,100)/100;return Jt(Et(i??W(e||He)).map(r=>r*n))}function I(){const s=new Uint8Array(10);(globalThis.crypto??window.crypto).getRandomValues(s);const t="abcdefghijklmnopqrstuvwxyz0123456789";let e=t[s[0]%26];for(let i=1;i<s.length;i++)e+=t[s[i]%t.length];return e}const mt=s=>structuredClone(s);function Qt(s,t){let e;const i=(...n)=>{window.clearTimeout(e),e=window.setTimeout(()=>s(...n),t)};return i.cancel=()=>window.clearTimeout(e),i}const te=1440;function E(s){if(!s)return null;const t=/^(\d{1,2}):(\d{2})/.exec(s);return t?Number(t[1])*60+Number(t[2]):null}function y(s){const t=(Math.round(s)%te+te)%te;return`${String(Math.floor(t/60)).padStart(2,"0")}:${String(t%60).padStart(2,"0")}`}function $s(s){if(!s)return"";const t=s>0?"+":"\u2212",e=Math.abs(Math.round(s)),i=Math.floor(e/60),n=e%60;return` ${t} ${i?`${i} h`:""}${i&&n?" ":""}${n?`${n} min`:""}`}function ee(s){const t=new Date;try{const e=new Intl.DateTimeFormat("en-CA",{timeZone:s,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(t),i=n=>e.find(r=>r.type===n)?.value??"00";return{date:`${i("year")}-${i("month")}-${i("day")}`,minute:Number(i("hour"))*60+Number(i("minute"))}}catch{const e=i=>String(i).padStart(2,"0");return{date:`${t.getFullYear()}-${e(t.getMonth()+1)}-${e(t.getDate())}`,minute:t.getHours()*60+t.getMinutes()}}}const Ge=s=>String(s).padStart(2,"0");function ie(s,t){const e=new Date(Date.UTC(s,0,t));return`${e.getUTCFullYear()}-${Ge(e.getUTCMonth()+1)}-${Ge(e.getUTCDate())}`}function Ot(s){const[t,e,i]=s.split("-").map(Number);return Math.round((Date.UTC(t,e-1,i)-Date.UTC(t,0,1))/864e5)+1}function _s(s){return s%4===0&&s%100!==0||s%400===0?366:365}function ws(s){const[t,e,i]=s.split("-").map(Number);return(new Date(Date.UTC(t,e-1,i)).getUTCDay()+6)%7}function Tt(s,t){const[e,i,n]=s.split("-").map(Number);try{return new Intl.DateTimeFormat(t||void 0,{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(e,i-1,n)))}catch{return s}}const It=["Mo","Tu","We","Th","Fr","Sa","Su"],Ms=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],As={enforce:{label:"Enforce",help:"Put the light back on the Timeline after a Manual Change."},hold_light:{label:"Hold Light",help:"Put only the changed light on Manual Hold."},hold_group:{label:"Hold Group",help:"Put the whole Light Group on Manual Hold."}},Fe={dawn:"Dawn",sunrise:"Sunrise",noon:"Solar noon",sunset:"Sunset",dusk:"Dusk",elevation:"Sun elevation"},qe={linear:"Linear",ease_in:"Ease in",ease_out:"Ease out",ease_in_out:"Ease in-out"};function Ss([s,t,e]){return`#${[s,t,e].map(i=>Math.max(0,Math.min(255,Math.round(i))).toString(16).padStart(2,"0")).join("")}`}function Cs(s){const t=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(s.trim());return t?[parseInt(t[1],16),parseInt(t[2],16),parseInt(t[3],16)]:[255,255,255]}const Pt=s=>`rgb(${s[0]}, ${s[1]}, ${s[2]})`,Ls={brightness:!0,color_temp:!1,color:!1,min_kelvin:null,max_kelvin:null},Ze=2e3,We=6500;function rt(){return{on:null,brightness:null,color_temp_kelvin:null,rgb_color:null}}function Es(s){if(!s.length)return{brightness:!0,color_temp:!0,color:!0,min_kelvin:Ze,max_kelvin:We};const t=s.filter(n=>n.color_temp),e=t.map(n=>n.min_kelvin??Ze),i=t.map(n=>n.max_kelvin??We);return{brightness:s.some(n=>n.brightness),color_temp:t.length>0,color:s.some(n=>n.color),min_kelvin:t.length?Math.min(...e):null,max_kelvin:t.length?Math.max(...i):null}}function Os(s,t){const e=s??rt();if(!t)return{...e};const i=t.color_temp_kelvin!==null||t.rgb_color!==null;return{on:t.on??e.on,brightness:t.brightness??e.brightness,color_temp_kelvin:i?t.color_temp_kelvin:e.color_temp_kelvin,rgb_color:i?t.rgb_color:e.rgb_color}}function Ts(s,t){return{...s,brightness:t.brightness?s.brightness:null,color_temp_kelvin:t.color_temp?s.color_temp_kelvin:null,rgb_color:t.color?s.rgb_color:null}}function Is(s,t){if(s.on===!1||s.brightness===0)return null;let e=[255,244,229];s.rgb_color?e=s.rgb_color:s.color_temp_kelvin&&(e=W(s.color_temp_kelvin));const i=.25+.75*((s.brightness??100)/100);return e.map(n=>Math.round(n*i))}const Dt=s=>s.severity==="error";function P(s,t){customElements.get(s)||customElements.define(s,t)}const S="keyframe_lights",Ps=s=>s.connection.sendMessagePromise({type:`${S}/config`}),Xe=s=>s.connection.sendMessagePromise({type:`${S}/lights`}),Ds=(s,t)=>s.connection.sendMessagePromise({type:`${S}/validate`,group:t}),Hs=(s,t)=>s.connection.sendMessagePromise({type:`${S}/group/save`,group:t}),Ns=(s,t)=>s.connection.sendMessagePromise({type:`${S}/group/delete`,group_id:t}),Us=(s,t,e,i,n=5)=>s.connection.sendMessagePromise({type:`${S}/evaluate`,group:t,timeline_id:e,date:i,step_minutes:n}),zs=(s,t)=>s.connection.sendMessagePromise({type:`${S}/capture`,entity_ids:t}),js=(s,t)=>s.connection.subscribeMessage(t,{type:`${S}/status/subscribe`}),Rs=(s,t,e,i,n,r=240,o=60)=>s.connection.subscribeMessage(n,{type:`${S}/preview/play`,group:t,timeline_id:e,date:i,start_minute:r,duration_s:o}),Vs=(s,t,e)=>s.connection.sendMessagePromise({type:`${S}/preview/scene`,group:t,scene:e}),Bs=(s,t)=>s.connection.sendMessagePromise({type:`${S}/preview/stop`,group_id:t}),Ks=(s,t,e)=>s.connection.sendMessagePromise({type:`${S}/hold/release`,group_id:t,...e?{entity_id:e}:{}}),Gs=(s,t,e,i=!1)=>s.connection.sendMessagePromise({type:`${S}/timeline/select`,group_id:t,timeline_id:e,turn_on:i});function se(s){if(s&&typeof s=="object"&&"code"in s){const t=s.code;return typeof t=="string"?t:t!=null?String(t):void 0}}function X(s){return s&&typeof s=="object"&&"message"in s&&typeof s.message=="string"?s.message:typeof s=="string"?s:"Unknown error"}function Ye(){return{kind:"blend",fade_minutes:10,easing:{preset:"linear",bezier:null}}}function Je(s){return{id:I(),name:s,default:{on:!0,brightness:80,color_temp_kelvin:null,rgb_color:null},lights:{}}}function Fs(){return{event:"sunset",elevation:null,direction:null,offset_minutes:0,compression:100,clamp:null}}function Ht(s,t){return{id:I(),scene_id:s,kind:"clock",clock_time:t,sun:null,transition:Ye(),auto_on:!1,reset_dimmer:!1}}function qs(s){return{id:I(),scene_id:s,kind:"solar",clock_time:null,sun:Fs(),transition:Ye(),auto_on:!1,reset_dimmer:!1}}function Zs(s,t){return{id:I(),name:s,weekdays:t,keyframes:[]}}function Ws(s){const t={id:I(),name:"Day",default:{on:!0,brightness:100,color_temp_kelvin:4e3,rgb_color:null},lights:{}},e={id:I(),name:"Evening",default:{on:!0,brightness:45,color_temp_kelvin:2700,rgb_color:null},lights:{}},i=Zs("Every day",[0,1,2,3,4,5,6]);return i.keyframes=[Ht(t.id,"07:00"),Ht(e.id,"20:00")],{id:I(),name:s,lights:[],hold_policy:"hold_group",hold_release_minutes:0,boost_color:"timeline",update_interval_s:30,scenes:{[t.id]:t,[e.id]:e},timelines:{[i.id]:i},dimmer_responses:{},light_options:{}}}const ne=Math.PI/180,Xs=864e5,Qe=new Map;function Ys(s,t,e,i){const n=`${s}|${t}-${e}-${i}`,r=Qe.get(n);if(r!==void 0)return r;const o=new Date(Date.UTC(t,e-1,i,12)),l=new Intl.DateTimeFormat("en-US",{timeZone:s,hourCycle:"h23",year:"numeric",month:"numeric",day:"numeric",hour:"numeric",minute:"numeric"}).formatToParts(o),c=p=>Number(l.find(m=>m.type===p)?.value),h=Date.UTC(c("year"),c("month")-1,c("day"),c("hour"),c("minute")),u=Math.round((h-o.getTime())/6e4);return Qe.set(n,u),u}function Js(s){const[t,e,i]=s.split("-").map(Number);return{y:t,m:e,d:i,n:Math.round((Date.UTC(t,e-1,i)-Date.UTC(t,0,1))/Xs)+1}}function ti(s,t){const e=new Date(Date.UTC(s,0,t));return{y:e.getUTCFullYear(),m:e.getUTCMonth()+1,d:e.getUTCDate(),n:t}}function Qs(s,t,e){const i=2*Math.PI/365*(t.n-1),n=229.18*(75e-6+.001868*Math.cos(i)-.032077*Math.sin(i)-.014615*Math.cos(2*i)-.040849*Math.sin(2*i)),r=.006918-.399912*Math.cos(i)+.070257*Math.sin(i)-.006758*Math.cos(2*i)+907e-6*Math.sin(2*i)-.002697*Math.cos(3*i)+.00148*Math.sin(3*i),o=720-4*e.longitude-n,l=Ys(e.time_zone,t.y,t.m,t.d);if(s.event==="noon")return o+l;let c,h;switch(s.event){case"sunrise":c=-.833,h=!0;break;case"sunset":c=-.833,h=!1;break;case"dawn":c=-6,h=!0;break;case"dusk":c=-6,h=!1;break;default:c=s.elevation??0,h=s.direction!=="setting"}const u=e.latitude*ne,p=(Math.sin(c*ne)-Math.sin(u)*Math.sin(r))/(Math.cos(u)*Math.cos(r));if(p<-1||p>1)return null;const m=Math.acos(p)/ne;return(h?o-4*m:o+4*m)+l}function tn(s,t,e){for(let i=0;i<=183;i++)for(const n of i?[-1,1]:[1]){const r=Qs(s,ti(t.y,t.n+n*i),e);if(r!==null)return r+s.offset_minutes}return 720+s.offset_minutes}const ei=new Map;function ii(s,t,e){const i=JSON.stringify([s.event,s.elevation,s.direction,s.offset_minutes,t,e]);let n=ei.get(i);if(!n){const r=t%4===0&&t%100!==0||t%400===0?366:365,o=Array.from({length:r},(l,c)=>tn(s,ti(t,c+1),e));n={values:o,min:Math.min(...o),max:Math.max(...o)},ei.set(i,n)}return n}function si(s,t,e){let i=e+(t-e)*Math.max(0,Math.min(100,s.compression))/100;const n=E(s.clamp?.earliest),r=E(s.clamp?.latest);return n!==null&&(i=Math.max(n,i)),r!==null&&(i=Math.min(r,i)),i}function re(s,t,e){const i=Js(t),n=ii(s,i.y,e);return si(s,n.values[i.n-1],(n.min+n.max)/2)}function en(s,t,e){if(s.kind==="clock"){const l=E(s.clock_time);return l===null?null:[l,l]}if(!s.sun)return null;const i=s.sun,n=ii(i,t,e),r=(n.min+n.max)/2,o=n.values.map(l=>si(i,l,r));return[Math.min(...o),Math.max(...o)]}function sn(s,t,e){const i=[];for(const l of s.keyframes){const c=l.kind==="clock"?E(l.clock_time):l.sun?re(l.sun,t,e):null;c!==null&&i.push({kf:l,minute:c,pinned:!1})}const n=[];let r=1440;for(let l=i.length-1;l>=0;l--)r=i[l].kf.kind==="clock"?i[l].minute:r-1,n[l]=r;let o=-1;return i.forEach((l,c)=>{if(l.kf.kind==="solar"){const h=Math.min(Math.max(l.minute,o+1),n[c]);l.pinned=Math.abs(h-l.minute)>1e-6,l.minute=h}o=l.minute}),i}function ni(s,t){let{kelvin:e,rgb:i}=s;const n=r=>Math.round(Math.min(Math.max(r,t.min_kelvin??-1/0),t.max_kelvin??1/0));return!t.brightness||!(t.color||t.color_temp)?e=i=null:i&&!t.color?[e,i]=[n(fs(i)),null]:e!==null&&!t.color_temp?[e,i]=[null,W(e)]:e!==null&&(e=n(e)),{on:s.on,brightness:!t.brightness&&s.on?100:s.brightness,kelvin:e,rgb:i}}function ri(s,t,e,i){const n=s.scenes[t],r=n.lights[e],o=r&&(r.color_temp_kelvin!==null||r.rgb_color!==null)?r:n.default,l=Math.min(Math.max(r?.brightness??n.default?.brightness??100,0),100),c=(r?.on??n.default?.on)!==!1&&l>0;return ni({on:c,brightness:c?l:0,kelvin:o?.color_temp_kelvin??null,rgb:o?.rgb_color??null},i)}function nn(s,t,e,i,n){const r=h=>3*s*h*(1-h)**2+3*e*h*h*(1-h)+h**3,o=h=>3*t*h*(1-h)**2+3*i*h*h*(1-h)+h**3;let l=0,c=1;for(let h=0;h<30;h++){const u=(l+c)/2;r(u)<n?l=u:c=u}return o((l+c)/2)}const ai={linear:[0,0,1,1],ease_in:[.42,0,1,1],ease_out:[0,0,.58,1],ease_in_out:[.42,0,.58,1]},rn=.05;function an(s,t,e,i){const n=gs(Lt(Re(s.brightness),Re(t.brightness),e)),r=n>rn,o=p=>p.on&&(p.kelvin!==null||p.rgb!==null),l=o(s)?s:t,c=o(t)?t:s;let h=null,u=null;return o(l)&&o(c)&&(!l.rgb&&!c.rgb?h=Math.round(1e6/Lt(1e6/l.kelvin,1e6/c.kelvin,e)):u=ys(l.rgb??W(l.kelvin),c.rgb??W(c.kelvin),e)),ni({on:r,brightness:r?n:0,kelvin:h,rgb:u},i)}function on(s){return{on:s.on,brightness:s.brightness,color_temp_kelvin:s.kelvin,rgb_color:s.rgb,display_rgb:xs(s.on,s.brightness,s.kelvin,s.rgb)}}class ae extends Error{}function ln(s,t,e,i,n,r){for(const p of t.keyframes){if(!s.scenes[p.scene_id])throw new ae("Keyframe uses an unknown Scene");if(p.kind==="clock"&&!p.clock_time)throw new ae("Clock Keyframe without a time");if(p.kind==="solar"&&!p.sun)throw new ae("Solar Keyframe without a Sun Event")}const o=Number(e.slice(0,4)),l=sn(t,e,n),c=l.map(p=>{const m=en(p.kf,o,n)??[p.minute,p.minute];return{keyframe_id:p.kf.id,at:y(Math.floor(p.minute+1e-6)),pinned:p.pinned,span:{earliest:y(m[0]),latest:y(m[1])}}}),h=[],u=Math.max(1,Math.min(1440,i));for(let p=0;p<1440;p+=u){if(!l.length){h.push({minute:p,lights:{}});continue}let m=[...l].reverse().find(_=>_.minute<=p),b=m?.minute??0;m||(m=l[l.length-1],b=m.minute-1440);let f=l.find(_=>_.minute>p),$=f?.minute??0;f||(f=l[0],$=f.minute+1440);const x=f.kf.transition;let z;if(x.kind==="fade"){const _=Math.max(b,$-x.fade_minutes);z=p<_?0:(p-_)/($-_||1)}else z=(p-b)/($-b||1);const j=x.easing.bezier??ai[x.easing.preset]??ai.linear,A=nn(j[0],j[1],j[2],j[3],Math.max(0,Math.min(1,z))),N={};for(const _ of s.lights){const tt=r(_),v=ri(s,m.kf.scene_id,_,tt),w=ri(s,f.kf.scene_id,_,tt);N[_]=on(an(v,w,A,tt))}h.push({minute:p,lights:N})}return{keyframes:c,samples:h}}const ft=5,D="__all__",U=s=>a.lights.find(t=>t.entity_id===s)?.name??s,bt=s=>a.lights.find(t=>t.entity_id===s)?.capabilities??Ls,cn={on:!1,brightness:null,color_temp_kelvin:null,rgb_color:null,display_rgb:[0,0,0]},dn=6e4,hn=60;function Nt(s){const t=s.sun;return t?`solar ${t.event==="elevation"?`elevation ${t.elevation??0} ${t.direction??"rising"}`:t.event} ${Math.round(t.offset_minutes??0)}`:`clock ${E(s.clock_time)}`}const B=(s,t)=>`${s}|${t}`,oi=["pointerdown","click","keydown","change"];class pn extends EventTarget{constructor(){super(...arguments),this.config={version:1,groups:{}},this.saved=this.config,this.lights=[],this.location={latitude:0,longitude:0,elevation_m:0,time_zone:"UTC"},this.status={},this.issues={},this.loaded=!1,this.loadError="",this.saving=!1,this.groupId="",this.timelineId="",this.kfId="",this.narrow=!1,this.now=ee(void 0),this.date=this.now.date,this.minute=this.now.minute,this.playing=!1,this.page="house",this.picked=new Set,this.message="",this.onLights=!1,this.past=[],this.gesture=0,this.lastEdit=-1,this.cache=new WeakMap,this.pending=new Map,this.onGesture=t=>{t.repeat||this.gesture++},this.askSoon=Qt(()=>{const t=[...this.pending];this.pending.clear();for(const[e,i]of t)this.config.groups[i.id]===i&&this.ask(i,e)},250),this.validateSoon=Qt(()=>{this.validate(this.changedIds())},400),this.sendSceneSoon=Qt(()=>{this.sendScene()},200)}connect(t){if(this.hass=t,this.connection!==t.connection){this.disconnect(),this.connection=t.connection;for(const e of oi)window.addEventListener(e,this.onGesture,!0);this.clock=setInterval(()=>this.tick(),2e4),this.unsubStatus=js(t,e=>this.set({status:e.status??{}})),this.unsubStatus.catch(()=>{}),this.load()}}disconnect(){if(this.connection){this.stop(),this.set({onLights:!1}),this.connection=void 0;for(const t of oi)window.removeEventListener(t,this.onGesture,!0);clearInterval(this.clock),this.unsubStatus?.then(t=>t()).catch(()=>{}),this.unsubStatus=void 0}}async load(){if(this.hass){try{const[t,e]=await Promise.all([Ps(this.hass),Xe(this.hass)]);this.lights=e.lights,this.location=t.location,this.now=ee(this.location.time_zone),this.minute=this.now.minute,this.cache=new WeakMap,!this.loaded&&(this.date=this.now.date),this.loaded=!0,this.loadError="",this.dirty||(this.config=this.saved=t.config,this.past=[],this.lastEdit=-1,this.issues={},this.settle(),Object.keys(this.config.groups).length||(this.page="setup"),this.validate(Object.keys(this.config.groups)))}catch(t){const e=se(t);this.loadError=e==="unauthorized"?"Only administrators can edit Keyframe Lights.":e==="not_loaded"||e==="unknown_command"?"The Keyframe Lights integration isn\u2019t loaded. Check Settings \u25B8 Devices & services.":X(t)}this.emit()}}tick(){const t=this.now.date;this.now=ee(this.location.time_zone),this.date===t&&(this.date=this.now.date),this.playing||(this.minute=this.now.minute),this.emit()}emit(){this.syncLights(),this.dispatchEvent(new Event("change"))}set(t){Object.assign(this,t),this.emit()}say(t){this.set({message:t}),setTimeout(()=>this.message===t&&this.set({message:""}),4500)}get group(){return this.config.groups[this.groupId]}get timeline(){return this.group.timelines[this.timelineId]}get kf(){return this.timeline.keyframes.find(t=>t.id===this.kfId)??this.timeline.keyframes[0]}get scene(){return this.group.scenes[this.kf.scene_id]}get dirty(){return this.config!==this.saved}get day(){return this.evaluate(this.group,this.timeline)}evaluate(t,e){const i=this.cache.get(e);if(i&&i.group===t&&i.key===this.date)return i.res;let n;try{n=ln(t,e,this.date,ft,this.location,bt)}catch{n={keyframes:[],samples:Array.from({length:1440/ft},(r,o)=>({minute:o*ft,lights:{}}))}}return this.cache.set(e,{key:this.date,group:t,res:li(n,t)}),this.config.groups[t.id]===t&&(this.pending.set(e,t),this.askSoon()),this.cache.get(e).res}async ask(t,e){if(!this.hass)return;const i=this.date;try{const n=await Us(this.hass,t,e.id,i,ft),r=this.cache.get(e);if(r?.group!==t||r.key!==i)return;r.res=li(n,t),this.emit()}catch{}}async validate(t){for(const e of t){const i=this.config.groups[e];if(!(!i||!this.hass))try{const{issues:n}=await Ds(this.hass,i);this.config.groups[e]===i&&this.setIssues(e,n)}catch{}}}setIssues(t,e){const i=n=>Object.values(this.config.groups).some(r=>r.id!==t&&r.lights.includes(n??""));this.issues={...this.issues,[t]:e.filter(n=>n.code!=="light_in_two_groups"||i(n.entity_id))},this.emit()}changedIds(){return Object.keys(this.config.groups).filter(t=>this.config.groups[t]!==this.saved.groups[t])}selectedOf(t){return this.status[t]?.selected_timeline_id??null}async select(t){if(!this.hass)return;const e=this.group;try{await Gs(this.hass,e.id,t),this.say(t?`${e.name} now always follows ${e.timelines[t]?.name}`:`${e.name} follows the weekdays again`)}catch(i){this.say(`Could not select the Timeline: ${X(i)}`)}}holdsOf(t){const e=this.status[t];return e?e.manual_hold.group?[{text:e.hold_cause?.summary||"A light was changed elsewhere.",until:e.hold_release_at?.group??null}]:e.manual_hold.lights.map(i=>({entityId:i,text:e.held_light_causes?.[i]?.summary||`${U(i)} was changed elsewhere.`,until:e.hold_release_at?.lights[i]??null})):[]}async release(t,e){if(this.hass)try{await Ks(this.hass,t,e),this.say(`Released: the Timeline drives ${e?U(e):this.config.groups[t]?.name} again`)}catch(i){this.say(se(i)==="not_found"?"The Manual Hold has already ended":`Could not release it: ${X(i)}`)}}syncLights(){const t=this.onLights&&this.hass&&this.group&&this.timeline?this.group:void 0;if(this.shownOn&&this.shownOn.groupId!==t?.id){clearInterval(this.shownOn.timer);const i=this.shownOn.groupId;this.shownOn=void 0,this.hass&&Bs(this.hass,i).catch(()=>{})}if(!t)return;const e=JSON.stringify([this.scene,t.lights]);this.shownOn?this.shownOn.key!==e&&(this.shownOn.key=e,this.sendSceneSoon()):(this.shownOn={groupId:t.id,key:e,timer:setInterval(()=>{this.sendScene()},dn)},this.sendScene())}async sendScene(){if(!(!this.hass||!this.onLights||this.shownOn?.groupId!==this.groupId))try{await Vs(this.hass,this.group,this.scene)}catch(t){this.onLights=!1,this.say(`Could not show it on the lights: ${X(t)}`)}}timelineOf(t){const e=ws(this.date),i=Object.values(t.timelines);return t.timelines[this.selectedOf(t.id)??""]||(i.find(r=>r.weekdays.includes(e))??i[0])}settle(){const t=this.config.groups;this.picked=new Set([...this.picked].filter(e=>this.resolve(e))),t[this.groupId]||(this.groupId=Object.keys(t)[0]??"",this.page!=="setup"&&(this.page="house")),this.groupId&&(this.timeline||(this.timelineId=this.timelineOf(this.group).id),this.timeline.keyframes.some(e=>e.id===this.kfId)||(this.kfId=this.current().prev.id))}selectGroup(t){this.stop(),this.groupId=t,this.onLights=!1,this.timelineId=this.timelineOf(this.group).id,this.selectActive()}go(t){this.stop(),this.set({page:t,onLights:!1})}openRoom(t,e){this.page="room",this.selectGroup(t),e&&this.set({kfId:e})}setDate(t){if(this.stop(),this.date=t,!this.group)return this.emit();const e=this.timelineOf(this.group).id;e!==this.timelineId&&(this.timelineId=e,this.kfId=this.current().prev.id),this.picked=new Set([...this.picked].filter(i=>this.resolve(i))),this.emit()}editTimeline(t){this.stop(),this.timelineId=t,this.selectActive()}selectActive(){this.kfId=this.current().prev.id,this.emit()}at(t){return E(this.day.keyframes.find(e=>e.keyframe_id===t.id)?.at)??0}current(){const t=this.timeline.keyframes,e=this.now.minute,i=[...t].reverse().find(r=>this.at(r)<=e)??t[t.length-1],n=t.find(r=>this.at(r)>e)??t[0];return{prev:i,next:n}}sampleAt(t){const e=this.day.samples;return e[Math.min(e.length-1,Math.max(0,Math.floor(t/ft)))].lights}edit(t){this.remember(this.config);const e=mt(this.group),i=e.timelines[this.timelineId];t(e,i,i.keyframes.find(n=>n.id===this.kfId)??i.keyframes[0]),this.config={...this.config,groups:{...this.config.groups,[e.id]:e}},this.emit()}remember(t){this.validateSoon(),this.gesture!==this.lastEdit&&(this.past=[...this.past.slice(-49),t]),this.lastEdit=this.gesture}get canUndo(){return this.past.length>0}undo(){const t=this.past.pop();t&&(this.lastEdit=-1,this.config=t,this.page==="setup"&&(this.page="house"),this.settle(),this.validateSoon(),this.emit())}get overlaps(){return(this.issues[this.groupId]??[]).filter(t=>t.code==="overlap"&&t.timeline_id===this.timelineId&&t.keyframe_ids.length===2&&t.keyframe_ids.every(e=>this.timeline.keyframes.some(i=>i.id===e)))}get otherIssues(){const t=new Set(this.overlaps);return(this.issues[this.groupId]??[]).filter(e=>!t.has(e))}span(t){const e=y(this.at(t));return this.day.keyframes.find(i=>i.keyframe_id===t.id)?.span??{earliest:e,latest:e}}keepApart([t,e]){const i=l=>this.timeline.keyframes.find(c=>c.id===l),[n,r]=[i(t),i(e)],o=l=>E(l);this.edit((l,c)=>{const[h,u]=[t,e].map(m=>c.keyframes.find(b=>b.id===m)),p=n.sun&&r.sun?Math.round((this.at(n)+this.at(r))/2):null;u.sun&&(u.sun.clamp={latest:u.sun.clamp?.latest??null,earliest:y(p??o(this.span(n).latest)+5)}),h.sun&&(h.sun.clamp={earliest:h.sun.clamp?.earliest??null,latest:y(p!==null?p-5:o(this.span(r).earliest)-5)})})}useScene(t){this.edit((e,i,n)=>n.scene_id=t)}async capture(){if(!this.hass)return;const{groupId:t,scene:e}=this;try{const{lights:i}=await zs(this.hass,this.group.lights);if(this.groupId!==t||!this.group.scenes[e.id])return;this.gesture++,this.edit(n=>{for(const[r,o]of Object.entries(i))n.scenes[e.id].lights[r]=o})}catch(i){this.say(`Could not read the lights: ${X(i)}`)}}async save(){if(!this.hass||this.saving)return;this.set({saving:!0});const t=this.config,e=this.saved.groups,i=c=>e[c]?.lights.some(h=>!t.groups[c].lights.includes(h))?0:1,n=this.changedIds().sort((c,h)=>i(c)-i(h)),r=[];let o="";const l=(c,h)=>{const u={...this.saved.groups};h?u[c]=h:delete u[c],this.saved={...this.saved,groups:u}};try{for(const h of Object.keys(e))t.groups[h]||(await Ns(this.hass,h).catch(u=>{if(se(u)!=="not_found")throw u}),l(h));for(const h of n){const u=await Hs(this.hass,t.groups[h]);this.config.groups[h]===t.groups[h]&&this.setIssues(h,u.issues??[]),u.saved?l(h,t.groups[h]):(r.push(h),o=u.issues.find(Dt)?.message??"")}!r.length&&this.config===t&&(this.saved=t,this.past=[],this.lastEdit=-1);const{lights:c}=await Xe(this.hass);this.lights=c,r.length?((!r.includes(this.groupId)||this.page==="house")&&this.openRoom(r[0]),this.say(`${r.map(h=>t.groups[h].name).join(" and ")} not saved. ${o}`)):this.say("Saved")}catch(c){this.say(`Not everything is saved: ${X(c)}`)}finally{this.set({saving:!1})}}discard(){this.stop(),this.past=[],this.lastEdit=-1,this.config=this.saved,this.onLights=!1,this.settle(),this.groupId||(this.page="setup"),this.validate(Object.keys(this.config.groups)),this.emit()}get key(){return B(this.groupId,this.kf.id)}shown(t){return this.page!=="house"&&t.id===this.groupId?t.timelines[this.timelineId]:this.timelineOf(t)}resolve(t){const[e,i]=t.split("|"),n=this.config.groups[e];if(!n)return null;const r=this.shown(n),o=r.keyframes.findIndex(l=>l.id===i);return o<0?null:{group:n,timeline:r,index:o,kf:r.keyframes[o]}}atOf(t,e,i){return E(this.evaluate(t,e).keyframes.find(n=>n.keyframe_id===i.id)?.at)??0}minuteOf(t){const e=this.resolve(t);return e?this.atOf(e.group,e.timeline,e.kf):0}room(t,e){const{group:i,timeline:n,index:r}=this.resolve(t),o=n.keyframes,l=c=>o[c]&&!e.has(B(i.id,o[c].id));return[l(r-1)?this.atOf(i,n,o[r-1])+5:0,l(r+1)?this.atOf(i,n,o[r+1])-5:1435]}editKeys(t,e){this.remember(this.config);const i={...this.config.groups},n=new Set;for(const r of t){const o=this.resolve(r);if(!o)continue;const l=o.group.id;n.has(l)||(i[l]=mt(i[l]),n.add(l)),e(i[l].timelines[o.timeline.id].keyframes[o.index],i[l],r)}this.config={...this.config,groups:i},this.emit()}startMove(t){const e=new Set(t),i=t.map(l=>({key:l,at:this.minuteOf(l),range:this.room(l,e),kf:this.resolve(l).kf})),n=Math.max(...i.map(l=>l.range[0]-l.at)),r=Math.min(...i.map(l=>l.range[1]-l.at));let o=0;return l=>{const c=i[0].at,h=Math.max(n,Math.min(r,Math.round((c+l)/5)*5-c));if(h===o)return;o=h;const u=new Map(i.map(p=>[p.key,p]));this.editKeys(t,(p,m,b)=>{const f=u.get(b);p.sun?p.sun.offset_minutes=Math.round((f.kf.sun.offset_minutes+h)/5)*5:p.clock_time=y(f.at+h)})}}move(t,e){this.startMove(t)(e)}setAnchor(t,e){const i=new Set(t),n=t.map(o=>{const{kf:l}=this.resolve(o),c=this.minuteOf(o),[h,u]=this.room(o,i);if(e==="clock")return{at:c,spec:null};const p={event:e,elevation:e==="elevation"?6:null,direction:e==="elevation"?c<780?"rising":"setting":null,offset_minutes:0,compression:l.sun?.compression??100,clamp:null},m=re(p,this.date,this.location),b=Math.round((c-m)/5)*5;return p.offset_minutes=Math.abs(b)>120&&m>h&&m<u?0:b,{at:c,spec:p}}),r=new Map(t.map((o,l)=>[o,n[l]]));this.editKeys(t,(o,l,c)=>{const h=r.get(c);o.kind=h.spec?"solar":"clock",o.sun=h.spec,o.clock_time=h.spec?null:y(h.at)})}setTime(t,e){const i=new Set(t);let n=0;const r=new Map(t.map(o=>{const{kf:l}=this.resolve(o),c=this.minuteOf(o),[h,u]=this.room(o,i),p=l.sun?c+e-l.sun.offset_minutes:e,m=Math.max(h,Math.min(u,p));return m!==p&&n++,[o,l.sun?l.sun.offset_minutes+m-c:m]}));this.editKeys(t,(o,l,c)=>{o.sun?o.sun.offset_minutes=Math.round(r.get(c)):o.clock_time=y(r.get(c))}),n&&this.say("Stopped at the neighbouring keyframe")}matching(t){const e=Nt(this.resolve(t).kf);return Object.values(this.config.groups).flatMap(i=>this.shown(i).keyframes.filter(n=>Nt(n)===e).map(n=>B(i.id,n.id)))}shiftLook(t,e,i){const n=new Set;this.editKeys(t,(r,o)=>{const l=`${o.id}|${r.scene_id}`;if(n.has(l))return;n.add(l);const c=o.scenes[r.scene_id];for(const h of[c.default,...Object.values(c.lights)])h&&(h.brightness!==null&&(h.brightness=Math.max(1,Math.min(100,Math.round(h.brightness*e)))),h.color_temp_kelvin!==null&&(h.color_temp_kelvin=Math.max(2e3,Math.min(6500,h.color_temp_kelvin+i))))})}removeKeys(t){let e=0;this.remember(this.config);const i={...this.config.groups};for(const n of t){const r=this.resolve(n);if(!r)continue;const o=(i[r.group.id]=mt(i[r.group.id])).timelines[r.timeline.id];o.keyframes.length<2?e++:o.keyframes=o.keyframes.filter(l=>l.id!==r.kf.id)}this.config={...this.config,groups:i},this.picked=new Set,this.emit(),e&&this.say("A Timeline keeps at least one keyframe")}yearOf(t){const e=Number(this.date.slice(0,4));return Array.from({length:123},(i,n)=>t.sun?re(t.sun,ie(e,Math.min(_s(e),1+n*3)),this.location):E(t.clock_time)??0)}assignDay(t,e){this.edit(i=>{for(const n of Object.values(i.timelines))n.weekdays=n.weekdays.filter(r=>r!==e);i.timelines[t].weekdays=[...i.timelines[t].weekdays,e].sort((n,r)=>n-r)})}addTimeline(){const t=I();this.edit((e,i)=>{const n=mt(i);n.id=t;const r=new Set(Object.values(e.timelines).map(l=>l.name));let o=2;for(;r.has(`Timeline ${o}`);)o++;n.name=`Timeline ${o}`,n.weekdays=[],n.keyframes.forEach(l=>l.id=I()),e.timelines[t]=n}),this.editTimeline(t)}removeTimeline(t){const e=this.group.timelines[t].weekdays,i=Object.keys(this.group.timelines).find(n=>n!==t);this.timelineId===t&&(this.timelineId=i),this.edit(n=>{delete n.timelines[t],n.timelines[i].weekdays=[...n.timelines[i].weekdays,...e].sort((r,o)=>r-o)}),this.kfId=this.kf.id}addGroup(t){this.remember(this.config),this.config={...this.config,groups:{...this.config.groups,[t.id]:t}},this.openRoom(t.id)}removeGroup(){this.remember(this.config);const t={...this.config.groups},e=this.group.name;delete t[this.groupId],this.onLights=!1,this.config={...this.config,groups:t};const i=Object.keys(t)[0];this.page=i?"house":"setup",i&&this.selectGroup(i),this.say(`${e} is deleted when you save. Undo brings it back`)}add(t){const e=Math.max(5,Math.min(1430,Math.round(t/5)*5));if(this.timeline.keyframes.some(h=>Math.abs(this.at(h)-e)<5))return;const i=this.sampleAt(e);this.stop();const n=this.timeline.keyframes.map(h=>this.at(h)),r=new Set(Object.values(this.group.scenes).map(h=>h.name));let o=1;for(;r.has(`Scene ${o}`);)o++;const l=Je(`Scene ${o}`),c=Ht(l.id,y(e));this.edit((h,u)=>{const p=i[h.lights[0]];l.default={on:!0,brightness:Math.round(p?.brightness??50),color_temp_kelvin:p?.color_temp_kelvin??2700,rgb_color:null};for(const b of h.lights){const f=i[b];l.lights[b]=f.on?{on:!0,brightness:Math.round(f.brightness??100),color_temp_kelvin:f.color_temp_kelvin,rgb_color:f.rgb_color}:{...rt(),on:!1}}h.scenes[l.id]=l;const m=n.findIndex(b=>b>e);u.keyframes.splice(m<0?u.keyframes.length:m,0,c)}),this.set({kfId:c.id})}remove(){if(this.timeline.keyframes.length<2)return;const t=this.kf.id;this.edit((e,i)=>i.keyframes=i.keyframes.filter(n=>n.id!==t)),this.set({kfId:this.timeline.keyframes[0].id})}uses(t){return Object.values(this.group.timelines).flatMap(e=>e.keyframes).filter(e=>e.scene_id===t).length}detach(){this.edit((t,e,i)=>{const n=mt(t.scenes[i.scene_id]);n.id=I(),n.name=`${n.name} (${y(this.at(this.kf))})`,t.scenes[n.id]=n,i.scene_id=n.id})}addNext(){const t=this.timeline.keyframes,e=t[t.indexOf(this.kf)+1];this.add((this.at(this.kf)+(e?this.at(e):1440))/2)}caps(t){return t===D?Es(this.group.lights.map(bt)):bt(t)}look(t,e=this.scene){return t===D?e.default??{...rt(),on:!0,brightness:100}:Ts(Os(e.default,e.lights[t]),bt(t))}isOwn(t,e=this.scene){return t!==D&&!!e.lights[t]}setLook(t,e,i=this.scene.id){this.edit(n=>{const r=n.scenes[i];t===D?r.default={...r.default??rt(),...e}:r.lights[t]={...r.lights[t]??rt(),...e}})}setBrightness(t,e,i=this.scene.id){this.setLook(t,e<=0?{on:!1}:{on:!0,brightness:e},i)}resetLook(t,e=this.scene.id){this.edit(i=>{delete i.scenes[e].lights[t]})}togglePlay(){if(this.playing)return this.stop();this.hass&&(this.set({onLights:!1}),this.playing=!0,this.minute=0,this.play(this.group,this.timeline.id),this.emit())}play(t,e,i){if(!this.hass)return;let n;const r=()=>{n&&this.unsubPlay!==n||(this.unsubPlay=void 0,i?.(null),this.stop())};n=Rs(this.hass,t,e,this.date,o=>{if(n&&this.unsubPlay!==n)return;if(o.done)return r();const l=o.day_offset?1440:o.minute;i?i(l):(this.minute=l,this.emit())},0,hn),this.unsubPlay=n,n.catch(o=>{this.unsubPlay===n&&(r(),this.say(`Could not play the day: ${X(o)}`))})}stop(){const t=this.unsubPlay;this.unsubPlay=void 0,t?.then(e=>e()).catch(()=>{}),this.playing&&(this.playing=!1,this.minute=this.now.minute,this.emit())}}function li(s,t){return{...s,samples:s.samples.map(e=>t.lights.every(i=>e.lights[i])?e:{...e,lights:{...Object.fromEntries(t.lights.map(i=>[i,cn])),...e.lights}})}}const ci=s=>s.on===!1?0:s.brightness??100,a=new pn;function di(s,t,e=3){return`linear-gradient(90deg, ${s.samples.filter((i,n)=>n%e===0).map(i=>`rgb(${i.lights[t].display_rgb.join(" ")}) ${(i.minute/1440*100).toFixed(2)}%`).join(",")})`}const oe=[{id:"natural",name:"Natural",text:"Follows the sun: bright and cool at noon, warm from sunset.",frames:[{name:"Wake up",clock:"07:00",brightness:40,kelvin:2700},{name:"Day",sun:"noon",brightness:100,kelvin:5e3},{name:"Evening",sun:"sunset",offset:30,brightness:65,kelvin:2700},{name:"Night",clock:"23:00",brightness:10,kelvin:2200}]},{id:"cosy",name:"Cosy evenings",text:"Plain white by day, then low and amber as soon as it gets dark.",frames:[{name:"Morning",clock:"07:30",brightness:70,kelvin:3500},{name:"Late afternoon",sun:"sunset",offset:-60,brightness:80,kelvin:3200},{name:"Cosy",sun:"sunset",offset:60,brightness:35,kelvin:2200,rgb:[255,140,60]},{name:"Night",clock:"23:30",brightness:8,kelvin:2200,rgb:[255,80,25]}]},{id:"owl",name:"Night owl",text:"Slow mornings, and workable light until well past midnight.",frames:[{name:"Night",clock:"02:00",brightness:8,kelvin:2200},{name:"Slow start",clock:"09:30",brightness:35,kelvin:2700},{name:"Day",clock:"12:30",brightness:100,kelvin:4500},{name:"Evening",clock:"20:00",brightness:75,kelvin:3e3}]}];function le(s,t,e){const i={},n=e.frames.map(o=>{const l=Je(o.name);if(l.default={on:!0,brightness:o.brightness,color_temp_kelvin:o.kelvin,rgb_color:null},o.rgb)for(const h of t)bt(h).color&&(l.lights[h]={...rt(),rgb_color:o.rgb});if(i[l.id]=l,o.clock)return Ht(l.id,o.clock);const c=qs(l.id);return c.sun={event:o.sun,elevation:null,direction:null,offset_minutes:o.offset??0,compression:60,clamp:null},c}),r={id:I(),name:"Every day",weekdays:[0,1,2,3,4,5,6],keyframes:n};return{...Ws(s),lights:t,scenes:i,timelines:{[r.id]:r}}}class H extends gt{constructor(){super(...arguments),this._onStore=()=>this.requestUpdate()}connectedCallback(){super.connectedCallback(),a.addEventListener("change",this._onStore),this.requestUpdate()}disconnectedCallback(){super.disconnectedCallback(),a.removeEventListener("change",this._onStore)}}var un=Object.defineProperty,Y=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&un(t,e,n),n};const gn=["#ff8c3c","#ff5a28","#ff3b6b","#b45cff","#4d6bff","#2fb8c6","#53c96b"];function mn(s,t){const e=a.look(s,a.group.scenes[t]);return e.rgb_color??W(e.color_temp_kelvin??2700)}const hi=class extends H{constructor(){super(...arguments),this.ref=D,this.sceneId="",this.open=!1}render(){const t=a.group.scenes[this.sceneId];if(!t)return g;const e=a.look(this.ref,t),i=Math.round(ci(e)),n=this.ref===D?"All lights":U(this.ref),r=mn(this.ref,this.sceneId),o=i?`${i}%`:"Off",l=a.caps(this.ref),c=d`<span class="ellipsis">${n}</span><span class="v">${o}</span>`,h=l.color||l.color_temp||a.isOwn(this.ref,t);return d`<div class="line" style="--c: rgb(${r.join(" ")}); --p: ${i}%">
      ${h?d`<button class="dot ${i?"":"off"}" title="Colour" aria-label="Colour of ${n} in ${t.name}" aria-expanded=${this.open} @click=${()=>this.dispatchEvent(new CustomEvent("colour"))}><i></i></button>`:d`<span class="dot ${i?"":"off"}"><i></i></span>`}
      <div class="bar">
        <div class="fill" style="width:${i}%"></div>
        <div class="txt">${c}</div>
        <div class="txt over ${ks(r)?"light":""}" aria-hidden="true">${c}</div>
        <input class="level" type="range" min="0" max="100" .value=${String(i)} aria-label="${n} brightness in ${t.name}" aria-valuetext=${o}
          @input=${u=>a.setBrightness(this.ref,Number(u.target.value),this.sceneId)} />
      </div>
    </div>`}};hi.styles=[T,C`
      :host { display: block; min-width: 0; }
      .line { display: flex; align-items: center; gap: 4px; margin-left: -8px; }
      .bar { position: relative; flex: 1; min-width: 0; height: 44px; border-radius: var(--r); overflow: hidden; background: var(--fill); }
      .bar:hover { background: var(--fill-2); }
      .fill { position: absolute; inset: 0 auto 0 0; background: var(--c); }
      .txt { position: absolute; inset: 0; display: flex; align-items: center; justify-content: space-between; gap: 8px; padding: 0 14px; pointer-events: none; font-weight: 500; }
      .txt.over { color: #1b1206; clip-path: inset(0 calc(100% - var(--p)) 0 0); }
      .txt.over.light { color: #fff; }
      .txt .v { font-variant-numeric: tabular-nums; flex: none; }
      input.level { position: absolute; inset: 0; width: 100%; height: 100%; opacity: 0; cursor: ew-resize; touch-action: pan-y; }
      .bar:focus-within:has(:focus-visible) { outline: 2px solid var(--kl-primary); outline-offset: 2px; }
      .dot { width: 40px; height: 44px; border: 0; padding: 0; background: none; display: grid; place-items: center; flex: none; }
      .dot i { width: 24px; height: 24px; border-radius: 50%; background: var(--c); transition: box-shadow 0.15s; }
      .dot.off i { background: none; box-shadow: inset 0 0 0 2px var(--fill-2); }
      button.dot { cursor: pointer; }
      button.dot:hover i { box-shadow: 0 0 0 4px var(--fill-2); }
      button.dot[aria-expanded="true"] i { box-shadow: 0 0 0 2px var(--kl-card), 0 0 0 4px var(--kl-primary); }
    `];let Ut=hi;Y([O()],Ut.prototype,"ref"),Y([O()],Ut.prototype,"sceneId"),Y([O({type:Boolean})],Ut.prototype,"open"),P("kl-light-bar",Ut);const pi=class extends H{constructor(){super(...arguments),this.ref=D,this.sceneId=""}render(){const t=a.group.scenes[this.sceneId];if(!t)return g;const e=a.caps(this.ref),i=a.look(this.ref,t),n=i.rgb_color?Ss(i.rgb_color):"",r=o=>a.setLook(this.ref,{rgb_color:Cs(o),color_temp_kelvin:null},this.sceneId);return d`<div class="tray">
      ${e.color_temp?d`<label class="white"><input type="range" aria-label="White, in kelvin" min=${e.min_kelvin??2e3} max=${e.max_kelvin??6500} step="50" .value=${String(i.color_temp_kelvin??2700)}
              @input=${o=>a.setLook(this.ref,{color_temp_kelvin:Number(o.target.value),rgb_color:null},this.sceneId)} />
            <span class="small muted">${i.rgb_color?"":`${i.color_temp_kelvin??2700} K`}</span></label>`:g}
      ${e.color?d`<div class="sw">${gn.map(o=>d`<button style="background:${o}" aria-label="Colour ${o}" aria-pressed=${o===n} @click=${()=>r(o)}></button>`)}
            <input type="color" aria-label="Any colour" title="Any colour" .value=${n||"#ffaa66"} @input=${o=>r(o.target.value)} /></div>`:g}
      ${this.ref!==D&&a.group.lights.length>1&&a.isOwn(this.ref,t)?d`<button class="btn" @click=${()=>a.resetLook(this.ref,this.sceneId)}>${k(cs,18)}Follow All lights</button>`:g}
    </div>`}};pi.styles=[T,C`
      :host { display: block; }
      .tray { display: flex; flex-wrap: wrap; align-items: center; gap: 12px 20px; }
      .white { flex: 1 1 180px; display: flex; align-items: center; gap: 8px; }
      .white input { appearance: none; height: 24px; border-radius: 12px; background: linear-gradient(90deg, rgb(255 137 14), rgb(255 180 107), rgb(255 219 186), rgb(255 249 253)); }
      .white input::-webkit-slider-thumb { appearance: none; width: 24px; height: 24px; border-radius: 50%; background: #fff; border: 2px solid #333; }
      .white input::-moz-range-thumb { width: 20px; height: 20px; border-radius: 50%; background: #fff; border: 2px solid #333; }
      .white span { width: 48px; flex: none; white-space: nowrap; font-variant-numeric: tabular-nums; }
      .sw { display: flex; flex-wrap: wrap; gap: 8px; align-items: center; }
      .sw button { width: 28px; height: 28px; border-radius: 50%; border: 0; padding: 0; cursor: pointer; }
      .sw button[aria-pressed="true"] { box-shadow: 0 0 0 2px var(--kl-card), 0 0 0 4px var(--kl-primary); }
      .sw input { width: 28px; height: 28px; border: 0; border-radius: 50%; padding: 0; background: conic-gradient(red, yellow, lime, cyan, blue, magenta, red); overflow: hidden; }
      .sw input::-webkit-color-swatch-wrapper { padding: 8px; }
      .sw input::-webkit-color-swatch { border: 0; border-radius: 50%; }
    `];let ce=pi;Y([O()],ce.prototype,"ref"),Y([O()],ce.prototype,"sceneId"),P("kl-colour-tray",ce);const fn=["dawn","sunrise","noon","sunset","dusk","elevation"],ui=class extends H{constructor(){super(...arguments),this.keys=[]}render(){const t=this.keys.map(c=>a.resolve(c)?.kf).filter(c=>!!c);if(!t.length)return g;const e=t[0],i=e.sun,n=!t.every(c=>Nt(c)===Nt(e)),r=c=>c.target.value,o=(i?.offset_minutes??0)>=0,l=(c,h)=>a.setTime(this.keys,Math.max(0,c)*(h?1:-1));return d`<label class="field"><span class="label">Follows</span>
        <select @change=${c=>r(c)&&a.setAnchor(this.keys,r(c))}>
          ${n?d`<option value="" .selected=${!0}>Different per room</option>`:g}
          <option value="clock" .selected=${!n&&!i}>The clock</option>
          ${fn.map(c=>d`<option value=${c} .selected=${!n&&i?.event===c}>${Fe[c]}</option>`)}
        </select></label>
      ${!n&&i?.event==="elevation"?d`<div class="field"><span class="label">Degrees above the horizon</span><div class="pair">
            <input type="number" min="-90" max="90" step="1" aria-label="Degrees above the horizon" .value=${String(i.elevation??0)} @change=${c=>{const h=Math.max(-90,Math.min(90,Number(r(c))||0));a.editKeys(this.keys,u=>u.sun&&(u.sun.elevation=h))}} />
            <select aria-label="Rising or setting" @change=${c=>{const h=r(c);a.editKeys(this.keys,u=>u.sun&&(u.sun.direction=h))}}><option value="rising" .selected=${i.direction!=="setting"}>morning</option><option value="setting" .selected=${i.direction==="setting"}>evening</option></select></div></div>`:g}
      ${n?d`<span class="small muted">Drag one to move them together.</span>`:i?d`<div class="field"><span class="label">Offset in minutes</span><div class="pair">
              <input type="number" min="0" step="5" aria-label="Minutes" .value=${String(Math.abs(i.offset_minutes))} @change=${c=>l(Number(r(c)),o)} />
              <select aria-label="Before or after" @change=${c=>l(Math.abs(i.offset_minutes),r(c)==="after")}><option value="after" .selected=${o}>after</option><option value="before" .selected=${!o}>before</option></select></div></div>`:d`<label class="field"><span class="label">Time</span><input type="time" .value=${e.clock_time??""} @change=${c=>{const h=E(r(c));h!==null&&a.setTime(this.keys,h)}} /></label>`}`}};ui.styles=[T,C`
      :host { display: grid; grid-template-columns: minmax(0, 1fr) minmax(0, 1fr); gap: 12px; align-items: end; min-width: 0; }
      .pair { display: flex; gap: 6px; }
      .pair input { flex: 0 0 52px; padding: 0 8px; }
      .pair select { padding: 0 24px 0 10px; background-position: right 8px center; }
    `];let gi=ui;Y([O({attribute:!1})],gi.prototype,"keys"),P("kl-anchor-fields",gi);function mi(s){const t=s.map(r=>a.resolve(r)?.kf.transition).filter(r=>!!r),e=t.every(r=>r.kind===t[0]?.kind)?t[0]?.kind:null,i=t.every(r=>r.fade_minutes===t[0]?.fade_minutes)?String(t[0]?.fade_minutes):"",n={blend:["Blend","Change gradually, all the way from the keyframe before"],fade:["Fade","Hold the look before, then change in the last minutes"]};return d`<div class="field"><span class="label">Transition</span><div style="display:flex;align-items:center;gap:8px">
    <div class="segmented" style="flex:1" role="group" aria-label="Transition">${["blend","fade"].map(r=>d`<button title=${n[r][1]} aria-pressed=${e===r} @click=${()=>a.editKeys(s,o=>o.transition.kind=r)}>${n[r][0]}</button>`)}</div>
    ${e==="fade"?d`<input type="number" min="1" style="width:68px" aria-label="Fade minutes" placeholder="–" .value=${i} @change=${r=>{const o=Math.max(1,Number(r.target.value)||1);a.editKeys(s,l=>l.transition.fade_minutes=o)}} /><span class="muted">min</span>`:g}</div></div>`}function fi(s,t,e){const i=s.map(r=>Math.max(t/2,r));for(let r=1;r<i.length;r++)i[r]=Math.max(i[r],i[r-1]+t);let n=e-t/2;for(let r=i.length-1;r>=0;r--)i[r]=Math.min(i[r],n),n=i[r]-t;return i}const bi=class extends H{constructor(){super(...arguments),this._open=!1}_shift(t){const[e,i,n]=a.date.split("-").map(Number);a.setDate(new Date(Date.UTC(e,i-1,n+t)).toISOString().slice(0,10))}render(){const t=Number(a.date.slice(0,4)),e=Ot(a.date),i=a.date===a.now.date,n=(e-1)%7+1;return d`<div class="box"><button aria-label="Day before" @click=${()=>this._shift(-1)}>‹</button>
        <button aria-expanded=${this._open} aria-label="Shown day: ${Tt(a.date)}. Choose another" @click=${()=>this._open=!this._open}>${i?"Today":Tt(a.date)}</button>
        <button aria-label="Day after" @click=${()=>this._shift(1)}>›</button></div>
      ${this._open?d`<div class="pop rise" @keydown=${r=>r.key==="Escape"&&(this._open=!1)}><div class="row"><strong>${Tt(a.date)}</strong><span class="spacer"></span><button class="btn" ?disabled=${i} @click=${()=>a.setDate(a.now.date)}>Today</button></div>
            <input type="range" aria-label="Week of the year" min=${n} max="365" step="7" .value=${String(e)} @input=${r=>a.setDate(ie(t,Number(r.target.value)))} />
            <div class="months small muted" aria-hidden="true"><span>Jan</span><span>Apr</span><span>Jul</span><span>Oct</span><span>Dec</span></div></div>`:g}`}};bi.styles=[T,C`
      :host { display: block; position: relative; }
      .box { display: flex; align-items: center; border-radius: var(--r); background: var(--fill); }
      .box button { border: 0; background: none; cursor: pointer; height: 40px; padding: 0 12px; border-radius: var(--r); font-weight: 500; white-space: nowrap; }
      .box button:hover { background: var(--fill); }
      .pop { position: absolute; right: 0; top: 48px; z-index: 6; width: 300px; background: var(--kl-card); border: 1px solid var(--kl-divider); border-radius: var(--kl-radius); padding: 16px; box-shadow: 0 8px 24px rgb(0 0 0 / 0.3); }
      .months { display: flex; justify-content: space-between; }
    `];let vi=bi;Y([M()],vi.prototype,"_open"),P("kl-day-picker",vi);const de=(s,t=14)=>s.sun?k(os,t):g;function he(s){return s.sun?Fe[s.sun.event]+$s(s.sun.offset_minutes):""}function yi(){const s=a.uses(a.scene.id);return s>1?d`<p class="small muted" style="margin:0">Changes also apply to ${s-1} other keyframe${s>2?"s":""} with this Scene.
        <button class="link" style="padding:0" @click=${()=>a.detach()}>Make this one separate</button></p>`:g}function ki(s,t,e){const i=s.currentTarget;i.setPointerCapture(s.pointerId);const n=o=>t(o),r=()=>{i.removeEventListener("pointermove",n),i.removeEventListener("pointerup",r),i.removeEventListener("pointercancel",r),e?.()};i.addEventListener("pointermove",n),i.addEventListener("pointerup",r),i.addEventListener("pointercancel",r)}const bn=300;let zt=!1;function xi(s){s.addEventListener("touchmove",t=>zt&&t.cancelable&&t.preventDefault(),{passive:!1}),s.addEventListener("contextmenu",t=>zt&&t.preventDefault())}function pe(s,t){if(s.button)return;const e=s.currentTarget,i=s.pointerType==="touch";let[n,r]=[s.clientX,s.clientY],o,l=!1,c=i;const h=()=>{o=t(),i&&(zt=!0,e.classList.add("held"),window.dispatchEvent(new CustomEvent("haptic",{detail:"medium"})))},u=i?setTimeout(h,bn):void 0;ki(s,p=>{if(l)return;const[m,b]=[p.clientX-n,p.clientY-r];if(o)return c&&Math.hypot(m,b)<6?void 0:(c&&([c,n,r]=[!1,p.clientX,p.clientY]),o(p.clientX-n,p.clientY-r));if(!(Math.hypot(m,b)<(i?8:5))){if(i){l=!0,clearTimeout(u),Math.abs(m)>Math.abs(b)&&a.say("Hold a keyframe, then drag it");return}[n,r]=[p.clientX,p.clientY],h()}},()=>{clearTimeout(u),zt=!1,e.classList.remove("held")})}var vn=Object.defineProperty,yn=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&vn(t,e,n),n};const $i=class extends H{constructor(){super(),this._w=800,this._ro=new ResizeObserver(([t])=>this._w=Math.max(200,t.contentRect.width)),this._had=0,this._dragged=!1,xi(this)}firstUpdated(){this._ro.observe(this.renderRoot.querySelector(".ruler"))}updated(){const t=this.renderRoot.querySelector('.pill[aria-pressed="true"]'),e=a.picked.size;if(e&&!this._had&&t){const i=t.closest(".day").getBoundingClientRect().bottom-this.renderRoot.querySelector(".panel").getBoundingClientRect().top;i>0&&this.dispatchEvent(new CustomEvent("kl-scroll-by",{detail:i+12,bubbles:!0,composed:!0}))}this._had=e}disconnectedCallback(){super.disconnectedCallback(),this._ro.disconnect()}_pick(t,e){const i=new Set(e?a.picked:[]);e&&i.has(t)?i.delete(t):i.add(t),a.set({picked:i})}_room(t,e){const i=a.timelineOf(t),n=a.evaluate(t,i),r=a.narrow,o=i.keyframes,l=o.map(f=>a.atOf(t,i,f)),c=l.map(f=>f/1440*this._w),h=Math.min(r?42:60,this._w/o.length),u=fi(c,h,this._w),p=a.holdsOf(t.id),m=(a.issues[t.id]??[]).some(Dt),b=f=>`${f/1440*100}%`;return d`<div class="room">
      <div class="name">
        <button class="open" @click=${()=>a.openRoom(t.id)}><span class="ellipsis">${t.name}</span>${k(as,20)}</button>
        ${Object.keys(t.timelines).length>1?d`<span class="small muted">${i.name}</span>`:g}
        ${p.length?d`<span class="hold" title=${p.map(f=>f.text).join(" ")}>Manual Hold<button class="link" aria-label="Release ${t.name}" @click=${()=>a.release(t.id)}>Release</button></span>`:g}
        ${m?d`<button class="link small" @click=${()=>a.openRoom(t.id)}>Needs a fix before saving</button>`:g}
      </div>
      <div class="day">
        <div class="lane">
          <svg class="lead" aria-hidden="true">${o.map((f,$)=>L`<path class=${a.picked.has(B(t.id,f.id))?"sel":""} d="M${u[$]},0 L${u[$]},2 L${c[$]},9 L${c[$]},12" />`)}</svg>
          ${o.map((f,$)=>{const x=B(t.id,f.id),z=t.scenes[f.scene_id].name,j=a.picked.has(x);return d`<button class="pill ${!j&&e.has(x)?"match":""}" style="left:${u[$]}px;width:${h-4}px" aria-pressed=${j}
              data-time=${y(l[$])} aria-label="${t.name}, ${z}, ${y(l[$])}" title="${z}${f.sun?`, ${he(f)}`:""}. Drag to move, double-click to edit"
              @click=${A=>A.detail<2&&!this._dragged&&this._pick(x,A.shiftKey||A.metaKey||A.ctrlKey)}
              @dblclick=${()=>a.openRoom(t.id,f.id)}
              @keydown=${A=>{const N=A.key==="ArrowLeft"?-5:A.key==="ArrowRight"?5:0;N&&(A.preventDefault(),a.picked.has(x)||this._pick(x,!1),a.move([...a.picked],N))}}
              @pointerdown=${A=>{this._dragged=!1,pe(A,()=>{a.picked.has(x)||this._pick(x,!1),this._dragged=!0;const N=a.startMove([x,...[...a.picked].filter(_=>_!==x)]);return _=>N(_/this._w*1440)})}}>${r?g:de(f,12)}${y(l[$])}</button>`})}
        </div>
        <button class="strips" style="height:${Math.max(32,t.lights.length*11)}px" aria-label="Edit ${t.name}" @click=${()=>a.openRoom(t.id)}>
          ${t.lights.map(f=>d`<div style="background:${di(n,f)}"></div>`)}
          ${o.map((f,$)=>d`<i class=${a.picked.has(B(t.id,f.id))?"sel":""} style="left:${b(l[$])}"></i>`)}
          <i class="now" style="left:${b(a.minute)}"></i>
        </button>
      </div>
    </div>`}_panel(t,e){const i=t.map(p=>({key:p,r:a.resolve(p)})),n=i.length===1?i[0].r:null,r=new Set(i.map(p=>p.r.group.id)),o=[...t,...e.filter(p=>!r.has(p.split("|")[0]))],l=r.size,c=new Set(i.map(p=>`${p.r.group.id}|${p.r.kf.scene_id}`)),h=Object.values(a.config.groups).flatMap(p=>Object.values(p.timelines).flatMap(m=>m.keyframes.map(b=>`${p.id}|${b.scene_id}`))).filter(p=>c.has(p)).length-i.length,u=a.narrow;return d`<div class="panel rise ${u?"n":""}" role="region" aria-label="Selected keyframes">
      <div class="head"><h3 class="ellipsis" style="flex:1">${n?`${n.group.scenes[n.kf.scene_id].name} in ${n.group.name}`:`${i.length} keyframes in ${l} ${l===1?"room":"rooms"}`}</h3>
        ${n?d`<button class="btn" @click=${()=>a.openRoom(n.group.id,n.kf.id)}>Edit lights</button>`:g}
        <button class="icon-btn danger" title="Delete" aria-label="Delete ${i.length===1?"keyframe":`${i.length} keyframes`}" @click=${()=>a.removeKeys(t)}>${k(St,20)}</button>
        <button class="icon-btn" title="Close" aria-label="Clear selection" @click=${()=>a.set({picked:new Set})}>${k(Ct,20)}</button></div>
      ${o.length>1?d`<div class="chips" role="group" aria-label="Change together">${u?g:d`<span class="muted" style="margin-right:6px">Change together</span>`}${o.map(p=>{const m=a.resolve(p),b=a.evaluate(m.group,m.timeline).samples[Math.min(287,Math.ceil(a.minuteOf(p)/5))].lights[m.group.lights[0]];return d`<button class="chip" aria-pressed=${a.picked.has(p)} @click=${()=>this._pick(p,!0)}><span class="swatch ${b?.on?"":"off"}" style=${b?.on?`background:${Pt(b.display_rgb)}`:""}></span>${m.group.name}${t.length>1&&new Set(o.map(f=>a.minuteOf(f))).size>1?` ${y(a.minuteOf(p))}`:""}</button>`})}
            ${o.some(p=>!a.picked.has(p))?d`<button class="link" style="margin-left:6px" @click=${()=>a.set({picked:new Set(o)})}>All ${o.length}</button>`:g}</div>`:g}
      <div class="fields"><kl-anchor-fields .keys=${t}></kl-anchor-fields>${mi(t)}
        <div class="looks">
          <div class="segmented" role="group" aria-label="Brightness"><button @click=${()=>a.shiftLook(t,.9,0)}>Dimmer</button><button @click=${()=>a.shiftLook(t,1.1,0)}>Brighter</button></div>
          <div class="segmented" role="group" aria-label="White"><button @click=${()=>a.shiftLook(t,1,-200)}>Warmer</button><button @click=${()=>a.shiftLook(t,1,200)}>Cooler</button></div>
        </div>
      </div>
      ${h?d`<span class="small muted">Dimmer, brighter, warmer and cooler also change ${h} other ${h===1?"keyframe":"keyframes"} with the same Scene.</span>`:g}
    </div>`}render(){const t=Object.values(a.config.groups),e=a.narrow,i=[...a.picked].filter(l=>a.resolve(l)),n=i.length?a.matching(i[0]):[],r=new Set(t.flatMap(l=>l.lights)),o=a.lights.filter(l=>!r.has(l.entity_id));return d`<section class="card ${e?"narrow":""}">
        <div class="grid">
          <div class="ruler" aria-hidden="true">${(e?[0,6,12,18,24]:[0,3,6,9,12,15,18,21,24]).filter(l=>Math.abs(l*60-a.minute)>(e?110:50)).map(l=>d`<span class=${l===24?"last":l===0?"first":""} style="left:${l/24*100}%">${String(l).padStart(2,"0")}</span>`)}
            <b style="left:${Math.max(4,Math.min(96,a.minute/1440*100))}%">${y(a.minute)}</b></div>
          ${t.map(l=>this._room(l,new Set(n)))}
        </div>
        ${o.length?d`<p class="foot small muted">Not in a group yet: ${o.map(l=>l.name).join(", ")}</p>`:g}
      </section>
      ${i.length?this._panel(i,n):g}`}};$i.styles=[T,C`
      :host { display: block; }
      .grid { display: grid; grid-template-columns: 168px minmax(0, 1fr); gap: 20px 16px; }
      .narrow { padding: 12px; }
      .narrow .grid { grid-template-columns: minmax(0, 1fr); gap: 0; }
      .ruler { user-select: none; position: sticky; top: calc(var(--header-height, 56px) + env(safe-area-inset-top)); z-index: 3; background: var(--kl-card); height: 32px; margin: -8px 0 -12px; font-size: 12px; color: var(--kl-text-2); grid-column: 2; font-variant-numeric: tabular-nums; }
      .narrow .ruler { grid-column: 1; margin: 0; }
      .ruler span { position: absolute; bottom: 6px; transform: translateX(-50%); }
      .ruler .first { transform: none; }
      .ruler .last { transform: translateX(-100%); }
      .ruler b { position: absolute; bottom: 5px; transform: translateX(-50%); background: var(--kl-error); color: #fff; font-weight: 500; border-radius: 8px; padding: 0 6px; }
      .room { display: contents; }
      .name { padding-top: 34px; display: flex; flex-direction: column; align-items: flex-start; min-width: 0; }
      .narrow .name { flex-direction: row; flex-wrap: wrap; align-items: center; padding: 16px 0 4px; gap: 0 8px; }
      .narrow .name > * { max-width: 100%; }
      .open { display: flex; align-items: center; gap: 2px; border: 0; background: none; padding: 0; min-height: 28px; font-size: 16px; font-weight: 500; cursor: pointer; text-align: left; max-width: 100%; }
      .open .icon { color: var(--kl-text-2); transition: transform 0.15s; }
      .open:hover .icon { transform: translateX(3px); }
      .hold { font-size: 12px; display: flex; align-items: center; gap: 6px; white-space: nowrap; }
      .hold::before { content: ""; width: 8px; height: 8px; border-radius: 50%; background: var(--kl-warning); }
      .lane { position: relative; height: 38px; user-select: none; }
      .pill { position: absolute; top: 0; height: 26px; transform: translateX(-50%); display: flex; gap: 3px; align-items: center; justify-content: center; border: 0; border-radius: 7px; background: none; font-size: 12px; font-variant-numeric: tabular-nums; cursor: grab; touch-action: pan-y; padding: 0; color: var(--kl-text-2); }
      .pill::after { content: ""; position: absolute; inset: -8px 0; }
      .pill:hover { background: var(--fill); color: var(--kl-text); }
      .pill.match { background: var(--tint); color: var(--kl-text); }
      .pill[aria-pressed="true"] { background: var(--accent); color: #fff; font-weight: 500; z-index: 1; }
      .lead { position: absolute; left: 0; top: 26px; width: 100%; height: 12px; overflow: visible; pointer-events: none; }
      .lead path { fill: none; stroke: var(--kl-text-2); opacity: 0.4; }
      .lead path.sel { stroke: var(--kl-primary); stroke-width: 2; opacity: 1; }
      .strips { position: relative; display: flex; flex-direction: column; border-radius: var(--r); overflow: hidden; background: var(--night); cursor: pointer; border: 0; padding: 0; width: 100%; }
      .strips div { flex: 1; }
      .strips i { position: absolute; top: 0; bottom: 0; width: 1px; background: #fff; opacity: 0.25; }
      .strips i.sel { width: 2px; background: var(--kl-primary); opacity: 1; }
      .strips i.now { width: 2px; background: var(--kl-error); opacity: 1; }
      .foot { margin: 20px 0 0; }
      .panel { position: sticky; bottom: 16px; z-index: 4; margin-top: 16px; background: var(--kl-card); border: 1px solid var(--kl-divider); border-radius: var(--kl-radius); padding: 16px 20px 20px; display: flex; flex-direction: column; gap: 14px; box-shadow: 0 8px 32px rgb(0 0 0 / 0.28); }
      .panel.n { padding: 12px; }
      .head { display: flex; align-items: center; gap: 4px; }
      .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(280px, 100%), 1fr)); gap: 14px 24px; align-items: end; }
      .n .fields { grid-template-columns: minmax(0, 1fr); }
      .looks { display: flex; flex-wrap: wrap; gap: 8px; }
      .looks .segmented { flex: 1 0 auto; }
      .looks button { color: var(--kl-text); padding: 0 8px; }
      .looks button:active { background: var(--fill-2); }
      .n .looks button { padding: 0 6px; }
      .chips { display: flex; flex-wrap: wrap; gap: 6px; align-items: center; }
      .chip { display: inline-flex; align-items: center; gap: 8px; min-height: 32px; padding: 0 12px 0 8px; border-radius: 16px; border: 0; background: var(--fill); color: var(--kl-text-2); cursor: pointer; }
      .chip:hover { background: var(--fill-2); }
      .chip[aria-pressed="true"] { background: var(--tint); color: var(--kl-text); box-shadow: inset 0 0 0 1.5px var(--kl-primary); }
      .chip .swatch { width: 16px; height: 16px; border: 0; }
    `];let _i=$i;yn([M()],_i.prototype,"_w"),P("kl-house-view",_i);var kn=Object.defineProperty,xn=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&kn(t,e,n),n};const R=132,[J,at,Q,ot]=[8,52,22,22],wi=class extends H{constructor(){super(...arguments),this._w=420,this._ro=new ResizeObserver(([t])=>this._w=Math.max(200,t.contentRect.width))}firstUpdated(){this._ro.observe(this)}disconnectedCallback(){super.disconnectedCallback(),this._ro.disconnect()}render(){const t=a.kf;if(!t.sun)return g;const e=a.timeline.keyframes,i=e.indexOf(t),n=a.yearOf(t),[r,o]=[Math.min(...n),Math.max(...n)],l=Math.max(20,(o-r)*.15),[c,h]=[r-l,o+l],u=v=>J+(v-1)/364*(this._w-J-at),p=v=>Q+(1-(v-c)/(h-c))*(R-Q-ot),m=v=>Math.min(365,1+v*3),b=v=>v.map((w,G)=>`${G?"L":"M"}${u(m(G)).toFixed(1)},${p(w).toFixed(1)}`).join(""),f=[e[i-1],e[i+1]].filter(Boolean).map(v=>({k:v,v:a.yearOf(v),before:e.indexOf(v)<i})),$=f.flatMap(({v,before:w})=>v.map((G,Bt)=>(w?G>=n[Bt]:G<=n[Bt])?Bt:-1).filter(G=>G>=0)),x=Math.min(365,Ot(a.date)),z=a.at(t),j=Number(a.date.slice(0,4)),A=v=>{const w=(Ot(a.date)-1)%7+1;a.setDate(ie(j,Math.max(w,Math.min(365,w+Math.round((v-w)/7)*7))))},N=v=>{const w=this.renderRoot.querySelector("svg").getBoundingClientRect();A(1+(v.clientX-w.left-J)/(this._w-J-at)*364)},_=o-r<3,tt=`${Tt(a.date).replace(/^\w+, /,"")}, ${y(z)}`;return d`<svg height=${R} viewBox="0 0 ${this._w} ${R}" tabindex="0" role="slider" aria-label="Time through the year. Left and right show another week" aria-valuemin="1" aria-valuemax="365" aria-valuenow=${x}
        aria-valuetext="${tt}. Earliest ${y(r)}, latest ${y(o)}"
        @keydown=${v=>{const w=v.key==="ArrowLeft"?-7:v.key==="ArrowRight"?7:0;w&&(v.preventDefault(),A(Ot(a.date)+w))}}
        @mousedown=${v=>v.preventDefault()}
        @pointerdown=${v=>{N(v),ki(v,N)}}>
      ${["Jan","Apr","Jul","Oct"].map((v,w)=>L`<line class="grid" x1=${u(1+w*91.25)} x2=${u(1+w*91.25)} y1=${Q} y2=${R-ot} /><text x=${u(1+w*91.25)+4} y=${R-6}>${v}</text>`)}
      <defs><clipPath id="c"><rect x=${J} y=${Q-4} width=${this._w-J-at} height=${R-Q-ot+8} /></clipPath></defs>
      <g clip-path="url(#c)">
        <path class="cross" d=${[...new Set($)].map(v=>`M${u(m(v)).toFixed(2)},${Q}H${u(m(v)+3).toFixed(2)}V${R-ot}H${u(m(v)).toFixed(2)}Z`).join("")} shape-rendering="crispEdges" />
        ${f.map(({v})=>L`<path class="near" d=${b(v)} />`)}
        <path class="area" d="${b(n)}V${R-ot}H${J}Z" />
        <path class="line" d=${b(n)} />
      </g>
      ${_?L`<text x=${this._w-at+8} y=${p(r)+4}>${y(r)}</text>`:L`<text x=${this._w-at+8} y=${p(o)+4}>${y(o)}</text><text x=${this._w-at+8} y=${p(r)+4}>${y(r)}</text>`}
      <line class="day" x1=${u(x)} x2=${u(x)} y1=${Q-4} y2=${R-ot} />
      <circle class="dot" cx=${u(x)} cy=${p(z)} r="6" />
      <text class="val" y="13" x=${Math.max(48,Math.min(this._w-48,u(x)))} text-anchor="middle">${tt}</text>
    </svg>`}};wi.styles=[T,C`
      :host { display: block; min-width: 0; }
      svg { display: block; width: 100%; touch-action: pan-y; cursor: ew-resize; user-select: none; border-radius: 8px; }
      svg:focus-visible { outline: 2px solid var(--kl-primary); }
      text { font-size: 12px; fill: var(--kl-text-2); font-variant-numeric: tabular-nums; }
      .grid { stroke: var(--kl-divider); }
      .line { fill: none; stroke: var(--kl-warning); stroke-width: 2.5; stroke-linejoin: round; }
      .area { fill: var(--kl-warning); opacity: 0.12; }
      .near { fill: none; stroke: var(--kl-text-2); stroke-width: 1.5; stroke-dasharray: 4 4; }
      .cross { fill: var(--kl-error); opacity: 0.25; }
      .day { stroke: var(--kl-text); }
      .dot { fill: var(--kl-warning); stroke: var(--kl-card); stroke-width: 2; }
      .val { fill: var(--kl-text); font-weight: 500; }
    `];let Mi=wi;xn([M()],Mi.prototype,"_w"),P("kl-year-chart",Mi);var $n=Object.defineProperty,ue=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&$n(t,e,n),n};const jt=44,Ai=class extends H{constructor(){super(),this._w=700,this._open="",this._ghost=null,this._ro=new ResizeObserver(([t])=>this._w=Math.max(200,t.contentRect.width)),this._x=t=>t/1440*this._w,xi(this)}updated(){const t=this.renderRoot.querySelector(".lane");t!==this._seen&&(this._ro.disconnect(),this._ro.observe(t),this._seen=t)}disconnectedCallback(){super.disconnectedCallback(),this._ro.disconnect(),this._seen=void 0}_min(t){const e=this.renderRoot.querySelector(".lane").getBoundingClientRect();return Math.round((t.clientX-e.left)/e.width*1440/5)*5}_selectNear(t){const e=this._min(t),i=a.timeline.keyframes.reduce((n,r)=>Math.abs(a.at(r)-e)<Math.abs(a.at(n)-e)?r:n);a.set({kfId:i.id})}_lane(){const t=a.timeline.keyframes,e=a.narrow,i=Math.min(e?62:104,this._w/t.length),n=t.map(l=>this._x(a.at(l))),r=fi(n,i,this._w),o=new Set(a.overlaps.flatMap(l=>l.keyframe_ids));return d`<div class="lane" title=${e?"":"Click an empty spot to add a keyframe"}
      @pointermove=${l=>this._ghost=l.pointerType==="mouse"&&l.target.classList.contains("lane")&&!l.buttons?this._min(l):null}
      @pointerleave=${()=>this._ghost=null}
      @click=${l=>{e||!l.target.classList.contains("lane")||(a.add(this._min(l)),this._ghost=null)}}>
      <svg class="lead" aria-hidden="true">${t.map((l,c)=>L`<path class=${l.id===a.kf.id?"sel":""} d="M${r[c]},0 L${r[c]},6 L${n[c]},22 L${n[c]},34" />`)}</svg>
      ${t.map((l,c)=>{const h=a.group.scenes[l.scene_id].name;return d`<button class="pill ${o.has(l.id)?"warn":""}" style="left:${r[c]}px;width:${i-4}px" aria-pressed=${l.id===a.kf.id}
          data-time=${y(a.at(l))} aria-label="${h}, ${y(a.at(l))}. Arrow keys move it by 5 minutes" title="${h}${l.sun?`, ${he(l)}`:""}. Drag to move"
          @keydown=${u=>{const p=u.key==="ArrowLeft"?-5:u.key==="ArrowRight"?5:0;p&&(u.preventDefault(),a.set({kfId:l.id}),a.move([B(a.groupId,l.id)],p)),(u.key==="Delete"||u.key==="Backspace")&&(u.preventDefault(),a.set({kfId:l.id}),a.remove())}}
          @click=${()=>a.set({kfId:l.id})}
          @pointerdown=${u=>{pe(u,()=>{a.set({kfId:l.id});const p=a.startMove([B(a.groupId,l.id)]);return m=>p(m/this._w*1440)})}}>${e?g:d`<b>${h}</b>`}<span>${e?g:de(l,12)}${y(a.at(l))}</span></button>`})}
      ${this._ghost!==null?d`<span class="ghost" style="left:${this._x(this._ghost)}px">+ ${y(this._ghost)}</span>`:g}
    </div>`}_ruler(){const t=l=>`${l/1440*100}%`,e=a.kf,i=a.span(e),[n,r]=[E(i.earliest),E(i.latest)],o=a.narrow;return d`<div class="ruler" aria-hidden="true">
      ${e.sun&&r>n?d`<div class="year" title="Through the year: ${i.earliest} to ${i.latest}" style="left:${t(n)};width:${t(r-n)}"></div>`:g}
      ${o?g:a.timeline.keyframes.map(l=>d`<i class=${l.id===e.id?"sel":""} style="left:${t(a.at(l))}"></i>`)}
      ${a.playing?d`<b class="now" style="left:${t(a.minute)}">${y(a.minute)}</b>`:g}
      ${(o?[0,6,12,18,24]:[0,3,6,9,12,15,18,21,24]).map(l=>d`<span style="left:${t(l*60)}">${String(l).padStart(2,"0")}</span>`)}
    </div>`}_strip(t,e,i=jt){const n=a.day.samples,r=u=>5+(1-u/100)*(i-7),o=n.filter((u,p)=>p%2===0).map(u=>`${this._x(u.minute).toFixed(1)},${(u.lights[t].on?r(u.lights[t].brightness??0):i).toFixed(1)}`),l=n.filter((u,p)=>p%6===0),c=u=>{const p=u.lights[t];return Pt(p.rgb_color??W(p.color_temp_kelvin??2700))},h=i===jt;return d`<svg class="strip" style="height:${i}px" viewBox="0 0 ${this._w} ${i}" preserveAspectRatio="none" @click=${u=>this._selectNear(u)}>
      <defs>
        <linearGradient id="h${e}">${l.map(u=>L`<stop offset=${u.minute/1440} stop-color=${c(u)} />`)}</linearGradient>
        <linearGradient id="d${e}">${l.map(u=>L`<stop offset=${u.minute/1440} stop-color=${Pt(u.lights[t].display_rgb)} />`)}</linearGradient>
      </defs>
      <rect class="bg" width=${this._w} height=${i} rx=${h?10:3} />
      ${h?L`<g style="clip-path: inset(0 round 10px)"><rect width=${this._w} height=${i} fill="url(#d${e})" opacity="0.3" />
            <path d="M0,${i} L${o.join("L")} L${this._w},${o[o.length-1].split(",")[1]} L${this._w},${i}Z" fill="url(#h${e})" /></g>`:L`<rect width=${this._w} height=${i} rx="3" fill="url(#d${e})" />`}
      ${a.timeline.keyframes.map(u=>L`<line class="kf ${u.id===a.kf.id?"sel":""}" x1=${this._x(a.at(u))} x2=${this._x(a.at(u))} y1="0" y2=${h?i+6:i+2} />`)}
      <line class="nowline" x1=${this._x(a.minute)} x2=${this._x(a.minute)} y1="0" y2=${h?i:i+2} />
      ${h?a.timeline.keyframes.map(u=>this._point(t,u,r)):g}
    </svg>`}_point(t,e,i){const n=ci(a.look(t,a.group.scenes[e.scene_id])),r=this._x(a.at(e));return L`<g class="pt ${e.id===a.kf.id?"sel":""}" @click=${o=>o.stopPropagation()}
      @pointerdown=${o=>{a.set({kfId:e.id}),pe(o,()=>(l,c)=>a.setBrightness(t,Math.round(Math.max(0,Math.min(100,n-c/150*100))),e.scene_id))}}>
      <title>${U(t)}, ${y(a.at(e))}: ${n?`${Math.round(n)}%`:"off"}. Drag up or down</title>
      <circle class="hit" cx=${r} cy=${i(n)} r="12" /><circle class="dot" cx=${r} cy=${i(n)} r=${e.id===a.kf.id?6:3.5} /></g>`}_title(){const t=a.kf,e=Object.values(a.group.scenes).filter(i=>i.id!==a.scene.id);return d`<div class="title">
      <div class="head"><input type="text" autocomplete="off" aria-label="Scene name" title="Click to rename" .value=${a.scene.name}
          @change=${i=>a.edit((n,r,o)=>n.scenes[o.scene_id].name=i.target.value.trim()||"Scene")} />
        <span class="swap" title="Use another Scene, or copy the lights">${k(De,20)}<select aria-label="Use another Scene, or copy what the lights show now" @change=${i=>{const n=i.target;n.value==="capture"?a.capture():a.useScene(n.value),n.value=""}}>
              <option value="" selected disabled>Change this Scene</option><option value="capture">Copy what the lights show now</option>
              ${e.length?d`<optgroup label="Use another Scene">${e.map(i=>d`<option value=${i.id}>${i.name}</option>`)}</optgroup>`:g}</select></span>
        <span class="spacer"></span>
        <button class="icon-btn" title="Show on lights" aria-label="Show ${a.scene.name} on the lights" aria-pressed=${a.onLights} @click=${()=>a.set({onLights:!a.onLights})}>${k(ns,20)}</button>
        <button class="icon-btn danger" title="Delete keyframe" aria-label="Delete keyframe" ?disabled=${a.timeline.keyframes.length<2} @click=${()=>a.remove()}>${k(St,20)}</button></div>
      <span class="sub muted">${de(t)}<span>${y(a.at(t))}${t.sun?`, ${he(t).replace(/^./,i=>i.toLowerCase())}`:""}</span></span>
    </div>`}_bar(t){return d`<kl-light-bar .ref=${t} .sceneId=${a.scene.id} .open=${this._open===t} @colour=${()=>this._open=this._open===t?"":t}></kl-light-bar>`}_tray(t){return this._open===t?d`<div class="tray rise"><kl-colour-tray .ref=${t} .sceneId=${a.scene.id}></kl-colour-tray></div>`:g}_issues(){const t=a.otherIssues.filter(Dt).map(i=>d`<div class="issue error">${k(Pe,18)}<span style="flex:1;min-height:40px;display:flex;align-items:center">${i.message}</span></div>`),e=a.otherIssues.filter(i=>!Dt(i)&&(!i.scene_id||i.scene_id===a.scene.id));return e.length&&t.push(d`<ul class="small muted" style="margin:0;padding-left:18px">${e.map(i=>d`<li>${i.message}</li>`)}</ul>`),[...a.overlaps.map(i=>{const[n,r]=i.keyframe_ids.map(o=>a.group.scenes[a.timeline.keyframes.find(l=>l.id===o).scene_id].name);return d`<div class="issue warning">${k(Pe,18)}<span style="flex:1">On some days of the year ${r} would come before ${n}.</span>
        <button class="btn" @click=${()=>a.keepApart(i.keyframe_ids)}>Keep them apart</button></div>`}),...t]}_when(){const t=a.kf,e=t.sun,i=r=>r.target.value,n=[e?.clamp?.earliest&&`never before ${e.clamp.earliest}`,e?.clamp?.latest&&`never after ${e.clamp.latest}`,t.auto_on&&"Auto On",t.reset_dimmer&&"Reset Dimmer"].filter(Boolean);return d`<div class="fields"><kl-anchor-fields .keys=${[a.key]}></kl-anchor-fields>${mi([a.key])}</div>
      ${e?d`<div class="through"><kl-year-chart></kl-year-chart><div class="stack">
            <label class="field"><span class="label">Compression</span><input type="range" min="0" max="100" step="5" aria-valuetext="${e.compression}%" .value=${String(e.compression)} @input=${r=>a.edit((o,l,c)=>c.sun.compression=Number(i(r)))} />
              <span class="ends small muted"><span>Same time all year</span><span>${e.compression}%</span><span>Follows the sun</span></span></label>
          </div></div>`:g}
      <details><summary>${k(De,20)}More<span class="muted ellipsis" style="font-weight:400">${n.join(", ")}</span></summary><div class="more">
        ${e?["earliest","latest"].map(r=>d`<label class="field"><span class="label">${r==="earliest"?"Never before":"Never after"}</span><input type="time" .value=${e.clamp?.[r]??""} @change=${o=>a.edit((l,c,h)=>h.sun.clamp={earliest:h.sun.clamp?.earliest??null,latest:h.sun.clamp?.latest??null,[r]:i(o)||null})} /></label>`):g}
        <label class="field"><span class="label">Easing Curve</span><select @change=${r=>a.edit((o,l,c)=>c.transition.easing={preset:i(r),bezier:null})}>${t.transition.easing.bezier?d`<option value="" selected disabled>Custom</option>`:g}${Object.keys(qe).map(r=>d`<option value=${r} .selected=${!t.transition.easing.bezier&&t.transition.easing.preset===r}>${qe[r]}</option>`)}</select></label>
        <div><label class="check"><input type="checkbox" .checked=${t.auto_on} @change=${()=>a.edit((r,o,l)=>l.auto_on=!l.auto_on)} /><span>Auto On: switch the group on when this arrives</span></label>
          <label class="check"><input type="checkbox" .checked=${t.reset_dimmer} @change=${()=>a.edit((r,o,l)=>l.reset_dimmer=!l.reset_dimmer)} /><span>Reset Dimmer when this arrives</span></label></div>
      </div></details>`}render(){const t=a.group.lights,e=t.length>1;return a.narrow?d`<section class="card narrow">
        <div class="sticky">${this._lane()}<div class="mini">${t.map((i,n)=>this._strip(i,n,t.length>4?10:14))}</div>${this._ruler()}</div>
        <div class="rows">${this._title()}${yi()}${(e?[D,...t]:t).map(i=>d`${this._bar(i)}${this._tray(i)}`)}</div>
        <div class="when">${this._issues()}${this._when()}</div>
      </section>`:d`<section class="card">
      <div class="grid">
        ${this._title()}${this._lane()}
        ${e?this._bar(D):d`<span></span>`}${this._ruler()}
        ${this._tray(D)}
        ${t.map((i,n)=>d`${this._bar(i)}${this._strip(i,n)}${this._tray(i)}`)}
      </div>
      <div class="when">${this._issues()}${yi()}${this._when()}</div>
    </section>`}};Ai.styles=[T,C`
      :host { display: block; }
      .grid { display: grid; grid-template-columns: minmax(280px, 360px) minmax(0, 1fr); gap: 6px 12px; align-items: center; }
      .title { align-self: start; min-width: 0; }
      .head { display: flex; align-items: center; margin-left: -8px; }
      .head input { font-size: 22px; font-weight: 500; background: transparent; padding: 0 8px; width: auto; min-width: 60px; max-width: 100%; field-sizing: content; text-overflow: ellipsis; }
      .swap { position: relative; flex: none; width: 32px; height: 40px; display: grid; place-items: center; color: var(--kl-text-2); border-radius: var(--r); overflow: hidden; }
      .swap:hover { background: var(--fill); }
      .swap select { position: absolute; inset: 0; padding: 0; opacity: 0; }
      .swap:focus-within { outline: 2px solid var(--kl-primary); }
      .sub { display: flex; gap: 6px; align-items: center; min-height: 20px; }
      .lane { position: relative; height: 72px; user-select: none; cursor: copy; }
      .pill { position: absolute; top: 0; height: 44px; transform: translateX(-50%); display: flex; flex-direction: column; justify-content: center; align-items: center; padding: 0 4px; border: 0; border-radius: var(--r); background: linear-gradient(var(--fill), var(--fill)), var(--kl-card); cursor: grab; touch-action: pan-y; line-height: 1.3; }
      .pill:hover { background: linear-gradient(var(--fill-2), var(--fill-2)), var(--kl-card); }
      .pill b { font-weight: 500; max-width: 100%; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .pill span { font-size: 12px; color: var(--kl-text-2); display: flex; gap: 3px; align-items: center; font-variant-numeric: tabular-nums; }
      .pill.warn { box-shadow: inset 0 0 0 2px var(--kl-warning); }
      .pill[aria-pressed="true"] { background: var(--accent); color: #fff; z-index: 1; }
      .pill[aria-pressed="true"] span { color: inherit; }
      .ghost { position: absolute; top: 48px; transform: translateX(-50%); font-size: 12px; color: var(--kl-primary); font-weight: 500; pointer-events: none; background: var(--kl-card); border: 1px dashed var(--kl-primary); border-radius: 8px; padding: 1px 8px; z-index: 2; white-space: nowrap; }
      .lead { position: absolute; left: 0; top: 44px; width: 100%; height: 28px; overflow: visible; pointer-events: none; }
      .lead path { fill: none; stroke: var(--kl-text-2); opacity: 0.4; }
      .lead path.sel { stroke: var(--kl-primary); stroke-width: 2; opacity: 1; }
      .ruler { position: relative; height: ${jt}px; font-size: 12px; color: var(--kl-text-2); font-variant-numeric: tabular-nums; }
      .ruler span { position: absolute; bottom: 4px; transform: translateX(-50%); }
      .ruler span:first-of-type { transform: none; }
      .ruler span:last-of-type { transform: translateX(-100%); }
      .ruler .now { position: absolute; top: 2px; transform: translateX(-50%); background: var(--kl-error); color: #fff; font-weight: 500; border-radius: 8px; padding: 0 6px; z-index: 2; }
      .ruler .year { position: absolute; top: 9px; height: 6px; border-radius: 3px; background: color-mix(in srgb, var(--kl-primary) 40%, transparent); }
      .ruler i { position: absolute; top: 0; bottom: -6px; width: 1px; background: var(--kl-text-2); opacity: 0.4; }
      .ruler i.sel { width: 2px; background: var(--kl-primary); opacity: 1; }
      svg.strip { display: block; width: 100%; height: ${jt}px; overflow: visible; cursor: pointer; user-select: none; }
      .strip .bg { fill: var(--night); }
      .strip .kf { stroke: #fff; opacity: 0.2; }
      .strip .kf.sel { stroke: var(--kl-primary); stroke-width: 2; opacity: 1; }
      .strip .nowline { stroke: var(--kl-error); stroke-width: 2; }
      .pt { cursor: ns-resize; touch-action: pan-y; }
      .pt.held .dot { r: 9px; }
      .pt .hit { fill: transparent; }
      .pt .dot { fill: #fff; opacity: 0.75; transition: r 0.1s; }
      .pt.sel .dot { opacity: 1; stroke: var(--accent); stroke-width: 3; }
      .pt:hover .dot { opacity: 1; r: 6px; }
      .tray { grid-column: 1 / -1; background: var(--fill); border-radius: var(--r); padding: 12px 16px; }
      .when { border-top: 1px solid var(--kl-divider); margin-top: 20px; padding-top: 20px; display: flex; flex-direction: column; gap: 16px; }
      .fields { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 16px 24px; align-items: end; }
      .through { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(300px, 100%), 1fr)); gap: 16px 24px; align-items: center; }
      .ends { display: flex; justify-content: space-between; }
            summary { cursor: pointer; font-weight: 500; min-height: 32px; display: flex; align-items: center; gap: 6px; list-style: none; }
      summary::-webkit-details-marker { display: none; }
      summary .icon { color: var(--kl-text-2); transition: transform 0.15s; }
      details[open] summary .icon { transform: rotate(180deg); }
      .more { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(240px, 100%), 1fr)); gap: 16px 24px; align-items: start; padding-top: 8px; }

      .narrow { padding: 12px; }
      .narrow .when { margin-top: 16px; padding-top: 16px; }
      .narrow .sticky { position: sticky; top: calc(var(--header-height, 56px) + env(safe-area-inset-top)); z-index: 3; background: var(--kl-card); margin: -12px -12px 0; padding: 12px 12px 6px; border-bottom: 1px solid var(--kl-divider); border-radius: var(--kl-radius) var(--kl-radius) 0 0; }
      .narrow .ruler { height: 28px; }
      .narrow .ruler .year { top: 3px; height: 5px; }
      .mini { display: flex; flex-direction: column; gap: 2px; }
      .rows { display: flex; flex-direction: column; gap: 6px; margin-top: 12px; }
      .rows .title { align-self: stretch; margin-bottom: 4px; }
      .fields .field { min-width: 0; }
    `];let Rt=Ai;ue([M()],Rt.prototype,"_w"),ue([M()],Rt.prototype,"_open"),ue([M()],Rt.prototype,"_ghost"),P("kl-room-editor",Rt);function Si(s){const t=[...s.weekdays].sort((e,i)=>e-i);return t.length?t.length===7?"Every day":t.length>2&&t[t.length-1]-t[0]===t.length-1?`${It[t[0]]}\u2013${It[t[t.length-1]]}`:t.map(e=>It[e]).join(", "):"No days"}const Ci=class extends H{render(){const t=a.group,e=Object.values(t.timelines),i=a.selectedOf(t.id)??"";return d`<div class="list ${a.narrow?"narrow":""} ${i?"off":""}">${e.map(n=>d`<div class="tl">
          <input type="text" aria-label="Timeline name" .value=${n.name} @change=${r=>a.edit(o=>o.timelines[n.id].name=r.target.value.trim()||"Timeline")} />
          <div class="week" role="group" aria-label="Days of ${n.name}">${It.map((r,o)=>d`<button class="d" aria-pressed=${n.weekdays.includes(o)} aria-label=${Ms[o]} @click=${()=>a.assignDay(n.id,o)}>${r}</button>`)}</div>
          ${e.length>1?d`<button class="icon-btn" aria-label="Delete ${n.name}" @click=${()=>a.removeTimeline(n.id)}>${k(St,18)}</button>`:g}</div>`)}</div>
      ${e.length>1&&!i&&e.some(n=>!n.weekdays.length)?d`<span class="small muted">Tap a day to give it to a Timeline. One without days only runs when it is selected.</span>`:g}
      <div class="foot"><button class="btn" @click=${()=>a.addTimeline()}>${k(At,18)}Add Timeline</button>
        ${e.length>1?d`<label><span class="muted">Active Timeline</span><select @change=${n=>a.select(n.target.value||null)}>
              <option value="" .selected=${!i}>Automatic, by weekday</option>${e.map(n=>d`<option value=${n.id} .selected=${i===n.id} ?disabled=${!a.saved.groups[t.id]?.timelines[n.id]}>Always ${n.name}${a.saved.groups[t.id]?.timelines[n.id]?"":" (save first)"}</option>`)}</select></label>`:g}</div>`}};Ci.styles=[T,C`
      :host { display: flex; flex-direction: column; gap: 12px; min-width: 0; }
      .tl { display: flex; align-items: center; gap: 8px; }
      .tl input { flex: 1; background: transparent; padding: 0 8px; margin-left: -8px; text-overflow: ellipsis; }
      .tl input:hover { background: var(--fill); }
      .week { display: flex; gap: 4px; }
      .d { width: 44px; height: 40px; border: 0; background: var(--fill); border-radius: var(--r); cursor: pointer; padding: 0; color: var(--kl-text-2); }
      .d:hover { background: var(--fill-2); }
      .d[aria-pressed="true"] { background: var(--accent); color: #fff; font-weight: 500; }
      .off .d[aria-pressed="true"] { background: var(--fill-2); color: var(--kl-text); }
      .narrow .tl { flex-wrap: wrap; }
      .narrow .week { order: 3; width: 100%; }
      .narrow .d { flex: 1; width: auto; height: 44px; }
      .list { display: flex; flex-direction: column; gap: 12px; }
      .foot { display: flex; align-items: center; gap: 12px; flex-wrap: wrap; }
      .foot label { display: flex; flex-wrap: wrap; align-items: center; gap: 4px 8px; max-width: 100%; }
      .foot select { width: auto; max-width: 100%; }
    `];let _n=Ci;P("kl-timelines",_n);var wn=Object.defineProperty,ge=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&wn(t,e,n),n};const Mn={enforce:"Change it back",hold_light:"Leave that light alone",hold_group:"Leave the whole group alone"},Li=[0,30,60,120,240,480],An=s=>s===0?"Only when I release it":s<60?`After ${s} minutes`:s%60?`After ${s} minutes`:`After ${s/60} ${s===60?"hour":"hours"}`;function Sn(s,t){if(t>=1)return 0;if(!s?.length)return 1-t;const e=s.findIndex(r=>r[0]>=t);if(e<0)return s[s.length-1][1];const[i,n]=[s[e],s[e-1]];return!n||i[0]===n[0]?i[1]:n[1]+(t-n[0])/(i[0]-n[0])*(i[1]-n[1])}const Ei=class extends H{constructor(){super(...arguments),this._dim=100,this._adding=!1,this._sure=!1}_section(t,e,i){return d`<section><div class="q"><h3>${t}</h3>${e===g?g:d`<p class="small muted">${e}</p>`}</div><div class="a">${i}</div></section>`}_lights(){const t=a.group,e=o=>Object.values(a.config.groups).find(l=>l.id!==t.id&&l.lights.includes(o)),i=a.lights.filter(o=>!t.lights.includes(o.entity_id)&&!e(o.entity_id)),n=a.lights.filter(o=>e(o.entity_id)).length,r=o=>{const l=a.lights.find(c=>c.entity_id===o);return l?l.state==="unavailable"?"unavailable":"":"not found"};return d`<ul>${t.lights.map(o=>d`<li><span class="n">${U(o)}</span>${r(o)?d`<span class="badge">${r(o)}</span>`:g}
          <button class="icon-btn" title="Remove" ?disabled=${t.lights.length<2} aria-label="Remove ${U(o)}" @click=${()=>a.edit(l=>l.lights=l.lights.filter(c=>c!==o))}>${k(Ct,18)}</button></li>`)}</ul>
      ${this._adding?d`<ul>${i.map(o=>d`<li><span class="n">${o.name}</span><button class="btn" aria-label="Add ${o.name}" @click=${()=>a.edit(l=>l.lights.push(o.entity_id))}>Add</button></li>`)}</ul>
            <span class="small muted">${i.length?"":"Every light has a group already. "}${n?`${n} lights are in other groups; remove them there first.`:""}</span>
            <div><button class="btn" @click=${()=>this._adding=!1}>Done</button></div>`:d`<div><button class="btn" @click=${()=>this._adding=!0}>${k(At,18)}Add lights</button></div>`}`}_hold(){const t=a.group,e=!Li.includes(t.hold_release_minutes);return d`<div class="stack" role="radiogroup" aria-label="When a light is changed elsewhere">${["hold_light","hold_group","enforce"].map(i=>d`<label class="choice"><input type="radio" name="hold" .checked=${t.hold_policy===i} @change=${()=>a.edit(n=>n.hold_policy=i)} /><span class="n">${Mn[i]}</span><span class="small muted">${As[i].label}</span></label>`)}</div>
      ${t.hold_policy==="enforce"?g:d`<label class="field"><span class="label">Then go back to the Timeline</span>
            <select @change=${i=>a.edit(n=>n.hold_release_minutes=Number(i.target.value))}>
              ${[...Li,...e?[t.hold_release_minutes]:[]].sort((i,n)=>(i||9999)-(n||9999)).map(i=>d`<option value=${i} .selected=${i===t.hold_release_minutes}>${An(i)}</option>`)}
            </select>
            <span class="small muted">Adjusting the group itself, for example with its wall switch, always goes back right away.</span></label>`}`}_scenes(){const t=a.group;return d`<ul>${Object.values(t.scenes).map(e=>{const i=a.uses(e.id);return d`<li><span class="dots" aria-hidden="true">${t.lights.slice(0,5).map(n=>{const r=Is(a.look(n,e));return d`<span class="swatch ${r?"":"off"}" style=${r?`background:${Pt(r)}`:""}></span>`})}</span>
        <input class="n" type="text" aria-label="Scene name" .value=${e.name} @change=${n=>a.edit(r=>r.scenes[e.id].name=n.target.value.trim()||"Scene")} />
        ${i?d`<span class="small muted" style="white-space:nowrap">${i} ${i===1?"keyframe":"keyframes"}</span>`:d`<button class="btn" aria-label="Delete ${e.name}" @click=${()=>a.edit(n=>{delete n.scenes[e.id]})}>Delete</button>`}</li>`})}</ul>`}_out(t){const e=a.group.dimmer_responses[t]?.find(([,i])=>i<=0);return e?Math.min(99,Math.max(0,Math.round((1-e[0])*100))):0}_dimmer(){const t=a.group,e=this._dim;return d`<div class="dim">
        <span>Try the dimmer</span><input class="try" type="range" min="0" max="100" aria-label="Try the dimmer" .value=${String(e)} @input=${i=>this._dim=Number(i.target.value)} /><span class="v">${e}%</span>
        ${t.lights.map(i=>{const n=this._out(i),r=Math.round(Sn(t.dimmer_responses[i],1-e/100)*100);return d`<span style="overflow:hidden;text-overflow:ellipsis;white-space:nowrap">${U(i)}</span>
            <div class="res" title="Drag the line: ${U(i)} goes out at ${n}%"><div style="width:${r}%"></div><i style="left:${n}%"></i>
              <input type="range" min="0" max="90" step="5" style="width:90%" aria-label="${U(i)} goes out at" aria-valuetext="${n}%" .value=${String(n)}
                @input=${o=>{const l=Number(o.target.value);a.edit(c=>{l?c.dimmer_responses[i]=[[0,1],[1-l/100,0]]:delete c.dimmer_responses[i]})}} /></div>
            <span class="v">${r?`${r}%`:"Off"}</span>`})}
      </div>
      <div class="field"><span class="label">Dimming up past the Scene's brightness (Boost)</span>
        <div class="segmented" role="group" aria-label="Boost colour">${[["timeline","Keep the colour"],["neutral_white","Turn neutral white"]].map(([i,n])=>d`<button aria-pressed=${t.boost_color===i} @click=${()=>a.edit(r=>r.boost_color=i)}>${n}</button>`)}</div></div>`}_changes(){const t=a.status[a.groupId]?.manual_changes??[];if(!t.length)return d`<p class="muted" style="margin:0">None since Home Assistant started.</p>`;const e=i=>new Intl.DateTimeFormat("en-GB",{weekday:"short",hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:a.location.time_zone}).format(new Date(i));return d`<ul>${t.map(i=>d`<li class="chg"><time>${e(i.at)}</time><span>${i.summary}</span></li>`)}</ul>`}render(){const t=a.group;return d`<div class=${a.narrow?"narrow":""}>
      ${this._section("Name",g,d`<input type="text" aria-label="Name" .value=${t.name} @change=${e=>a.edit(i=>i.name=e.target.value.trim()||i.name)} />`)}
      ${this._section("Lights","A light belongs to one Light Group.",this._lights())}
      ${this._section("When a light is changed elsewhere","By another app, an automation or its own switch.",this._hold())}
      ${this._section("Timelines","Each day of the week follows one of them.",d`<kl-timelines></kl-timelines>`)}
      ${this._section("Scenes","Looks you can use at any keyframe of this group.",this._scenes())}
      ${this._section("Dimming","Drag a light's line to make it go out before the others.",this._dimmer())}
      ${this._section("Recent Manual Changes","What changed a light, newest first.",this._changes())}
      ${this._section("Advanced",g,d`<label class="field"><span class="label">Seconds between updates while the light changes</span><input type="number" min="5" max="600" style="max-width:120px" .value=${String(t.update_interval_s)} @change=${e=>a.edit(i=>i.update_interval_s=Math.max(5,Math.min(600,Number(e.target.value)||30)))} /></label>`)}
      ${this._section("Delete","Removes its Scenes, Timelines and Group Light. The lights stay as they are.",this._sure?d`<div class="row"><button class="btn danger primary" @click=${()=>a.removeGroup()}>Delete ${t.name}</button><button class="btn" @click=${()=>this._sure=!1}>Keep it</button></div>`:d`<div><button class="btn danger" @click=${()=>this._sure=!0}>${k(St,18)}Delete Light Group</button></div>`)}
    </div>`}};Ei.styles=[T,C`
      :host { display: block; max-width: 960px; width: 100%; margin: 0 auto; }
      section { display: grid; grid-template-columns: 260px minmax(0, 1fr); gap: 8px 40px; padding: 24px 0; border-top: 1px solid var(--kl-divider); }
      section:first-of-type { border-top: 0; padding-top: 8px; }
      .narrow section { grid-template-columns: minmax(0, 1fr); gap: 12px; padding: 20px 0; }
      .q p { margin: 4px 0 0; }
      .a { display: flex; flex-direction: column; gap: 12px; min-width: 0; align-items: stretch; }
      ul { list-style: none; margin: 0; padding: 0; }
      li { display: flex; align-items: center; gap: 12px; min-height: 48px; border-bottom: 1px solid var(--kl-divider); }
      li:last-child { border-bottom: 0; }
      li .n { flex: 1; min-width: 0; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
      .choice { display: flex; align-items: center; gap: 12px; min-height: 48px; padding: 0 14px; background: var(--fill); border-radius: var(--r); cursor: pointer; }
      .choice:hover { background: var(--fill-2); }
      .choice:has(input:checked) { background: var(--tint); box-shadow: inset 0 0 0 1.5px var(--kl-primary); }
      .choice .n { flex: 1; }
      .stack { gap: 8px; }
      .dim { display: grid; grid-template-columns: minmax(80px, 160px) minmax(0, 1fr) 44px; gap: 4px 12px; align-items: center; }
      .dim .res { position: relative; height: 36px; border-radius: var(--r); overflow: hidden; background: var(--fill); }
      .dim .res div { position: absolute; inset: 0 auto 0 0; background: #ffb978; }
      .dim .res input { position: absolute; inset: 0; margin: 0; width: 100%; height: 100%; opacity: 0; }
      .dim .res i { position: absolute; top: 8px; bottom: 8px; width: 4px; margin-left: 4px; border-radius: 2px; background: #1b1206; box-shadow: 0 0 0 1px rgb(255 255 255 / 0.5); }
      .dim .res:focus-within { outline: 2px solid var(--kl-primary); outline-offset: 2px; }
      .dim .v { text-align: right; font-variant-numeric: tabular-nums; }
      .dots { display: flex; flex: none; }
      .dots .swatch + .swatch { margin-left: -8px; }
      li input[type="text"] { background: transparent; padding: 0 8px; margin-left: -8px; text-overflow: ellipsis; }
      li input[type="text"]:hover { background: var(--fill); }
      .chg { align-items: flex-start; padding: 12px 0; }
      .chg time { width: 88px; flex: none; color: var(--kl-text-2); }
      .narrow .chg { flex-direction: column; gap: 2px; }
    `];let Vt=Ei;ge([M()],Vt.prototype,"_dim"),ge([M()],Vt.prototype,"_adding"),ge([M()],Vt.prototype,"_sure"),P("kl-settings-page",Vt);var Cn=Object.defineProperty,vt=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&Cn(t,e,n),n};function Ln(){const{areas:s={},devices:t={},entities:e={}}=a.hass??{},i=new Set(Object.values(a.config.groups).flatMap(r=>r.lights)),n=new Map;for(const r of a.lights){if(i.has(r.entity_id))continue;const o=e[r.entity_id],l=o?.area_id??t[o?.device_id??""]?.area_id??"";n.set(l,[...n.get(l)??[],r.entity_id])}return[...n].map(([r,o])=>({name:s[r]?.name??"",lights:o})).sort((r,o)=>+!r.name-+!o.name||r.name.localeCompare(o.name))}const Oi=class extends H{constructor(){super(...arguments),this._room=0,this._off=new Set,this._style=0,this._minute=null,this._rooms=[],this._name=""}connectedCallback(){super.connectedCallback(),this._rooms=Ln(),this._choose(0)}disconnectedCallback(){super.disconnectedCallback(),a.stop()}_choose(t){this._halt();const e=this._rooms[t];this._room=t,this._name=e?.name??"",this._off=new Set(e&&!e.name?e.lights:[])}get _lights(){return(this._rooms[this._room]?.lights??[]).filter(t=>!this._off.has(t))}get _title(){return this._name.trim()||"New Light Group"}_halt(){a.stop(),this._minute=null}_play(){if(this._minute!==null)return this._halt();const t=le(this._title,this._lights,oe[this._style]);this._minute=0,a.play(t,Object.keys(t.timelines)[0],e=>this._minute=e)}_done(){this._halt(),a.addGroup(le(this._title,this._lights,oe[this._style]))}render(){const t=this._lights,e=this._rooms,i=!Object.keys(a.config.groups).length;return e.length?d`<section class="card ${a.narrow?"narrow":""}">
      <div class="row"><h2 style="flex:1">New Light Group</h2>${i?g:d`<button class="icon-btn" aria-label="Close" @click=${()=>a.go("house")}>${k(Ct)}</button>`}</div>
      <div class="stack"><h3>Which room?</h3>
        <div class="rooms">${e.map((n,r)=>d`<button class="opt" aria-pressed=${r===this._room} @click=${()=>this._choose(r)}>${n.name||"Other lights"} <span class="muted small">${n.lights.length} ${n.lights.length===1?"light":"lights"}</span></button>`)}</div>
        <label class="field"><span class="label">Name</span><input type="text" autocomplete="off" placeholder="Living room…" .value=${this._name} @input=${n=>this._name=n.target.value} /></label>
        <div class="row" style="gap:4px 20px">${e[this._room].lights.map(n=>d`<label class="check"><input type="checkbox" .checked=${!this._off.has(n)} @change=${()=>{const r=new Set(this._off);r.has(n)?r.delete(n):r.add(n),this._off=r,this._halt()}} />${U(n)}${a.lights.find(r=>r.entity_id===n)?.state==="unavailable"?d` <span class="badge">unavailable</span>`:g}</label>`)}</div>
      </div>
      <div class="stack"><h3>How should the day feel?</h3>
        <div class="styles">${oe.map((n,r)=>{if(!t.length)return g;const o=le("",t,n),l=a.evaluate(o,Object.values(o.timelines)[0]);return d`<button class="style" aria-pressed=${r===this._style} @click=${()=>{this._halt(),this._style=r}}>
            <span><strong>${n.name}</strong> <span class="muted">${n.text}</span></span>
            <span class="day">${t.map(c=>d`<div style="background:${di(l,c)}"></div>`)}${this._minute!==null&&r===this._style?d`<i style="left:${this._minute/1440*100}%"></i>`:g}</span>
            <span class="times">${l.keyframes.map((c,h)=>{const[u,p]=c.at.split(":").map(Number),[m,b]=(l.keyframes[h-1]?.at??"-9:00").split(":").map(Number);return u*60+p-m*60-b<200&&a.narrow?g:d`<span style="left:${Math.max(5,Math.min(95,(u*60+p)/1440*100))}%">${c.at}</span>`})}</span>
          </button>`})}${t.length?g:d`<p class="empty">Pick at least one light.</p>`}</div>
      </div>
      <div class="foot">
        <button class="btn" ?disabled=${!t.length} @click=${()=>this._play()}>${k(this._minute===null?Te:Ie,18)}${this._minute===null?"Play day on these lights":`Stop (${y(this._minute)})`}</button>
        <span class="spacer"></span>
        <button class="btn primary" ?disabled=${!t.length} @click=${()=>this._done()}>Use this day</button>
      </div>
      <p class="small muted" style="margin:0">Nothing changes until you save. You can change every time and light first.</p>
    </section>`:d`<section class="card ${a.narrow?"narrow":""}"><div class="row"><h2 style="flex:1">New Light Group</h2>${i?g:d`<button class="icon-btn" aria-label="Close" @click=${()=>a.go("house")}>${k(Ct)}</button>`}</div>
        <p class="muted" style="margin:0">${a.lights.length?"Every light is in a Light Group already. Remove one from its group first, in that room\u2019s settings.":"Home Assistant has no lights yet. Add them under Settings \u25B8 Devices & services."}</p></section>`}};Oi.styles=[T,C`
      :host { display: block; width: 100%; max-width: 880px; margin: 0 auto; }
      .card { display: flex; flex-direction: column; gap: 16px; padding: 24px; }
      .narrow.card { padding: 16px; }
      .rooms { display: flex; gap: 8px; flex-wrap: wrap; }
      .opt { min-height: 44px; padding: 0 16px; border-radius: var(--r); border: 0; background: var(--fill); cursor: pointer; }
      .opt:hover, .style:hover { background: var(--fill-2); }
      .opt[aria-pressed="true"], .style[aria-pressed="true"] { background: var(--tint); box-shadow: inset 0 0 0 1.5px var(--kl-primary); }
      .styles { display: grid; gap: 12px; }
      .style { text-align: left; background: var(--fill); border: 0; border-radius: var(--kl-radius); padding: 14px; cursor: pointer; display: flex; flex-direction: column; gap: 8px; }
      .day { position: relative; border-radius: var(--r); overflow: hidden; height: 44px; display: flex; flex-direction: column; }
      .day div { flex: 1; }
      .day i { position: absolute; top: 0; bottom: 0; width: 2px; background: var(--kl-error); }
      .times { position: relative; height: 18px; font-size: 12px; color: var(--kl-text-2); }
      .times span { position: absolute; transform: translateX(-50%); white-space: nowrap; }
      .foot { display: flex; gap: 8px; flex-wrap: wrap; align-items: center; }
    `];let lt=Oi;vt([M()],lt.prototype,"_room"),vt([M()],lt.prototype,"_off"),vt([M()],lt.prototype,"_style"),vt([M()],lt.prototype,"_minute"),vt([M()],lt.prototype,"_name"),P("kl-setup-page",lt);var En=Object.defineProperty,ct=(s,t,e,i)=>{for(var n=void 0,r=s.length-1,o;r>=0;r--)(o=s[r])&&(n=o(t,e,n)||n);return n&&En(t,e,n),n};const On=760,Ti=class extends H{constructor(){super(...arguments),this.narrow=!1,this._days=!1,this._sure=!1,this._ro=new ResizeObserver(([t])=>{const e=t.contentRect.width<On;e!==a.narrow&&a.set({narrow:e})}),this._shown="",this._asked=new URLSearchParams(location.search),this._onKey=t=>{const e=t.composedPath()[0];!(t.metaKey||t.ctrlKey)||t.shiftKey||t.key!=="z"||!a.dirty||e.matches?.("input[type=text], input[type=number], input[type=time], textarea")||(t.preventDefault(),a.undo())},this._onScrollBy=t=>this.renderRoot.querySelector(".stage")?.scrollBy(0,t.detail)}connectedCallback(){super.connectedCallback(),window.addEventListener("keydown",this._onKey),this.addEventListener("kl-scroll-by",this._onScrollBy),this._ro.observe(this),this.hass&&a.connect(this.hass)}disconnectedCallback(){super.disconnectedCallback(),window.removeEventListener("keydown",this._onKey),this.removeEventListener("kl-scroll-by",this._onScrollBy),this._ro.disconnect(),a.disconnect()}willUpdate(t){t.has("hass")&&this.hass&&this.isConnected&&a.connect(this.hass),a.dirty||(this._sure=!1)}updated(){if(!a.loaded)return;this._shown||this._openAsked();const t=`${a.page}|${a.groupId}`;if(`${t}|${a.narrow}`===this._shown)return;this._shown.startsWith(`${t}|`)||this.renderRoot.querySelector(".stage")?.scrollTo(0,0),this._shown=`${t}|${a.narrow}`,this.renderRoot.querySelector('nav [aria-current="page"]')?.scrollIntoView({block:"nearest",inline:"nearest"});const e=new URL(location.href);e.searchParams.set("page",a.page),a.groupId&&e.searchParams.set("room",a.groupId),history.replaceState(history.state,"",e)}_openAsked(){const t=this._asked.get("room"),e=this._asked.get("page");a.page!=="setup"&&(e==="setup"?a.go("setup"):t&&a.config.groups[t]&&(e==="room"||e==="settings")&&(a.openRoom(t),e==="settings"&&a.go("settings")))}_tools(){const t=Object.values(a.group.timelines),e=a.page==="room";return d`<div class="tools">
      ${e?d`${t.length>1?d`<div class="segmented" role="group" aria-label="Timeline being edited">${t.map(i=>d`<button aria-pressed=${i.id===a.timelineId} @click=${()=>a.editTimeline(i.id)}>${i.name} <span class="small">${Si(i)}</span></button>`)}</div>`:g}
            <button class="btn" aria-expanded=${this._days} @click=${()=>this._days=!this._days}>${k(ds,18)}${t.length>1?"Days":Si(t[0])}</button>`:d`<button class="btn" @click=${()=>a.go("setup")}>${k(At,18)}New Light Group</button>`}
      <span class="spacer"></span>
      ${e?d`<button class="btn" title="Add keyframe" aria-label="Add keyframe" @click=${()=>a.addNext()}>${k(At,18)}${a.narrow?g:"Add keyframe"}</button>`:g}
      <kl-day-picker></kl-day-picker>
      ${e?d`<button class="btn" title="Play this day on the real lights, in one minute" aria-label=${a.playing?"Stop":"Play day"} @click=${()=>a.togglePlay()}>${k(a.playing?Ie:Te,18)}${a.narrow?g:a.playing?"Stop":"Play day"}</button>`:g}
    </div>
    ${e&&this._days?d`<section class="card rise"><kl-timelines></kl-timelines></section>`:g}`}_notes(){const t=e=>new Intl.DateTimeFormat("en-GB",{hour:"2-digit",minute:"2-digit",hourCycle:"h23",timeZone:a.location.time_zone}).format(new Date(e));return d`${a.holdsOf(a.groupId).map(e=>d`<div class="note"><p><strong>Manual Hold.</strong> ${e.text}${e.until?` Back to the Timeline at ${t(e.until)}.`:""}</p><button class="btn" @click=${()=>a.release(a.groupId,e.entityId)}>Release</button></div>`)}
      ${a.onLights?d`<div class="note blue"><p>The lights now show ${a.scene.name}.</p><button class="btn" @click=${()=>a.set({onLights:!1})}>Back to the Timeline</button></div>`:g}
      ${a.playing?d`<div class="note blue"><p>Playing this day on the lights.</p><button class="btn" @click=${()=>a.stop()}>Stop</button></div>`:g}`}_nav(){const t=a.page;if(t!=="house"&&t!=="room")return g;const e=location.pathname,i=(n,r,o,l)=>d`<a href=${n} aria-current=${r?"page":"false"} @click=${c=>{c.metaKey||c.ctrlKey||c.shiftKey||(c.preventDefault(),o())}}>${l}</a>`;return d`<nav aria-label="Rooms">${i(`${e}?page=house`,t==="house",()=>a.go("house"),d`${k(rs,18)}Whole house`)}
      ${Object.values(a.config.groups).map(n=>i(`${e}?page=room&room=${n.id}`,t==="room"&&n.id===a.groupId,()=>a.openRoom(n.id),n.name))}</nav>`}_saveButtons(){return a.dirty?d`<button class="icon-btn" aria-label="Undo" title="Undo" ?disabled=${!a.canUndo||a.saving} @click=${()=>a.undo()}>${k(hs)}</button>
      <button class="btn" ?disabled=${a.saving} @blur=${()=>this._sure=!1} @click=${()=>{this._sure&&a.discard(),this._sure=!this._sure}}>${this._sure?"Discard all?":"Discard"}</button>
      <button class="btn save" ?disabled=${a.saving} @click=${()=>a.save()}>${a.saving?"Saving\u2026":"Save"}</button>`:g}_page(){if(a.loadError)return d`<section class="card stack"><h2>Could not load Keyframe Lights</h2><p class="muted" style="margin:0">${a.loadError}</p>
        <div><button class="btn" @click=${()=>a.load()}>Try again</button></div></section>`;if(!a.loaded)return d`<div class="empty" role="status">Loading…</div>`;switch(a.page){case"house":return d`${this._tools()}<kl-house-view></kl-house-view>`;case"room":return d`${this._notes()}${this._tools()}<kl-room-editor></kl-room-editor>`;case"settings":return d`<kl-settings-page></kl-settings-page>`;case"setup":return d`<kl-setup-page></kl-setup-page>`}}render(){const t=a.loaded&&!a.loadError,e=a.page,i=t&&(e==="house"||e==="room"),n=!t||!a.group?"Keyframe Lights":e==="room"?a.group.name:e==="settings"?`${a.group.name} settings`:"Keyframe Lights";return d`<div class="stage ${a.narrow?"narrow":""}">
        <header>
          ${this.narrow?d`<button class="icon-btn lead" aria-label="Open sidebar" @click=${()=>this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))}>${k(is)}</button>`:g}
          ${t&&e==="settings"?d`<button class="icon-btn lead" aria-label="Back to ${a.group.name}" @click=${()=>a.go("room")}>${k(ss)}</button>`:g}
          ${i&&!a.narrow?this._nav():d`<h1 class="ellipsis">${n}</h1>`}
          ${t?this._saveButtons():g}
          ${t&&e==="room"?d`<button class="icon-btn" aria-label="Settings of ${a.group.name}" title="Settings" @click=${()=>a.go("settings")}>${k(ls)}</button>`:g}
        </header>
        ${i&&a.narrow?this._nav():g}
        <main>${this._page()}</main>
      </div>
      <div class="toasts" role="status" aria-live="polite">${a.message?d`<div class="toast">${a.message}</div>`:g}</div>`}};Ti.styles=[T,C`
      :host { display: block; height: 100%; background: var(--kl-bg); -webkit-font-smoothing: antialiased; }
      .stage { height: 100%; overflow: hidden auto; }
      header { position: sticky; top: 0; z-index: 5; display: flex; align-items: center; gap: 8px; height: var(--header-height, 56px); box-sizing: content-box; padding: env(safe-area-inset-top) 12px 0 20px; }
      header .lead { margin-left: -12px; }
      header, nav { background: var(--app-header-background-color, var(--kl-primary)); color: var(--app-header-text-color, var(--kl-on-primary)); }
      .narrow header { padding-left: 16px; }
      header h1 { font-size: 20px; font-weight: 500; margin: 0; flex: 1; min-width: 0; }
      header .icon-btn { color: inherit; }
      header .btn { background: rgb(255 255 255 / 0.16); color: inherit; }
      header .btn:hover:not(:disabled), header .icon-btn:hover:not(:disabled) { background: rgb(255 255 255 / 0.26); color: inherit; }
      header .btn.save, header .btn.save:hover:not(:disabled) { background: #fff; color: #0b3b52; }
      header :focus-visible, nav :focus-visible { outline-color: currentColor; outline-offset: -3px; }
      nav { display: flex; gap: 4px; overflow-x: auto; scrollbar-width: none; flex: 1; min-width: 0; align-self: stretch; }
      header nav { margin-left: -12px; }
      .narrow nav { padding: 0 4px; }
      nav a { position: relative; flex: none; display: flex; align-items: center; gap: 6px; min-height: 44px; padding: 0 12px; text-decoration: none; color: inherit; font-weight: 500; opacity: 0.8; border-radius: var(--r); }
      nav a:hover, nav a[aria-current="page"] { opacity: 1; }
      nav a::after { content: ""; position: absolute; left: 12px; right: 12px; bottom: 0; height: 3px; border-radius: 3px 3px 0 0; }
      nav a[aria-current="page"]::after { background: currentColor; }
      main { max-width: 1200px; margin: 0 auto; padding: 20px 20px calc(20px + env(safe-area-inset-bottom)); display: flex; flex-direction: column; gap: 16px; }
      .narrow main { padding: 12px 12px calc(12px + env(safe-area-inset-bottom)); gap: 12px; }
      .tools { display: flex; align-items: center; gap: 8px; flex-wrap: wrap; }
      .tools .small { color: var(--kl-text-2); margin-left: 4px; }
      .note { display: flex; align-items: center; gap: 8px 12px; padding: 8px 8px 8px 16px; border-radius: var(--kl-radius); background: color-mix(in srgb, var(--kl-warning) 16%, transparent); }
      .note p { margin: 0; flex: 1; min-width: 0; }
      .note.blue { background: var(--tint); }
      .toasts { position: fixed; z-index: 21; bottom: calc(16px + env(safe-area-inset-bottom)); left: 0; right: 0; display: grid; place-items: center; pointer-events: none; padding: 0 16px; }
      .toast { background: #323232; color: #fff; padding: 12px 16px; border-radius: var(--r); box-shadow: 0 4px 16px rgb(0 0 0 / 0.3); }
    `];let K=Ti;ct([O({attribute:!1})],K.prototype,"hass"),ct([O({type:Boolean,reflect:!0})],K.prototype,"narrow"),ct([O({attribute:!1})],K.prototype,"route"),ct([O({attribute:!1})],K.prototype,"panel"),ct([M()],K.prototype,"_days"),ct([M()],K.prototype,"_sure"),P("keyframe-lights-panel",K);export{K as KeyframeLightsPanel};
