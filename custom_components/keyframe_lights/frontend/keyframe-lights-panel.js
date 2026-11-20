const tt=globalThis,$t=tt.ShadowRoot&&(tt.ShadyCSS===void 0||tt.ShadyCSS.nativeShadow)&&"adoptedStyleSheets"in Document.prototype&&"replace"in CSSStyleSheet.prototype,kt=Symbol(),qt=new WeakMap;let Bt=class{constructor(i,e,t){if(this._$cssResult$=!0,t!==kt)throw Error("CSSResult is not constructable. Use `unsafeCSS` or `css` instead.");this.cssText=i,this.t=e}get styleSheet(){let i=this.o;const e=this.t;if($t&&i===void 0){const t=e!==void 0&&e.length===1;t&&(i=qt.get(e)),i===void 0&&((this.o=i=new CSSStyleSheet).replaceSync(this.cssText),t&&qt.set(e,i))}return i}toString(){return this.cssText}};const ui=i=>new Bt(typeof i=="string"?i:i+"",void 0,kt),E=(i,...e)=>{const t=i.length===1?i[0]:e.reduce((s,n,a)=>s+(r=>{if(r._$cssResult$===!0)return r.cssText;if(typeof r=="number")return r;throw Error("Value passed to 'css' function must be a 'css' function result: "+r+". Use 'unsafeCSS' to pass non-literal values, but take care to ensure page security.")})(n)+i[a+1],i[0]);return new Bt(t,i,kt)},gi=(i,e)=>{if($t)i.adoptedStyleSheets=e.map(t=>t instanceof CSSStyleSheet?t:t.styleSheet);else for(const t of e){const s=document.createElement("style"),n=tt.litNonce;n!==void 0&&s.setAttribute("nonce",n),s.textContent=t.cssText,i.appendChild(s)}},Ft=$t?i=>i:i=>i instanceof CSSStyleSheet?(e=>{let t="";for(const s of e.cssRules)t+=s.cssText;return ui(t)})(i):i,{is:mi,defineProperty:_i,getOwnPropertyDescriptor:fi,getOwnPropertyNames:vi,getOwnPropertySymbols:bi,getPrototypeOf:yi}=Object,st=globalThis,Zt=st.trustedTypes,$i=Zt?Zt.emptyScript:"",ki=st.reactiveElementPolyfillSupport,Re=(i,e)=>i,it={toAttribute(i,e){switch(e){case Boolean:i=i?$i:null;break;case Object:case Array:i=i==null?i:JSON.stringify(i)}return i},fromAttribute(i,e){let t=i;switch(e){case Boolean:t=i!==null;break;case Number:t=i===null?null:Number(i);break;case Object:case Array:try{t=JSON.parse(i)}catch{t=null}}return t}},xt=(i,e)=>!mi(i,e),Wt={attribute:!0,type:String,converter:it,reflect:!1,useDefault:!1,hasChanged:xt};Symbol.metadata??=Symbol("metadata"),st.litPropertyMetadata??=new WeakMap;let we=class extends HTMLElement{static addInitializer(i){this._$Ei(),(this.l??=[]).push(i)}static get observedAttributes(){return this.finalize(),this._$Eh&&[...this._$Eh.keys()]}static createProperty(i,e=Wt){if(e.state&&(e.attribute=!1),this._$Ei(),this.prototype.hasOwnProperty(i)&&((e=Object.create(e)).wrapped=!0),this.elementProperties.set(i,e),!e.noAccessor){const t=Symbol(),s=this.getPropertyDescriptor(i,t,e);s!==void 0&&_i(this.prototype,i,s)}}static getPropertyDescriptor(i,e,t){const{get:s,set:n}=fi(this.prototype,i)??{get(){return this[e]},set(a){this[e]=a}};return{get:s,set(a){const r=s?.call(this);n?.call(this,a),this.requestUpdate(i,r,t)},configurable:!0,enumerable:!0}}static getPropertyOptions(i){return this.elementProperties.get(i)??Wt}static _$Ei(){if(this.hasOwnProperty(Re("elementProperties")))return;const i=yi(this);i.finalize(),i.l!==void 0&&(this.l=[...i.l]),this.elementProperties=new Map(i.elementProperties)}static finalize(){if(this.hasOwnProperty(Re("finalized")))return;if(this.finalized=!0,this._$Ei(),this.hasOwnProperty(Re("properties"))){const e=this.properties,t=[...vi(e),...bi(e)];for(const s of t)this.createProperty(s,e[s])}const i=this[Symbol.metadata];if(i!==null){const e=litPropertyMetadata.get(i);if(e!==void 0)for(const[t,s]of e)this.elementProperties.set(t,s)}this._$Eh=new Map;for(const[e,t]of this.elementProperties){const s=this._$Eu(e,t);s!==void 0&&this._$Eh.set(s,e)}this.elementStyles=this.finalizeStyles(this.styles)}static finalizeStyles(i){const e=[];if(Array.isArray(i)){const t=new Set(i.flat(1/0).reverse());for(const s of t)e.unshift(Ft(s))}else i!==void 0&&e.push(Ft(i));return e}static _$Eu(i,e){const t=e.attribute;return t===!1?void 0:typeof t=="string"?t:typeof i=="string"?i.toLowerCase():void 0}constructor(){super(),this._$Ep=void 0,this.isUpdatePending=!1,this.hasUpdated=!1,this._$Em=null,this._$Ev()}_$Ev(){this._$ES=new Promise(i=>this.enableUpdating=i),this._$AL=new Map,this._$E_(),this.requestUpdate(),this.constructor.l?.forEach(i=>i(this))}addController(i){(this._$EO??=new Set).add(i),this.renderRoot!==void 0&&this.isConnected&&i.hostConnected?.()}removeController(i){this._$EO?.delete(i)}_$E_(){const i=new Map,e=this.constructor.elementProperties;for(const t of e.keys())this.hasOwnProperty(t)&&(i.set(t,this[t]),delete this[t]);i.size>0&&(this._$Ep=i)}createRenderRoot(){const i=this.shadowRoot??this.attachShadow(this.constructor.shadowRootOptions);return gi(i,this.constructor.elementStyles),i}connectedCallback(){this.renderRoot??=this.createRenderRoot(),this.enableUpdating(!0),this._$EO?.forEach(i=>i.hostConnected?.())}enableUpdating(i){}disconnectedCallback(){this._$EO?.forEach(i=>i.hostDisconnected?.())}attributeChangedCallback(i,e,t){this._$AK(i,t)}_$ET(i,e){const t=this.constructor.elementProperties.get(i),s=this.constructor._$Eu(i,t);if(s!==void 0&&t.reflect===!0){const n=(t.converter?.toAttribute!==void 0?t.converter:it).toAttribute(e,t.type);this._$Em=i,n==null?this.removeAttribute(s):this.setAttribute(s,n),this._$Em=null}}_$AK(i,e){const t=this.constructor,s=t._$Eh.get(i);if(s!==void 0&&this._$Em!==s){const n=t.getPropertyOptions(s),a=typeof n.converter=="function"?{fromAttribute:n.converter}:n.converter?.fromAttribute!==void 0?n.converter:it;this._$Em=s;const r=a.fromAttribute(e,n.type);this[s]=r??this._$Ej?.get(s)??r,this._$Em=null}}requestUpdate(i,e,t,s=!1,n){if(i!==void 0){const a=this.constructor;if(s===!1&&(n=this[i]),t??=a.getPropertyOptions(i),!((t.hasChanged??xt)(n,e)||t.useDefault&&t.reflect&&n===this._$Ej?.get(i)&&!this.hasAttribute(a._$Eu(i,t))))return;this.C(i,e,t)}this.isUpdatePending===!1&&(this._$ES=this._$EP())}C(i,e,{useDefault:t,reflect:s,wrapped:n},a){t&&!(this._$Ej??=new Map).has(i)&&(this._$Ej.set(i,a??e??this[i]),n!==!0||a!==void 0)||(this._$AL.has(i)||(this.hasUpdated||t||(e=void 0),this._$AL.set(i,e)),s===!0&&this._$Em!==i&&(this._$Eq??=new Set).add(i))}async _$EP(){this.isUpdatePending=!0;try{await this._$ES}catch(e){Promise.reject(e)}const i=this.scheduleUpdate();return i!=null&&await i,!this.isUpdatePending}scheduleUpdate(){return this.performUpdate()}performUpdate(){if(!this.isUpdatePending)return;if(!this.hasUpdated){if(this.renderRoot??=this.createRenderRoot(),this._$Ep){for(const[s,n]of this._$Ep)this[s]=n;this._$Ep=void 0}const t=this.constructor.elementProperties;if(t.size>0)for(const[s,n]of t){const{wrapped:a}=n,r=this[s];a!==!0||this._$AL.has(s)||r===void 0||this.C(s,void 0,n,r)}}let i=!1;const e=this._$AL;try{i=this.shouldUpdate(e),i?(this.willUpdate(e),this._$EO?.forEach(t=>t.hostUpdate?.()),this.update(e)):this._$EM()}catch(t){throw i=!1,this._$EM(),t}i&&this._$AE(e)}willUpdate(i){}_$AE(i){this._$EO?.forEach(e=>e.hostUpdated?.()),this.hasUpdated||(this.hasUpdated=!0,this.firstUpdated(i)),this.updated(i)}_$EM(){this._$AL=new Map,this.isUpdatePending=!1}get updateComplete(){return this.getUpdateComplete()}getUpdateComplete(){return this._$ES}shouldUpdate(i){return!0}update(i){this._$Eq&&=this._$Eq.forEach(e=>this._$ET(e,this[e])),this._$EM()}updated(i){}firstUpdated(i){}};we.elementStyles=[],we.shadowRootOptions={mode:"open"},we[Re("elementProperties")]=new Map,we[Re("finalized")]=new Map,ki?.({ReactiveElement:we}),(st.reactiveElementVersions??=[]).push("2.1.2");const wt=globalThis,Jt=i=>i,nt=wt.trustedTypes,Xt=nt?nt.createPolicy("lit-html",{createHTML:i=>i}):void 0,Yt="$lit$",re=`lit$${Math.random().toFixed(9).slice(2)}$`,Qt="?"+re,xi=`<${Qt}>`,ge=document,Ke=()=>ge.createComment(""),ze=i=>i===null||typeof i!="object"&&typeof i!="function",St=Array.isArray,wi=i=>St(i)||typeof i?.[Symbol.iterator]=="function",Mt=`[ 	
\f\r]`,Ue=/<(?:(!--|\/[^a-zA-Z])|(\/?[a-zA-Z][^>\s]*)|(\/?$))/g,es=/-->/g,ts=/>/g,me=RegExp(`>|${Mt}(?:([^\\s"'>=/]+)(${Mt}*=${Mt}*(?:[^ 	
\f\r"'\`<>=]|("|')|))|$)`,"g"),ss=/'/g,is=/"/g,ns=/^(?:script|style|textarea|title)$/i,Si=i=>(e,...t)=>({_$litType$:i,strings:e,values:t}),l=Si(1),Se=Symbol.for("lit-noChange"),c=Symbol.for("lit-nothing"),as=new WeakMap,_e=ge.createTreeWalker(ge,129);function rs(i,e){if(!St(i)||!i.hasOwnProperty("raw"))throw Error("invalid template strings array");return Xt!==void 0?Xt.createHTML(e):e}const Mi=(i,e)=>{const t=i.length-1,s=[];let n,a=e===2?"<svg>":e===3?"<math>":"",r=Ue;for(let o=0;o<t;o++){const d=i[o];let h,p,u=-1,_=0;for(;_<d.length&&(r.lastIndex=_,p=r.exec(d),p!==null);)_=r.lastIndex,r===Ue?p[1]==="!--"?r=es:p[1]!==void 0?r=ts:p[2]!==void 0?(ns.test(p[2])&&(n=RegExp("</"+p[2],"g")),r=me):p[3]!==void 0&&(r=me):r===me?p[0]===">"?(r=n??Ue,u=-1):p[1]===void 0?u=-2:(u=r.lastIndex-p[2].length,h=p[1],r=p[3]===void 0?me:p[3]==='"'?is:ss):r===is||r===ss?r=me:r===es||r===ts?r=Ue:(r=me,n=void 0);const f=r===me&&i[o+1].startsWith("/>")?" ":"";a+=r===Ue?d+xi:u>=0?(s.push(h),d.slice(0,u)+Yt+d.slice(u)+re+f):d+re+(u===-2?o:f)}return[rs(i,a+(i[t]||"<?>")+(e===2?"</svg>":e===3?"</math>":"")),s]};class Qe{constructor({strings:e,_$litType$:t},s){let n;this.parts=[];let a=0,r=0;const o=e.length-1,d=this.parts,[h,p]=Mi(e,t);if(this.el=Qe.createElement(h,s),_e.currentNode=this.el.content,t===2||t===3){const u=this.el.content.firstChild;u.replaceWith(...u.childNodes)}for(;(n=_e.nextNode())!==null&&d.length<o;){if(n.nodeType===1){if(n.hasAttributes())for(const u of n.getAttributeNames())if(u.endsWith(Yt)){const _=p[r++],f=n.getAttribute(u).split(re),T=/([.?@])?(.*)/.exec(_);d.push({type:1,index:a,name:T[2],strings:f,ctor:T[1]==="."?Ai:T[1]==="?"?Ii:T[1]==="@"?Oi:at}),n.removeAttribute(u)}else u.startsWith(re)&&(d.push({type:6,index:a}),n.removeAttribute(u));if(ns.test(n.tagName)){const u=n.textContent.split(re),_=u.length-1;if(_>0){n.textContent=nt?nt.emptyScript:"";for(let f=0;f<_;f++)n.append(u[f],Ke()),_e.nextNode(),d.push({type:2,index:++a});n.append(u[_],Ke())}}}else if(n.nodeType===8)if(n.data===Qt)d.push({type:2,index:a});else{let u=-1;for(;(u=n.data.indexOf(re,u+1))!==-1;)d.push({type:7,index:a}),u+=re.length-1}a++}}static createElement(e,t){const s=ge.createElement("template");return s.innerHTML=e,s}}function Me(i,e,t=i,s){if(e===Se)return e;let n=s!==void 0?t._$Co?.[s]:t._$Cl;const a=ze(e)?void 0:e._$litDirective$;return n?.constructor!==a&&(n?._$AO?.(!1),a===void 0?n=void 0:(n=new a(i),n._$AT(i,t,s)),s!==void 0?(t._$Co??=[])[s]=n:t._$Cl=n),n!==void 0&&(e=Me(i,n._$AS(i,e.values),n,s)),e}class Ci{constructor(e,t){this._$AV=[],this._$AN=void 0,this._$AD=e,this._$AM=t}get parentNode(){return this._$AM.parentNode}get _$AU(){return this._$AM._$AU}u(e){const{el:{content:t},parts:s}=this._$AD,n=(e?.creationScope??ge).importNode(t,!0);_e.currentNode=n;let a=_e.nextNode(),r=0,o=0,d=s[0];for(;d!==void 0;){if(r===d.index){let h;d.type===2?h=new et(a,a.nextSibling,this,e):d.type===1?h=new d.ctor(a,d.name,d.strings,this,e):d.type===6&&(h=new Ti(a,this,e)),this._$AV.push(h),d=s[++o]}r!==d?.index&&(a=_e.nextNode(),r++)}return _e.currentNode=ge,n}p(e){let t=0;for(const s of this._$AV)s!==void 0&&(s.strings!==void 0?(s._$AI(e,s,t),t+=s.strings.length-2):s._$AI(e[t])),t++}}class et{get _$AU(){return this._$AM?._$AU??this._$Cv}constructor(e,t,s,n){this.type=2,this._$AH=c,this._$AN=void 0,this._$AA=e,this._$AB=t,this._$AM=s,this.options=n,this._$Cv=n?.isConnected??!0}get parentNode(){let e=this._$AA.parentNode;const t=this._$AM;return t!==void 0&&e?.nodeType===11&&(e=t.parentNode),e}get startNode(){return this._$AA}get endNode(){return this._$AB}_$AI(e,t=this){e=Me(this,e,t),ze(e)?e===c||e==null||e===""?(this._$AH!==c&&this._$AR(),this._$AH=c):e!==this._$AH&&e!==Se&&this._(e):e._$litType$!==void 0?this.$(e):e.nodeType!==void 0?this.T(e):wi(e)?this.k(e):this._(e)}O(e){return this._$AA.parentNode.insertBefore(e,this._$AB)}T(e){this._$AH!==e&&(this._$AR(),this._$AH=this.O(e))}_(e){this._$AH!==c&&ze(this._$AH)?this._$AA.nextSibling.data=e:this.T(ge.createTextNode(e)),this._$AH=e}$(e){const{values:t,_$litType$:s}=e,n=typeof s=="number"?this._$AC(e):(s.el===void 0&&(s.el=Qe.createElement(rs(s.h,s.h[0]),this.options)),s);if(this._$AH?._$AD===n)this._$AH.p(t);else{const a=new Ci(n,this),r=a.u(this.options);a.p(t),this.T(r),this._$AH=a}}_$AC(e){let t=as.get(e.strings);return t===void 0&&as.set(e.strings,t=new Qe(e)),t}k(e){St(this._$AH)||(this._$AH=[],this._$AR());const t=this._$AH;let s,n=0;for(const a of e)n===t.length?t.push(s=new et(this.O(Ke()),this.O(Ke()),this,this.options)):s=t[n],s._$AI(a),n++;n<t.length&&(this._$AR(s&&s._$AB.nextSibling,n),t.length=n)}_$AR(e=this._$AA.nextSibling,t){for(this._$AP?.(!1,!0,t);e!==this._$AB;){const s=Jt(e).nextSibling;Jt(e).remove(),e=s}}setConnected(e){this._$AM===void 0&&(this._$Cv=e,this._$AP?.(e))}}class at{get tagName(){return this.element.tagName}get _$AU(){return this._$AM._$AU}constructor(e,t,s,n,a){this.type=1,this._$AH=c,this._$AN=void 0,this.element=e,this.name=t,this._$AM=n,this.options=a,s.length>2||s[0]!==""||s[1]!==""?(this._$AH=Array(s.length-1).fill(new String),this.strings=s):this._$AH=c}_$AI(e,t=this,s,n){const a=this.strings;let r=!1;if(a===void 0)e=Me(this,e,t,0),r=!ze(e)||e!==this._$AH&&e!==Se,r&&(this._$AH=e);else{const o=e;let d,h;for(e=a[0],d=0;d<a.length-1;d++)h=Me(this,o[s+d],t,d),h===Se&&(h=this._$AH[d]),r||=!ze(h)||h!==this._$AH[d],h===c?e=c:e!==c&&(e+=(h??"")+a[d+1]),this._$AH[d]=h}r&&!n&&this.j(e)}j(e){e===c?this.element.removeAttribute(this.name):this.element.setAttribute(this.name,e??"")}}class Ai extends at{constructor(){super(...arguments),this.type=3}j(e){this.element[this.name]=e===c?void 0:e}}class Ii extends at{constructor(){super(...arguments),this.type=4}j(e){this.element.toggleAttribute(this.name,!!e&&e!==c)}}class Oi extends at{constructor(e,t,s,n,a){super(e,t,s,n,a),this.type=5}_$AI(e,t=this){if((e=Me(this,e,t,0)??c)===Se)return;const s=this._$AH,n=e===c&&s!==c||e.capture!==s.capture||e.once!==s.once||e.passive!==s.passive,a=e!==c&&(s===c||n);n&&this.element.removeEventListener(this.name,this,s),a&&this.element.addEventListener(this.name,this,e),this._$AH=e}handleEvent(e){typeof this._$AH=="function"?this._$AH.call(this.options?.host??this.element,e):this._$AH.handleEvent(e)}}class Ti{constructor(e,t,s){this.element=e,this.type=6,this._$AN=void 0,this._$AM=t,this.options=s}get _$AU(){return this._$AM._$AU}_$AI(e){Me(this,e)}}const Li=wt.litHtmlPolyfillSupport;Li?.(Qe,et),(wt.litHtmlVersions??=[]).push("3.3.3");const Ei=(i,e,t)=>{const s=t?.renderBefore??e;let n=s._$litPart$;if(n===void 0){const a=t?.renderBefore??null;s._$litPart$=n=new et(e.insertBefore(Ke(),a),a,void 0,t??{})}return n._$AI(i),n},Ct=globalThis;let I=class extends we{constructor(){super(...arguments),this.renderOptions={host:this},this._$Do=void 0}createRenderRoot(){const i=super.createRenderRoot();return this.renderOptions.renderBefore??=i.firstChild,i}update(i){const e=this.render();this.hasUpdated||(this.renderOptions.isConnected=this.isConnected),super.update(i),this._$Do=Ei(e,this.renderRoot,this.renderOptions)}connectedCallback(){super.connectedCallback(),this._$Do?.setConnected(!0)}disconnectedCallback(){super.disconnectedCallback(),this._$Do?.setConnected(!1)}render(){return Se}};I._$litElement$=!0,I.finalized=!0,Ct.litElementHydrateSupport?.({LitElement:I});const Ni=Ct.litElementPolyfillSupport;Ni?.({LitElement:I}),(Ct.litElementVersions??=[]).push("4.2.2");const Hi={attribute:!0,type:String,converter:it,reflect:!1,hasChanged:xt},Di=(i=Hi,e,t)=>{const{kind:s,metadata:n}=t;let a=globalThis.litPropertyMetadata.get(n);if(a===void 0&&globalThis.litPropertyMetadata.set(n,a=new Map),s==="setter"&&((i=Object.create(i)).wrapped=!0),a.set(t.name,i),s==="accessor"){const{name:r}=t;return{set(o){const d=e.get.call(this);e.set.call(this,o),this.requestUpdate(r,d,i,!0,o)},init(o){return o!==void 0&&this.C(r,void 0,i,o),o}}}if(s==="setter"){const{name:r}=t;return function(o){const d=this[r];e.call(this,o),this.requestUpdate(r,d,i,!0,o)}}throw Error("Unsupported decorator location: "+s)};function g(i){return(e,t)=>typeof t=="object"?Di(i,e,t):((s,n,a)=>{const r=n.hasOwnProperty(a);return n.constructor.createProperty(a,s),r?Object.getOwnPropertyDescriptor(n,a):void 0})(i,e,t)}function m(i){return g({...i,state:!0,attribute:!1})}const ji=i=>(...e)=>({_$litDirective$:i,values:e});let Pi=class{constructor(i){}get _$AU(){return this._$AM._$AU}_$AT(i,e,t){this._$Ct=i,this._$AM=e,this._$Ci=t}_$AS(i,e){return this.update(i,e)}update(i,e){return this.render(...e)}};const Ri={},Ki=(i,e=Ri)=>i._$AH=e,zi=ji(class extends Pi{constructor(){super(...arguments),this.key=c}render(i,e){return this.key=i,e}update(i,[e,t]){return e!==this.key&&(Ki(i),this.key=e),t}}),z="keyframe_lights",Ui=i=>i.connection.sendMessagePromise({type:`${z}/config`}),Vi=i=>i.connection.sendMessagePromise({type:`${z}/lights`}),os=(i,e)=>i.connection.sendMessagePromise({type:`${z}/validate`,group:e}),ls=(i,e)=>i.connection.sendMessagePromise({type:`${z}/group/save`,group:e}),Gi=(i,e)=>i.connection.sendMessagePromise({type:`${z}/group/delete`,group_id:e}),ds=(i,e,t,s,n=5)=>i.connection.sendMessagePromise({type:`${z}/evaluate`,group:e,timeline_id:t,date:s,step_minutes:n}),qi=(i,e)=>i.connection.sendMessagePromise({type:`${z}/capture`,entity_ids:e}),Bi=(i,e)=>i.connection.subscribeMessage(e,{type:`${z}/status/subscribe`}),Fi=(i,e,t,s,n,a=240,r=60)=>i.connection.subscribeMessage(n,{type:`${z}/preview/play`,group:e,timeline_id:t,date:s,start_minute:a,duration_s:r}),cs=(i,e,t)=>i.connection.sendMessagePromise({type:`${z}/preview/scene`,group:e,scene:t}),At=(i,e)=>i.connection.sendMessagePromise({type:`${z}/preview/stop`,group_id:e}),Zi=(i,e,t)=>i.connection.sendMessagePromise({type:`${z}/hold/release`,group_id:e,...t?{entity_id:t}:{}}),Wi=(i,e,t,s=!1)=>i.connection.sendMessagePromise({type:`${z}/timeline/select`,group_id:e,timeline_id:t,turn_on:s});function rt(i){if(i&&typeof i=="object"&&"code"in i){const e=i.code;return typeof e=="string"?e:e!=null?String(e):void 0}}function U(i){return i&&typeof i=="object"&&"message"in i&&typeof i.message=="string"?i.message:typeof i=="string"?i:"Unknown error"}function B(){const i=new Uint8Array(10);(globalThis.crypto??window.crypto).getRandomValues(i);const e="abcdefghijklmnopqrstuvwxyz0123456789";let t=e[i[0]%26];for(let s=1;s<i.length;s++)t+=e[i[s]%e.length];return t}const Ve=i=>structuredClone(i);function ot(i,e){const t=Ve(i);return e(t),t}function Ce(i,e){let t;const s=(...n)=>{window.clearTimeout(t),t=window.setTimeout(()=>i(...n),e)};return s.cancel=()=>window.clearTimeout(t),s}function b(i,e,t){i.dispatchEvent(new CustomEvent(e,{detail:t,bubbles:!0,composed:!0}))}const k=1440;function N(i){if(!i)return null;const e=/^(\d{1,2}):(\d{2})/.exec(i);return e?Number(e[1])*60+Number(e[2]):null}function J(i){const e=(Math.round(i)%k+k)%k;return`${String(Math.floor(e/60)).padStart(2,"0")}:${String(e%60).padStart(2,"0")}`}function hs(i){if(!i)return"";const e=i>0?"+":"\u2212",t=Math.abs(Math.round(i)),s=Math.floor(t/60),n=t%60;return` ${e} ${s?`${s} h`:""}${s&&n?" ":""}${n?`${n} min`:""}`}function It(i){const e=new Date;try{const t=new Intl.DateTimeFormat("en-CA",{timeZone:i,year:"numeric",month:"2-digit",day:"2-digit",hour:"2-digit",minute:"2-digit",hourCycle:"h23"}).formatToParts(e),s=n=>t.find(a=>a.type===n)?.value??"00";return{date:`${s("year")}-${s("month")}-${s("day")}`,minute:Number(s("hour"))*60+Number(s("minute"))}}catch{const t=s=>String(s).padStart(2,"0");return{date:`${e.getFullYear()}-${t(e.getMonth()+1)}-${t(e.getDate())}`,minute:e.getHours()*60+e.getMinutes()}}}const ps=i=>String(i).padStart(2,"0");function us(i,e){const t=new Date(Date.UTC(i,0,e));return`${t.getUTCFullYear()}-${ps(t.getUTCMonth()+1)}-${ps(t.getUTCDate())}`}function gs(i){const[e,t,s]=i.split("-").map(Number);return Math.round((Date.UTC(e,t-1,s)-Date.UTC(e,0,1))/864e5)+1}function ms(i){return i%4===0&&i%100!==0||i%400===0?366:365}function lt(i){const[e,t,s]=i.split("-").map(Number);return(new Date(Date.UTC(e,t-1,s)).getUTCDay()+6)%7}function Ae(i,e){const[t,s,n]=i.split("-").map(Number);try{return new Intl.DateTimeFormat(e||void 0,{weekday:"short",day:"numeric",month:"short",timeZone:"UTC"}).format(new Date(Date.UTC(t,s-1,n)))}catch{return i}}const _s=["Mo","Tu","We","Th","Fr","Sa","Su"],fe=["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"],Ji=0,Ot=1440;function fs(i){const e=i.trim();if(!/^\d+$/.test(e))return null;const t=Number(e);return t<=Ot?t:null}const dt={enforce:{label:"Enforce",help:"Put the light back on the Timeline after a Manual Change."},hold_light:{label:"Hold Light",help:"Put only the changed light on Manual Hold."},hold_group:{label:"Hold Group",help:"Put the whole Light Group on Manual Hold."}},Ie={dawn:"Dawn",sunrise:"Sunrise",noon:"Solar noon",sunset:"Sunset",dusk:"Dusk",elevation:"Sun elevation"},Ge={linear:"Linear",ease_in:"Ease in",ease_out:"Ease out",ease_in_out:"Ease in-out"};function Tt([i,e,t]){return`#${[i,e,t].map(s=>Math.max(0,Math.min(255,Math.round(s))).toString(16).padStart(2,"0")).join("")}`}function Xi(i){const e=/^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(i.trim());return e?[parseInt(e[1],16),parseInt(e[2],16),parseInt(e[3],16)]:[255,255,255]}function vs(i){const e=Math.max(1e3,Math.min(4e4,i))/100;let t,s,n;e<=66?(t=255,s=99.4708025861*Math.log(e)-161.1195681661,n=e<=19?0:138.5177312231*Math.log(e-10)-305.0447927307):(t=329.698727446*Math.pow(e-60,-.1332047592),s=288.1221695283*Math.pow(e-60,-.0755148492),n=255);const a=r=>Math.max(0,Math.min(255,Math.round(r)));return[a(t),a(s),a(n)]}const oe=i=>`rgb(${i[0]}, ${i[1]}, ${i[2]})`,Lt={brightness:!0,color_temp:!1,color:!1,min_kelvin:null,max_kelvin:null},Oe=2e3,Te=6500;function le(){return{on:null,brightness:null,color_temp_kelvin:null,rgb_color:null}}function Et(i,e){return e.find(t=>t.entity_id===i)?.capabilities??Lt}function Yi(i){if(!i.length)return{brightness:!0,color_temp:!0,color:!0,min_kelvin:Oe,max_kelvin:Te};const e=i.filter(n=>n.color_temp),t=e.map(n=>n.min_kelvin??Oe),s=e.map(n=>n.max_kelvin??Te);return{brightness:i.some(n=>n.brightness),color_temp:e.length>0,color:i.some(n=>n.color),min_kelvin:e.length?Math.min(...t):null,max_kelvin:e.length?Math.max(...s):null}}function bs(i,e){const t=i??le();if(!e)return{...t};const s=e.color_temp_kelvin!==null||e.rgb_color!==null;return{on:e.on??t.on,brightness:e.brightness??t.brightness,color_temp_kelvin:s?e.color_temp_kelvin:t.color_temp_kelvin,rgb_color:s?e.rgb_color:t.rgb_color}}function Qi(i,e){return{...i,brightness:e.brightness?i.brightness:null,color_temp_kelvin:e.color_temp?i.color_temp_kelvin:null,rgb_color:e.color?i.rgb_color:null}}function ct(i,e){if(i.on===!1||i.brightness===0)return null;let t=[255,244,229];i.rgb_color&&(!e||e.color)?t=i.rgb_color:i.color_temp_kelvin&&(!e||e.color_temp)&&(t=vs(i.color_temp_kelvin));const s=.25+.75*((i.brightness??100)/100);return t.map(n=>Math.round(n*s))}function ht(i){if(i.on===!1)return"Off";const e=[];return i.brightness!==null&&e.push(`${Math.round(i.brightness)}%`),i.color_temp_kelvin!==null&&e.push(`${i.color_temp_kelvin} K`),i.rgb_color&&e.push(Tt(i.rgb_color)),e.length?e.join(" \xB7 "):i.on===!0?"On":"\u2014"}function Le(i){if(i.kind==="clock")return i.clock_time??"--:--";const e=i.sun;if(!e)return"Sun Event";let t=Ie[e.event]??e.event;return e.event==="elevation"&&(t=`Sun at ${e.elevation??0}\xB0 ${e.direction==="setting"?"setting":"rising"}`),t+hs(e.offset_minutes)}function ys(i,e){if(!e)return null;for(const t of Object.values(i.timelines)){const s=t.keyframes.find(n=>n.id===e);if(s)return{timeline:t,keyframe:s}}return null}function Ee(i,e){return e&&i.scenes[e]?.name||"Unknown Scene"}const x=i=>i.severity==="error",Nt=i=>i.some(x);function R(i,e){customElements.get(i)||customElements.define(i,e)}function $s(i,e){return new Promise(t=>b(i,"kl-confirm",{...e,resolve:t}))}function se(i,e,t="info"){b(i,"kl-toast",{message:e,kind:t})}function ks(){return{kind:"blend",fade_minutes:10,easing:{preset:"linear",bezier:null}}}function en(i){return{id:B(),name:i,default:{on:!0,brightness:80,color_temp_kelvin:null,rgb_color:null},lights:{}}}function Ht(){return{event:"sunset",elevation:null,direction:null,offset_minutes:0,compression:100,clamp:null}}function pt(i,e){return{id:B(),scene_id:i,kind:"clock",clock_time:e,sun:null,transition:ks(),auto_on:!1,reset_dimmer:!1}}function tn(i){return{id:B(),scene_id:i,kind:"solar",clock_time:null,sun:Ht(),transition:ks(),auto_on:!1,reset_dimmer:!1}}function xs(i,e){return{id:B(),name:i,weekdays:e,keyframes:[]}}function sn(i){const e={id:B(),name:"Day",default:{on:!0,brightness:100,color_temp_kelvin:4e3,rgb_color:null},lights:{}},t={id:B(),name:"Evening",default:{on:!0,brightness:45,color_temp_kelvin:2700,rgb_color:null},lights:{}},s=xs("Every day",[0,1,2,3,4,5,6]);return s.keyframes=[pt(e.id,"07:00"),pt(t.id,"20:00")],{id:B(),name:i,lights:[],hold_policy:"hold_group",hold_release_minutes:0,boost_color:"timeline",update_interval_s:30,scenes:{[e.id]:e,[t.id]:t},timelines:{[s.id]:s},dimmer_responses:{},light_options:{}}}const nn="M3,6H21V8H3V6M3,11H21V13H3V11M3,16H21V18H3V16Z",an="M20,11V13H8L13.5,18.5L12.08,19.92L4.16,12L12.08,4.08L13.5,5.5L8,11H20Z",qe="M19,13H13V19H11V13H5V11H11V5H13V11H19V13Z",rn="M8,5.14V19.14L19,12.14L8,5.14Z",ws="M18,18H6V6H18V18Z",Ss="M12,2A7,7 0 0,0 5,9C5,11.38 6.19,13.47 8,14.74V17A1,1 0 0,0 9,18H15A1,1 0 0,0 16,17V14.74C17.81,13.47 19,11.38 19,9A7,7 0 0,0 12,2M9,21A1,1 0 0,0 10,22H14A1,1 0 0,0 15,21V20H9V21Z",on="M19,13H5V11H19V13Z",Be="M19,4H15.5L14.5,3H9.5L8.5,4H5V6H19M6,19A2,2 0 0,0 8,21H16A2,2 0 0,0 18,19V7H6V19Z",Ms="M19,21H8V7H19M19,5H8A2,2 0 0,0 6,7V21A2,2 0 0,0 8,23H19A2,2 0 0,0 21,21V7A2,2 0 0,0 19,5M16,1H4A2,2 0 0,0 2,3V17H4V3H16V1Z",ln="M19,6.41L17.59,5L12,10.59L6.41,5L5,6.41L10.59,12L5,17.59L6.41,19L12,13.41L17.59,19L19,17.59L13.41,12L19,6.41Z",dn="M12,5.69L17,10.19V18H15V12H9V18H7V10.19L12,5.69M12,3L2,12H5V20H11V14H13V20H19V12H22L12,3Z",Dt="M8.59,16.58L13.17,12L8.59,7.41L10,6L16,12L10,18L8.59,16.58Z",X="M13,14H11V10H13M13,18H11V16H13M1,21H23L12,2L1,21Z",Y="M13,13H11V7H13M13,17H11V15H13M12,2A10,10 0 0,0 2,12A10,10 0 0,0 12,22A10,10 0 0,0 22,12A10,10 0 0,0 12,2Z",cn="M4,4H7L9,2H15L17,4H20A2,2 0 0,1 22,6V18A2,2 0 0,1 20,20H4A2,2 0 0,1 2,18V6A2,2 0 0,1 4,4M12,7A5,5 0 0,0 7,12A5,5 0 0,0 12,17A5,5 0 0,0 17,12A5,5 0 0,0 12,7M12,9A3,3 0 0,1 15,12A3,3 0 0,1 12,15A3,3 0 0,1 9,12A3,3 0 0,1 12,9Z",hn="M20.71,7.04C21.1,6.65 21.1,6 20.71,5.63L18.37,3.29C18,2.9 17.35,2.9 16.96,3.29L15.12,5.12L18.87,8.87M3,17.25V21H6.75L17.81,9.93L14.06,6.18L3,17.25Z",pn="M12,7A5,5 0 0,1 17,12A5,5 0 0,1 12,17A5,5 0 0,1 7,12A5,5 0 0,1 12,7M12,9A3,3 0 0,0 9,12A3,3 0 0,0 12,15A3,3 0 0,0 15,12A3,3 0 0,0 12,9M12,2L14.39,5.42C13.65,5.15 12.84,5 12,5C11.16,5 10.35,5.15 9.61,5.42L12,2M3.34,7L7.5,6.65C6.9,7.16 6.36,7.78 5.94,8.5C5.5,9.24 5.25,10 5.11,10.79L3.34,7M3.36,17L5.12,13.23C5.26,14 5.53,14.78 5.95,15.5C6.37,16.24 6.91,16.86 7.5,17.37L3.36,17M20.65,7L18.88,10.79C18.74,10 18.47,9.23 18.05,8.5C17.63,7.78 17.1,7.15 16.5,6.64L20.65,7M20.64,17L16.5,17.36C17.09,16.85 17.62,16.22 18.04,15.5C18.46,14.77 18.73,14 18.87,13.21L20.64,17M12,22L9.59,18.56C10.33,18.83 11.14,19 12,19C12.82,19 13.63,18.83 14.37,18.56L12,22Z",un="M12,20A8,8 0 0,0 20,12A8,8 0 0,0 12,4A8,8 0 0,0 4,12A8,8 0 0,0 12,20M12,2A10,10 0 0,1 22,12A10,10 0 0,1 12,22C6.47,22 2,17.5 2,12A10,10 0 0,1 12,2M12.5,7V12.25L17,14.92L16.25,16.15L11,13V7H12.5Z",gn="M12,4A4,4 0 0,1 16,8A4,4 0 0,1 12,12A4,4 0 0,1 8,8A4,4 0 0,1 12,4M12,14C16.42,14 20,15.79 20,18V20H4V18C4,15.79 7.58,14 12,14Z",mn="M12,2A2,2 0 0,1 14,4C14,4.74 13.6,5.39 13,5.73V7H14A7,7 0 0,1 21,14H22A1,1 0 0,1 23,15V18A1,1 0 0,1 22,19H21V20A2,2 0 0,1 19,22H5A2,2 0 0,1 3,20V19H2A1,1 0 0,1 1,18V15A1,1 0 0,1 2,14H3A7,7 0 0,1 10,7H11V5.73C10.4,5.39 10,4.74 10,4A2,2 0 0,1 12,2M7.5,13A2.5,2.5 0 0,0 5,15.5A2.5,2.5 0 0,0 7.5,18A2.5,2.5 0 0,0 10,15.5A2.5,2.5 0 0,0 7.5,13M16.5,13A2.5,2.5 0 0,0 14,15.5A2.5,2.5 0 0,0 16.5,18A2.5,2.5 0 0,0 19,15.5A2.5,2.5 0 0,0 16.5,13Z",_n="M17.8,20C17.4,21.2 16.3,22 15,22H5C3.3,22 2,20.7 2,19V18H5L14.2,18C14.6,19.2 15.7,20 17,20H17.8M19,2C20.7,2 22,3.3 22,5V6H20V5C20,4.4 19.6,4 19,4C18.4,4 18,4.4 18,5V18H17C16.4,18 16,17.6 16,17V16H5V5C5,3.3 6.3,2 8,2H19M8,6V8H15V6H8M8,10V12H14V10H8Z",Cs="M12,15.5A3.5,3.5 0 0,1 8.5,12A3.5,3.5 0 0,1 12,8.5A3.5,3.5 0 0,1 15.5,12A3.5,3.5 0 0,1 12,15.5M19.43,12.97C19.47,12.65 19.5,12.33 19.5,12C19.5,11.67 19.47,11.34 19.43,11L21.54,9.37C21.73,9.22 21.78,8.95 21.66,8.73L19.66,5.27C19.54,5.05 19.27,4.96 19.05,5.05L16.56,6.05C16.04,5.66 15.5,5.32 14.87,5.07L14.5,2.42C14.46,2.18 14.25,2 14,2H10C9.75,2 9.54,2.18 9.5,2.42L9.13,5.07C8.5,5.32 7.96,5.66 7.44,6.05L4.95,5.05C4.73,4.96 4.46,5.05 4.34,5.27L2.34,8.73C2.21,8.95 2.27,9.22 2.46,9.37L4.57,11C4.53,11.34 4.5,11.67 4.5,12C4.5,12.33 4.53,12.65 4.57,12.97L2.46,14.63C2.27,14.78 2.21,15.05 2.34,15.27L4.34,18.73C4.46,18.95 4.73,19.03 4.95,18.95L7.44,17.94C7.96,18.34 8.5,18.68 9.13,18.93L9.5,21.58C9.54,21.82 9.75,22 10,22H14C14.25,22 14.46,21.82 14.5,21.58L14.87,18.93C15.5,18.67 16.04,18.34 16.56,17.94L19.05,18.95C19.27,19.03 19.54,18.95 19.66,18.73L21.66,15.27C21.78,15.05 21.73,14.78 21.54,14.63L19.43,12.97Z",fn="M12,0C8.96,0 6.21,1.23 4.22,3.22L5.63,4.63C7.26,3 9.5,2 12,2C14.5,2 16.74,3 18.36,4.64L19.77,3.23C17.79,1.23 15.04,0 12,0M7.05,6.05L8.46,7.46C9.37,6.56 10.62,6 12,6C13.38,6 14.63,6.56 15.54,7.46L16.95,6.05C15.68,4.78 13.93,4 12,4C10.07,4 8.32,4.78 7.05,6.05M12,15A2,2 0 0,1 10,13A2,2 0 0,1 12,11A2,2 0 0,1 14,13A2,2 0 0,1 12,15M15,9H9A1,1 0 0,0 8,10V22A1,1 0 0,0 9,23H15A1,1 0 0,0 16,22V10A1,1 0 0,0 15,9Z",As="M14,19H18V5H14M6,19H10V5H6V19Z";function v(i,e=24){return l`<svg class="icon" viewBox="0 0 24 24" width=${e} height=${e} aria-hidden="true" focusable="false"><path fill="currentColor" d=${i}></path></svg>`}const K=E`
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
`,Is="outside Home Assistant (device or app)",vn={user:gn,automation:mn,script:_n,service:Cs,device:fn},Os={user:"User",automation:"Automation",script:"Script",service:"Service call",device:"Device or app"},Ts=(i,e=18)=>v(vn[i??""]??Cs,e);function bn(i){return i.source_name?i.source_name:i.source==="service"&&i.service?i.service:i.source==="device"?"Device or app":Os[i.source]??"Unknown source"}const yn=i=>!!i.source_entity_id&&/^(automation|script)\./.test(i.source_entity_id);function $n(i,e){b(i,"hass-more-info",{entityId:e})}function Ls(i,e){b(i,"kl-release-hold",e)}function Es(i,e,t=18){const s=e.source_name,n=yn(e)?l`<button class="link" @click=${()=>$n(i,e.source_entity_id)} title="Show ${e.source_entity_id}">
        ${s??e.source_entity_id}
      </button>`:s?l`<span>${s}</span>`:c;let a;switch(e.source){case"device":a=l`${n!==c?l`${n} — `:c}${s?Is:`Changed ${Is}`}`;break;case"service":a=l`Service call${e.service?l` <code>${e.service}</code>`:c}${n!==c?l` · ${n}`:c}`;break;case"user":a=l`${n!==c?n:"A user"}<span class="muted"> (user)</span>`;break;default:a=l`${Os[e.source]??e.source}${n!==c?l` · ${n}`:c}`}return l`<span class="source">${Ts(e.source,t)}<span>${a}</span></span>`}function jt(i,e,t){try{return new Intl.DateTimeFormat("en-GB",{...t,timeZone:e}).format(i)}catch{return new Intl.DateTimeFormat("en-GB",t).format(i)}}const Ns=(i,e)=>jt(i,e,{year:"numeric",month:"2-digit",day:"2-digit"});function Pt(i,e,t=!1,s=new Date){const n=i?new Date(i):null;if(!n||Number.isNaN(n.getTime()))return"";const a=jt(n,e,{hour:"2-digit",minute:"2-digit",...t?{second:"2-digit"}:{},hourCycle:"h23"});return Ns(n,e)===Ns(s,e)?a:`${jt(n,e,{day:"numeric",month:"short"})} ${a}`}function kn(i,e=Date.now()){const t=i?Date.parse(i):NaN;if(Number.isNaN(t))return"";const s=Math.max(0,(e-t)/1e3);if(s<60)return"just now";const n=Math.floor(s/60);if(n<60)return`${n} min ago`;const a=Math.floor(n/60);if(a<24)return`${a} h ago`;const r=Math.floor(a/24);return`${r} day${r===1?"":"s"} ago`}function Hs(i){if(!i)return"\u2014";if(i.on===!1||i.brightness===0)return"Off";const e=[];return i.brightness!=null&&e.push(`${Math.round(i.brightness)}%`),i.rgb_color?e.push("colour"):i.color_temp_kelvin!=null&&e.push(`${Math.round(i.color_temp_kelvin)} K`),e.length?e.join(" \xB7 "):i.on?"On":"\u2014"}function Ds(i){const e=i?ct(i):null;return e?l`<span class="swatch" style="background:${oe(e)}"></span>`:l`<span class="swatch off"></span>`}function js(i,e=!0){return l`<span class="eo">
    <span class="eo-item" title="Expected (Timeline)">
      ${Ds(i.expected)}
      <span>${e?l`<span class="muted">Expected </span>`:c}${Hs(i.expected)}</span>
    </span>
    <span class="muted eo-arrow" aria-label="then">→</span>
    <span class="eo-item" title="Observed">
      ${Ds(i.observed)}
      <span>${e?l`<span class="muted">Observed </span>`:c}${Hs(i.observed)}</span>
    </span>
  </span>`}const Ps=E`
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
`;var xn=Object.defineProperty,ut=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&xn(e,t,n),n};const Rs=class extends I{constructor(){super(...arguments),this.lights=[],this.status={}}render(){const e=Object.values(this.config?.groups??{}),t=this.lights.filter(s=>!s.group_id).length;return l`
      <div class="head row">
        <div class="stack-tight">
          <h2>Light Groups</h2>
          <span class="muted small">
            ${e.length} Light Group${e.length===1?"":"s"} · ${t} light${t===1?"":"s"} not in a group
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn primary" @click=${()=>b(this,"create-group")}>${v(qe,18)} New Light Group</button>
      </div>
      ${e.length?l`<ul class="grid" role="list">${e.map(s=>this._renderGroup(s,this.status[s.id]))}</ul>`:l`<div class="card empty">
            <h3>No Light Groups yet</h3>
            <p>A Light Group is a set of lights (typically one room) that share Scenes, Timelines and a dimmer.</p>
            <button class="btn primary" @click=${()=>b(this,"create-group")}>${v(qe,18)} Create your first Light Group</button>
          </div>`}
    `}_renderGroup(e,t){const s=t?.active_timeline_id?e.timelines[t.active_timeline_id]:void 0,n=ys(e,t?.previous_keyframe_id),a=ys(e,t?.next_keyframe_id),r=t?.manual_hold?.lights??[],o=e.lights.map(d=>this.lights.find(h=>h.entity_id===d)?.name??d);return l`
      <li class="card group">
        <button class="open" @click=${()=>b(this,"open-group",e.id)} aria-label="Edit ${e.name}">
          <div class="row top">
            <h3 class="name">${e.name}</h3>
            <span class="spacer"></span>
            ${v(Dt)}
          </div>
          <div class="row badges">
            ${t?l`
                  <span class="badge ${t.is_on?"on":""}">
                    ${t.is_on?`On${t.displayed_brightness!=null?` \xB7 ${Math.round(t.displayed_brightness)}%`:""}`:"Off"}
                  </span>
                  ${t.paused?l`<span class="badge warn">Timeline Pause</span>`:c}
                  ${t.manual_hold?.group?l`<span class="badge warn">Manual Hold</span>`:r.length?l`<span class="badge warn">Manual Hold · ${r.length} light${r.length===1?"":"s"}</span>`:c}
                  ${t.selected_timeline_id&&e.timelines[t.selected_timeline_id]?l`<span class="badge primary" title="Selected until Automatic is chosen">${e.timelines[t.selected_timeline_id].name||"Unnamed Timeline"} selected</span>`:c}
                  ${t.previewing?l`<span class="badge primary">Preview</span>`:c}
                `:l`<span class="badge">No status</span>`}
          </div>
          ${t?l`<div class="now small">
                ${n?l`<div><span class="muted">Now:</span> ${Ee(e,n.keyframe.scene_id)}
                      <span class="muted">(since ${Le(n.keyframe)})</span></div>`:c}
                ${a?l`<div><span class="muted">Next:</span> ${Ee(e,a.keyframe.scene_id)}
                      <span class="muted">at ${Le(a.keyframe)}</span></div>`:c}
                ${s?l`<div class="muted">Active Timeline: ${s.name}</div>`:c}
              </div>`:c}
          <div class="muted small members">
            ${o.length?o.join(", "):"No lights yet"}
          </div>
        </button>
        ${this._renderHoldCause(e,t)}
        <div class="row foot">
          <span class="muted small">${Object.keys(e.scenes).length} Scenes · ${Object.keys(e.timelines).length} Timelines</span>
          <span class="spacer"></span>
          <button class="icon-btn danger" @click=${()=>b(this,"delete-group",e.id)} aria-label="Delete ${e.name}" title="Delete">
            ${v(Be,20)}
          </button>
        </div>
      </li>
    `}_renderHoldCause(e,t){const s=t?.manual_hold;if(!s||!s.group&&!s.lights?.length)return c;let n,a=0;s.group?n=t?.hold_cause:(n=Object.values(t?.held_light_causes??{}).sort((d,h)=>Date.parse(h.at)-Date.parse(d.at))[0],a=s.lights.length-1);const r=n?`${bn(n)} \xB7 ${n.light_name||n.entity_id}`:"Caused by a Manual Change",o=n?Pt(n.at,this.timeZone):"";return l`<div class="row hold">
      ${n?Ts(n.source,16):c}
      <span class="cause small" title=${n?.summary??r}>${r}</span>
      ${o||a>0?l`<span class="at small">${o?` \xB7 ${o}`:""}${a>0?l`<span class="muted"> +${a} more</span>`:c}</span>`:c}
      <span class="spacer"></span>
      <button
        class="btn small-btn"
        @click=${()=>Ls(this,{groupId:e.id})}
        title="End the Manual Hold: the Timeline drives every light again"
        aria-label="Release Manual Hold of ${e.name}"
      >
        Release
      </button>
    </div>`}};Rs.styles=[K,E`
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
    `];let Fe=Rs;ut([g({attribute:!1})],Fe.prototype,"config"),ut([g({attribute:!1})],Fe.prototype,"lights"),ut([g({attribute:!1})],Fe.prototype,"status"),ut([g({attribute:!1})],Fe.prototype,"timeZone"),R("kl-groups-view",Fe);var wn=Object.defineProperty,ie=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&wn(e,t,n),n};function Sn(i){const e=[];return i.brightness&&e.push("brightness"),i.color_temp&&e.push(`white ${i.min_kelvin??"?"}\u2013${i.max_kelvin??"?"} K`),i.color&&e.push("colour"),e.length?e.join(" \xB7 "):"on/off only"}const Ks=class extends I{constructor(){super(...arguments),this.lights=[],this.issues=[],this.isNew=!1,this._filter="",this._holdDraft=null}_change(e){b(this,"group-changed",ot(this.group,e))}_toggleLight(e,t){this._change(s=>{t&&!s.lights.includes(e)&&s.lights.push(e),t||(s.lights=s.lights.filter(n=>n!==e))})}render(){const e=this.group,t=this._filter.trim().toLowerCase(),s=new Set(this.lights.map(o=>o.entity_id)),n=e.lights.filter(o=>!s.has(o)),a=this.lights.filter(o=>!t||o.name.toLowerCase().includes(t)||o.entity_id.includes(t)).sort((o,d)=>{const h=e.lights.includes(o.entity_id)?0:1,p=e.lights.includes(d.entity_id)?0:1;return h-p||o.name.localeCompare(d.name)}),r=!e.name.trim();return l`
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
                ${this.issues.map(o=>l`<div class="issue ${x(o)?"error":"warning"}">
                    ${v(x(o)?Y:X,18)}<span>${o.message}</span>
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
            ${n.map(o=>l`<li>
                <label class="light">
                  <input type="checkbox" checked @change=${()=>this._toggleLight(o,!1)} />
                  <span class="text">
                    <span>${o}</span>
                    <span class="small err">Not found in Home Assistant</span>
                  </span>
                </label>
              </li>`)}
            ${a.map(o=>{const d=e.lights.includes(o.entity_id),h=o.group_id&&o.group_id!==e.id?o.group_id:null,p=h?this.savedConfig?.groups[h]?.name??"another Light Group":null,u=!!p&&!d;return l`<li>
                <label class="light ${u?"disabled":""}">
                  <input
                    type="checkbox"
                    .checked=${d}
                    ?disabled=${u}
                    @change=${_=>this._toggleLight(o.entity_id,_.target.checked)}
                  />
                  <span class="text">
                    <span class="row nm">
                      <span class="ellipsis">${o.name}</span>
                      ${o.state==="unavailable"?l`<span class="badge">unavailable</span>`:l`<span class="badge ${o.state==="on"?"on":""}">${o.state}</span>`}
                    </span>
                    <span class="small muted ellipsis">${o.entity_id} · ${Sn(o.capabilities)}</span>
                    ${p?l`<span class="small muted">In ${p}</span>`:c}
                  </span>
                </label>
              </li>`})}
            ${!a.length&&!n.length?l`<li class="empty">No lights match.</li>`:c}
          </ul>
        </section>

        <section class="card stack">
          <h3 id="hold-h">Hold Policy</h3>
          <p class="muted small">What happens after a Manual Change — a light changed by something other than Keyframe Lights.</p>
          <div role="radiogroup" aria-labelledby="hold-h" class="stack-s">
            ${Object.keys(dt).map(o=>l`<label class="check">
                <input
                  type="radio"
                  name="hold"
                  .checked=${e.hold_policy===o}
                  @change=${()=>this._change(d=>d.hold_policy=o)}
                />
                <span class="text">
                  <span>${dt[o].label}</span>
                  <span class="small muted">${dt[o].help}</span>
                </span>
              </label>`)}
          </div>
          ${this._renderHoldRelease()}
          <p class="muted small">Manual Hold ends at the next Dimmer Reset, any adjustment of the Group Light, or the release time above.</p>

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

        ${this.isNew?c:this._renderManualChanges()}

        ${this.isNew?c:l`<section class="card stack danger-zone">
              <h3>Delete Light Group</h3>
              <p class="muted small">Removes its Scenes, Timelines and Group Light. The lights themselves are not changed.</p>
              <div><button class="btn danger" @click=${()=>b(this,"delete-group")}>${v(Be,18)} Delete Light Group</button></div>
            </section>`}
      </div>
    `}_renderHoldRelease(){const e=this.group.hold_policy==="enforce",t=this._holdDraft??String(this.group.hold_release_minutes),s=this._holdDraft!==null&&fs(this._holdDraft)===null;return l`<label class="field hold-release ${e?"dimmed":""}">
      <span class="label">Back to the Timeline after (minutes)</span>
      <input
        type="number"
        inputmode="numeric"
        min=${Ji}
        max=${Ot}
        step="1"
        .value=${t}
        ?disabled=${e}
        aria-invalid=${s?"true":"false"}
        aria-describedby="hold-release-help hold-release-error"
        @input=${n=>this._setHoldRelease(n.target.value)}
      />
      ${s?l`<span id="hold-release-error" class="small err">Enter a whole number from 0 to ${Ot}. 0 means never.</span>`:c}
      <span id="hold-release-help" class="small muted">
        ${e?"Not used under Enforce: a changed light goes straight back to the Timeline.":"0 means never. Otherwise the Manual Hold ends by itself this long after it started, and again after each change to the held light (it is still being adjusted)."}
      </span>
    </label>`}_setHoldRelease(e){const t=fs(e);this._holdDraft=t===null?e:null,b(this,"hold-release-invalid",t===null),t!==null&&this._change(s=>s.hold_release_minutes=t)}_renderManualChanges(){if(!this.status?.manual_changes)return c;const e=this.status.manual_changes;return l`<section class="card recent">
      <details>
        <summary>
          <h3>Recent Manual Changes</h3>
          <span class="badge">${e.length}</span>
        </summary>
        <p class="muted small intro">
          The last Manual Changes to this Light Group’s lights, newest first, whatever the Hold Policy did with them.
        </p>
        ${e.length?l`<ul class="changes" role="list">
              ${e.map(t=>l`<li>
                  <div class="row change-head">
                    <span class="time">${Pt(t.at,this.timeZone,!0)}</span>
                    <span class="lname">${t.light_name||t.entity_id}</span>
                    <span class="spacer"></span>
                    <span class="badge ${t.policy==="enforce"?"":"warn"}">${dt[t.policy]?.label??t.policy}</span>
                  </div>
                  <div class="small">${Es(this,t,16)}</div>
                  <div class="small">${js(t,!1)}</div>
                </li>`)}
            </ul>`:l`<p class="muted small none">No Manual Changes recorded since Home Assistant started.</p>`}
      </details>
    </section>`}};Ks.styles=[K,Ps,E`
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
      .hold-release input:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .hold-release.dimmed > .label {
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
    `];let Q=Ks;ie([g({attribute:!1})],Q.prototype,"group"),ie([g({attribute:!1})],Q.prototype,"savedConfig"),ie([g({attribute:!1})],Q.prototype,"lights"),ie([g({attribute:!1})],Q.prototype,"issues"),ie([g({attribute:!1})],Q.prototype,"status"),ie([g({attribute:!1})],Q.prototype,"timeZone"),ie([g({type:Boolean})],Q.prototype,"isNew"),ie([m()],Q.prototype,"_filter"),ie([m()],Q.prototype,"_holdDraft"),R("kl-group-settings",Q);var Mn=Object.defineProperty,Ze=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Mn(e,t,n),n};const zs=class extends I{constructor(){super(...arguments),this.groupId="",this.lights=[],this._now=Date.now()}connectedCallback(){super.connectedCallback(),this._timer=window.setInterval(()=>this._now=Date.now(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._timer)}_name(e,t){return t?.light_name||this.lights.find(s=>s.entity_id===e)?.name||e}_release(e){Ls(this,{groupId:this.groupId,entityId:e})}_when(e){const t=kn(e.at,this._now);return l`<span class="when">${Pt(e.at,this.timeZone,!0)}${t?`, ${t}`:""}</span>`}_details(e){return l`<dl class="details">
      <dt>Source</dt>
      <dd>${Es(this,e)}</dd>
      <dt>When</dt>
      <dd>${this._when(e)}</dd>
      <dt>Change</dt>
      <dd>${js(e)}</dd>
    </dl>`}render(){const e=this.status?.manual_hold;if(!e)return c;if(e.group){const n=this.status?.hold_cause??null;return l`<section class="banner" role="status" aria-label="Manual Hold">
        <div class="head">
          ${v(As,20)}
          <div class="title">
            <h3>Manual Hold</h3>
            <span class="muted small">The Timeline is not driving this Light Group.</span>
          </div>
          <span class="spacer"></span>
          <button class="btn release" @click=${()=>this._release()} title="Hand every light back to the Timeline">Release</button>
        </div>
        ${n?l`<p class="summary">${n.summary||`${this._name(n.entity_id,n)} was changed.`}</p>
              ${this._details(n)}`:l`<p class="summary muted">Caused by a Manual Change.</p>`}
        <p class="muted small foot">Also ends at the next Dimmer Reset or any adjustment of the Group Light.</p>
      </section>`}const t=e.lights??[];if(!t.length)return c;const s=this.status?.held_light_causes??{};return l`<section class="banner" role="status" aria-label="Manual Hold">
      <div class="head">
        ${v(As,20)}
        <div class="title">
          <h3>Manual Hold · ${t.length} light${t.length===1?"":"s"}</h3>
          <span class="muted small">The Timeline is not driving ${t.length===1?"this light":"these lights"}.</span>
        </div>
      </div>
      <ul class="held" role="list">
        ${t.map(n=>{const a=s[n];return l`<li>
            <div class="row light-head">
              <h4>${this._name(n,a)}</h4>
              <span class="spacer"></span>
              <button class="btn release" @click=${()=>this._release(n)} title="Hand this light back to the Timeline">Release</button>
            </div>
            ${a?l`${a.summary?l`<p class="summary">${a.summary}</p>`:c}${this._details(a)}`:l`<p class="summary muted">Caused by a Manual Change.</p>`}
          </li>`})}
      </ul>
      <p class="muted small foot">Also ends at the next Dimmer Reset or any adjustment of the Group Light.</p>
    </section>`}};zs.styles=[K,Ps,E`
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
    `];let Ne=zs;Ze([g({attribute:!1})],Ne.prototype,"status"),Ze([g({attribute:!1})],Ne.prototype,"groupId"),Ze([g({attribute:!1})],Ne.prototype,"lights"),Ze([g({attribute:!1})],Ne.prototype,"timeZone"),Ze([m()],Ne.prototype,"_now"),R("kl-hold-banner",Ne);const gt=new Map;function Rt(i,e){const t=gt.get(i);gt.set(i,e),t&&t!==e&&t.yieldPreview()}function Kt(i,e){gt.get(i)===e&&gt.delete(i)}const Us=6e4,Vs=250;class Cn{constructor(e){this.host=e,this.active=!1,this._sentKey="",this._sendSoon=Ce(()=>{this._send()},Vs),e.addController(this)}hostDisconnected(){this.stop()}start(e,t,s){this.active&&this.stop(),this._hass=e,this._group=t,this._scene=s,this.active=!0,Rt(t.id,this),this._send(),this._keepAlive=window.setInterval(()=>{this._send()},Us),this.host.requestUpdate()}sync(e,t,s){if(this.active){if(!e||!s||t.id!==this._group?.id||s.id!==this._scene?.id){this.stop();return}this._hass=e,this._group=t,this._scene=s,this._key()!==this._sentKey&&this._sendSoon()}}stop(){if(!this.active)return;const e=this._hass,t=this._group.id;this._cleanup(),Kt(t,this),e&&At(e,t).catch(()=>{})}yieldPreview(){this.stop()}_cleanup(){this.active=!1,this._sendSoon.cancel(),window.clearInterval(this._keepAlive),this._keepAlive=void 0,this._sentKey="",this.host.requestUpdate()}_key(){return JSON.stringify([this._scene,this._group?.lights])}async _send(){if(!this.active||!this._hass||!this._group||!this._scene)return;const e=this._group;this._sentKey=this._key();try{await cs(this._hass,e,this._scene)}catch(t){if(!this.active||this._group?.id!==e.id)return;this.stop(),se(this.host,`Preview on lights failed: ${U(t)}`,"error")}}}class An{constructor(e){this.host=e,this.active=!1,this._entries=new Map,this._owners=new Map,this._sentKeys=new Map,this._sendSoon=Ce(()=>this._sendChanged(),Vs),e.addController(this)}hostDisconnected(){this.stop()}get groupIds(){return[...this._entries.keys()]}start(e,t){this.active&&this.stop(),this.active=!0,this._hass=e,this.sync(e,t),this.active&&(this._sendSoon.cancel(),this._sendChanged(),this._keepAlive=window.setInterval(()=>this._sendAll(),Us),this.host.requestUpdate())}sync(e,t){if(!this.active)return;if(!e){this.stop();return}this._hass=e;const s=new Map(t.map(n=>[n.group.id,n]));for(const n of[...this._entries.keys()])s.has(n)||this._stopGroup(n,!1);for(const[n,a]of s){if(!this._entries.has(n)){const r={yieldPreview:()=>this._stopGroup(n,!0)};this._owners.set(n,r),Rt(n,r)}this._entries.set(n,a)}if(!this._entries.size){this.stop();return}[...this._entries].some(([n,a])=>this._sentKeys.get(n)!==this._key(a))&&this._sendSoon()}stop(){if(this.active){for(const e of[...this._entries.keys()])this._stopGroup(e,!1);this.active=!1,this._sendSoon.cancel(),window.clearInterval(this._keepAlive),this._keepAlive=void 0,this.host.requestUpdate()}}_stopGroup(e,t){const s=this._owners.get(e);this._entries.delete(e),this._owners.delete(e),this._sentKeys.delete(e),s&&Kt(e,s),this._hass&&At(this._hass,e).catch(()=>{}),t&&(this.active&&!this._entries.size?this.stop():this.host.requestUpdate())}_key(e){return JSON.stringify([e.scene,e.group.lights])}_sendAll(){for(const e of this._entries.keys())this._send(e)}_sendChanged(){for(const[e,t]of this._entries)this._sentKeys.get(e)!==this._key(t)&&this._send(e)}async _send(e){const t=this._entries.get(e);if(!(!this.active||!this._hass||!t)){this._sentKeys.set(e,this._key(t));try{await cs(this._hass,t.group,t.scene)}catch(s){if(!this.active||this._entries.get(e)!==t)return;this._stopGroup(e,!0),se(this.host,`Preview on lights failed for \u201C${t.group.name}\u201D: ${U(s)}`,"error")}}}}var In=Object.defineProperty,mt=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&In(e,t,n),n};let On=0;const Gs=class extends I{constructor(){super(...arguments),this.value=le(),this.base=null,this.mode="default",this._id=`lse${++On}`}_emit(e){const t={...this.value,...e};this.dispatchEvent(new CustomEvent("value-changed",{detail:t,bubbles:!1,composed:!1}))}get _kelvinRange(){const e=this.capabilities;return[e.min_kelvin??Oe,e.max_kelvin??Te]}_colorMode(){return this.value.rgb_color?"color":this.value.color_temp_kelvin!==null?"temp":this.mode==="override"?"inherit":"none"}_setColorMode(e){const[t,s]=this._kelvinRange,n=this.base?.color_temp_kelvin;e==="inherit"||e==="none"?this._emit({color_temp_kelvin:null,rgb_color:null}):e==="temp"?this._emit({rgb_color:null,color_temp_kelvin:Math.min(s,Math.max(t,this.value.color_temp_kelvin??n??2700))}):this._emit({color_temp_kelvin:null,rgb_color:this.value.rgb_color??this.base?.rgb_color??[255,160,60]})}render(){const e=this.value,t=this.capabilities,s=this.mode==="override",n=e.on??(s?this.base?.on??!0:!0),a=this._colorMode(),[r,o]=this._kelvinRange,d=e.color_temp_kelvin!==null&&!t.color_temp,h=e.rgb_color!==null&&!t.color,p=e.color_temp_kelvin??this.base?.color_temp_kelvin??Math.round((r+o)/2),u=[0,.25,.5,.75,1].map(f=>oe(vs(r+(o-r)*f))).join(", "),_=this.base?.brightness??100;return l`
      <div class="grid">
        <div class="field">
          <span class="label" id="${this._id}-p">Power</span>
          <div class="segmented" role="group" aria-labelledby="${this._id}-p">
            ${s?l`<button aria-pressed=${e.on===null} @click=${()=>this._emit({on:null})}>Scene Default</button>`:c}
            <button aria-pressed=${s?e.on===!0:e.on!==!1} @click=${()=>this._emit({on:!0})}>On</button>
            <button aria-pressed=${e.on===!1} @click=${()=>this._emit({on:!1})}>Off</button>
          </div>
        </div>

        ${n?l`
              ${t.brightness?l`<div class="field">
                    <span class="label" id="${this._id}-b">Brightness</span>
                    ${s?l`<div class="segmented" role="group" aria-labelledby="${this._id}-b">
                          <button aria-pressed=${e.brightness===null} @click=${()=>this._emit({brightness:null})}>
                            Scene Default (${Math.round(_)}%)
                          </button>
                          <button
                            aria-pressed=${e.brightness!==null}
                            @click=${()=>e.brightness===null&&this._emit({brightness:_})}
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
                            @input=${f=>this._emit({brightness:Number(f.target.value)})}
                          />
                          <output>${Math.round(e.brightness??100)}%</output>
                        </div>`:c}
                  </div>`:c}

              ${t.color_temp||t.color||h||d?l`<div class="field">
                    <span class="label" id="${this._id}-c">Colour</span>
                    <div class="segmented" role="group" aria-labelledby="${this._id}-c">
                      ${s?l`<button aria-pressed=${a==="inherit"} @click=${()=>this._setColorMode("inherit")}>
                            Scene Default
                          </button>`:l`<button aria-pressed=${a==="none"} @click=${()=>this._setColorMode("none")}>Not set</button>`}
                      ${t.color_temp?l`<button aria-pressed=${a==="temp"} @click=${()=>this._setColorMode("temp")}>White</button>`:c}
                      ${t.color?l`<button aria-pressed=${a==="color"} @click=${()=>this._setColorMode("color")}>Colour</button>`:c}
                    </div>
                    ${a==="temp"&&t.color_temp?l`<div class="row slider-row">
                          <input
                            class="kelvin"
                            type="range"
                            min=${r}
                            max=${o}
                            step="50"
                            aria-label="Colour temperature in kelvin"
                            style="--track: linear-gradient(90deg, ${u})"
                            .value=${String(p)}
                            @input=${f=>this._emit({color_temp_kelvin:Number(f.target.value)})}
                          />
                          <output>${p} K</output>
                        </div>
                        <span class="small muted">${r}–${o} K</span>`:c}
                    ${a==="color"&&t.color?l`<div class="row">
                          <input
                            type="color"
                            aria-label="Colour"
                            .value=${Tt(e.rgb_color??[255,255,255])}
                            @input=${f=>this._emit({rgb_color:Xi(f.target.value)})}
                          />
                          <code>${Tt(e.rgb_color??[255,255,255])}</code>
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
    `}};Gs.styles=[K,E`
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
    `];let We=Gs;mt([g({attribute:!1})],We.prototype,"value"),mt([g({attribute:!1})],We.prototype,"capabilities"),mt([g({attribute:!1})],We.prototype,"base"),mt([g()],We.prototype,"mode"),R("kl-light-setting-editor",We);var Tn=Object.defineProperty,He=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Tn(e,t,n),n};const qs=class extends I{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedSceneId=null,this._capturing=!1,this._preview=new Cn(this)}updated(){this._preview.sync(this.hass,this.group,this._scene)}_togglePreview(e){this._preview.active?this._preview.stop():this.hass&&this._preview.start(this.hass,this.group,e)}get _scene(){const e=this.group.scenes;return this.selectedSceneId&&e[this.selectedSceneId]||Object.values(e)[0]}_select(e){b(this,"selection-changed",{sceneId:e})}_change(e){b(this,"group-changed",ot(this.group,e))}_changeScene(e,t){this._change(s=>t(s.scenes[e]))}_usage(e){return Object.values(this.group.timelines).reduce((t,s)=>t+s.keyframes.filter(n=>n.scene_id===e).length,0)}_add(){const e=new Set(Object.values(this.group.scenes).map(n=>n.name));let t="New Scene";for(let n=2;e.has(t);n++)t=`New Scene ${n}`;const s=en(t);this._change(n=>n.scenes[s.id]=s),this._select(s.id)}_duplicate(e){const t={...structuredClone(e),id:B(),name:`${e.name} (copy)`};this._change(s=>s.scenes[t.id]=t),this._select(t.id)}async _delete(e){const t=this._usage(e.id);await $s(this,{heading:`Delete Scene \u201C${e.name}\u201D?`,message:t?`It is used by ${t} keyframe${t===1?"":"s"}; ${t===1?"it":"they"} will need another Scene before you can save.`:"It is not used by any keyframe.",confirmLabel:"Delete",danger:!0})&&(this._change(s=>delete s.scenes[e.id]),this._select(null))}async _capture(e){if(!(!this.hass||!this.group.lights.length)){this._capturing=!0;try{const t=await qi(this.hass,this.group.lights),s=Object.entries(t.lights??{});this._changeScene(e.id,n=>{for(const[a,r]of s)n.lights[a]=r}),se(this,`Captured ${s.length} light${s.length===1?"":"s"} into \u201C${e.name}\u201D`)}catch(t){se(this,`Capture failed: ${U(t)}`,"error")}finally{this._capturing=!1}}}render(){const e=Object.values(this.group.scenes),t=this._scene;return l`
      <div class="layout">
        <section class="card list">
          <div class="row list-head">
            <h3>Scenes</h3>
            <span class="spacer"></span>
            <button class="btn" @click=${this._add}>${v(qe,18)} New Scene</button>
          </div>
          ${e.length?l`<ul role="listbox" aria-label="Scenes">
                ${e.map(s=>{const n=this.issues.filter(r=>r.scene_id===s.id),a=this._usage(s.id);return l`<li>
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
                      ${n.length?l`<span class="icon-wrap ${n.some(x)?"error":"warning"}">
                            ${v(n.some(x)?Y:X,18)}
                          </span>`:c}
                    </button>
                  </li>`})}
              </ul>`:l`<div class="empty">No Scenes yet.</div>`}
        </section>
        ${t?this._renderScene(t):l`<section class="card empty">Create a Scene to give your lights values.</section>`}
      </div>
    `}_swatches(e){const t=this.group.lights.slice(0,6);if(!t.length){const s=ct(e.default??le());return l`<span class="swatch ${s?"":"off"}" style=${s?`background:${oe(s)}`:""}></span>`}return t.map(s=>{const n=Et(s,this.lights),a=ct(bs(e.default,e.lights[s]),n);return l`<span class="swatch ${a?"":"off"}" style=${a?`background:${oe(a)}`:""}></span>`})}_renderScene(e){const t=this.group.lights.map(a=>Et(a,this.lights)),s=Yi(t),n=this.issues.filter(a=>a.scene_id===e.id);return l`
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
              ${v(cn,18)} ${this._capturing?"Capturing\u2026":"Capture"}
            </button>
            <button class="btn" @click=${()=>this._duplicate(e)}>${v(Ms,18)} Duplicate</button>
            <button
              class="btn ${this._preview.active?"primary":""}"
              role="switch"
              aria-checked=${this._preview.active}
              ?disabled=${!this.hass||!this.group.lights.length}
              title="Show this Scene on the group’s real lights while you edit it"
              @click=${()=>this._togglePreview(e)}
            >
              ${v(Ss,18)} Preview on lights
            </button>
            <span class="spacer"></span>
            <button class="btn danger" @click=${()=>this._delete(e)}>${v(Be,18)} Delete</button>
          </div>
          ${this._preview.active?l`<div class="previewing" role="status">
                <span class="dot" aria-hidden="true"></span>
                <span><strong>Previewing on lights</strong> — the group’s lights show this Scene as you edit it. The Timeline takes over again when you stop.</span>
              </div>`:c}
          ${n.map(a=>l`<div class="issue ${x(a)?"error":"warning"}">
              ${v(x(a)?Y:X,18)}<span>${a.message}</span>
            </div>`)}
        </section>

        <section class="card stack">
          <div>
            <h3>Scene Default</h3>
            <p class="muted small">Applies to all lights in the Scene; a light’s own Light Setting overrides it.</p>
          </div>
          <kl-light-setting-editor
            mode="default"
            .value=${e.default??{...le(),on:!0}}
            .capabilities=${s}
            @value-changed=${a=>this._changeScene(e.id,r=>r.default=a.detail)}
          ></kl-light-setting-editor>
        </section>

        <section class="card stack">
          <h3>Light Settings</h3>
          ${this.group.lights.length?l`<ul class="lights" role="list">
                ${this.group.lights.map(a=>this._renderLight(e,a))}
              </ul>`:l`<p class="muted">Add lights to this Light Group in Settings.</p>`}
        </section>
      </div>
    `}_renderLight(e,t){const s=this.lights.find(h=>h.entity_id===t),n=Et(t,this.lights),a=e.lights[t],r=Qi(bs(e.default,a),n),o=ct(r,n),d=this.issues.filter(h=>h.scene_id===e.id&&h.entity_id===t);return l`<li class="light">
      <div class="row light-head">
        <span class="swatch ${o?"":"off"}" style=${o?`background:${oe(o)}`:""} aria-hidden="true"></span>
        <span class="light-text">
          <span class="light-name">${s?.name??t}</span>
          <span class="small muted">${a?"Own Light Setting":"Scene Default"} · ${ht(r)}</span>
        </span>
        <span class="spacer"></span>
        ${a?l`<button
              class="btn"
              @click=${()=>this._changeScene(e.id,h=>delete h.lights[t])}
              aria-label="Use Scene Default for ${s?.name??t}"
            >
              Use Scene Default
            </button>`:l`<button
              class="btn"
              @click=${()=>this._changeScene(e.id,h=>h.lights[t]=le())}
              aria-label="Customise ${s?.name??t}"
            >
              Customise
            </button>`}
      </div>
      ${d.map(h=>l`<div class="issue ${x(h)?"error":"warning"}">
          ${v(x(h)?Y:X,18)}<span>${h.message}</span>
        </div>`)}
      ${a?l`<kl-light-setting-editor
            class="override"
            mode="override"
            .value=${a}
            .base=${e.default}
            .capabilities=${n}
            @value-changed=${h=>this._changeScene(e.id,p=>p.lights[t]=h.detail)}
          ></kl-light-setting-editor>`:c}
    </li>`}};qs.styles=[K,E`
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
    `];let ve=qs;He([g({attribute:!1})],ve.prototype,"hass"),He([g({attribute:!1})],ve.prototype,"group"),He([g({attribute:!1})],ve.prototype,"lights"),He([g({attribute:!1})],ve.prototype,"issues"),He([g({attribute:!1})],ve.prototype,"selectedSceneId"),He([m()],ve.prototype,"_capturing"),R("kl-scene-library",ve);function Ln(i,e){b(i,"kl-select-timeline",e)}function _t(i){return i.name||"Unnamed Timeline"}function En(i,e){return[{id:null,label:"Automatic",saved:!0},...Object.values(i.timelines).map(t=>({id:t.id,label:_t(t),saved:!!e?.[t.id]}))]}function ft(i){return i?.selected_timeline_id??null}function Nn(i,e,t){const s=ft(e);if(s===null)return null;const n=i.timelines[s],a=n?`\u201C${_t(n)}\u201D`:"A Timeline",r=fe[t],o=Object.values(i.timelines).find(d=>d.weekdays.includes(t));return o?o.id===s?`${a} selected (also ${r}'s weekday Timeline): it stays on every day until you choose Automatic.`:`${a} selected (overrides ${r}'s weekday Timeline \u201C${_t(o)}\u201D): it stays until you choose Automatic.`:`${a} selected: it drives the Light Group every day until you choose Automatic.`}function Hn(i,e){return ft(i)===e?"It is currently selected: the Light Group returns to Automatic once you save.":null}var Dn=Object.defineProperty,De=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Dn(e,t,n),n};const Bs=class extends I{constructor(){super(...arguments),this.resolved=null,this.issues=[],this.dateLabel="",this.index=0}_change(e,t=!1){b(this,"keyframe-changed",{keyframe:ot(this.keyframe,e),reorder:t})}_changeSun(e,t=!0){this._change(s=>{s.sun=s.sun??Ht(),e(s.sun)},t)}_setKind(e){e!==this.keyframe.kind&&this._change(t=>{t.kind=e,e==="clock"?(t.clock_time=this.resolved?.at??"12:00",t.sun=null):(t.clock_time=null,t.sun=Ht())},!0)}_num(e,t){const s=Number(e.target.value);return Number.isFinite(s)?s:t}render(){const e=this.keyframe,t=e.sun,s=Object.values(this.group.scenes),n=!!this.group.scenes[e.scene_id],a=this.resolved;return l`
      <div class="head row">
        <div class="title">
          <h3>${e.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${this.index+1}</h3>
          <span class="muted small">
            ${a?l`At <strong>${a.at}</strong>${this.dateLabel?` on ${this.dateLabel}`:""}`:"Not placed yet"}
            ${a&&a.span.earliest!==a.span.latest?l` · Yearly Span ${a.span.earliest}–${a.span.latest}`:c}
            ${a?.pinned?l` · <span class="pinned">Pinned</span>`:c}
          </span>
        </div>
        <span class="spacer"></span>
        <button class="btn danger" @click=${()=>b(this,"delete-keyframe",e.id)}>${v(Be,18)} Delete</button>
      </div>

      ${this.issues.length?l`<div class="issues">
            ${this.issues.map(r=>l`<div class="issue ${x(r)?"error":"warning"}">
                ${v(x(r)?Y:X,18)}<span>${r.message}</span>
              </div>`)}
          </div>`:c}
      ${a?.pinned?l`<div class="issue warning">
            ${v(X,18)}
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
              aria-invalid=${!n}
              @change=${r=>this._change(o=>o.scene_id=r.target.value)}
            >
              ${n?c:l`<option value="" selected disabled>Unknown Scene</option>`}
              ${s.map(r=>l`<option value=${r.id} ?selected=${r.id===e.scene_id}>${r.name}</option>`)}
            </select>
            <button
              class="icon-btn"
              title="Edit Scene"
              aria-label="Edit Scene"
              ?disabled=${!n}
              @click=${()=>b(this,"edit-scene",e.scene_id)}
            >
              ${v(hn,20)}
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
              ${Object.keys(Ge).map(r=>l`<option value=${r} ?selected=${!e.transition.easing.bezier&&e.transition.easing.preset===r}>
                  ${Ge[r]}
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
          @change=${s=>this._changeSun(n=>{n.event=s.target.value,n.event==="elevation"?(n.elevation=n.elevation??0,n.direction=n.direction??"setting"):(n.elevation=null,n.direction=null)})}
        >
          ${Object.keys(Ie).map(s=>l`<option value=${s} ?selected=${e.event===s}>${Ie[s]}</option>`)}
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
                @change=${s=>this._changeSun(n=>n.elevation=Math.max(-18,Math.min(90,this._num(s,0))))}
              />
            </label>
            <div class="field">
              <span class="label" id="dir-l">Direction</span>
              <div class="segmented" role="group" aria-labelledby="dir-l">
                ${["rising","setting"].map(s=>l`<button aria-pressed=${e.direction===s} @click=${()=>this._changeSun(n=>n.direction=s)}>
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
          @change=${s=>this._changeSun(n=>n.offset_minutes=Math.max(-720,Math.min(720,this._num(s,0))))}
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
            @input=${s=>this._changeSun(n=>n.compression=this._num(s,100))}
          />
          <output>${Math.round(e.compression)}%</output>
        </div>
        <span class="small muted">100% follows the sun exactly; 0% is a fixed clock time all year.</span>
      </div>
      <label class="check">
        <input
          type="checkbox"
          .checked=${t}
          @change=${s=>this._changeSun(n=>{n.clamp=s.target.checked?{earliest:this.resolved?.span.earliest??null,latest:this.resolved?.span.latest??null}:null})}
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
                @change=${s=>this._changeSun(n=>{n.clamp={earliest:s.target.value.slice(0,5)||null,latest:n.clamp?.latest??null}})}
              />
            </label>
            <label class="field grow">
              <span class="label">Latest</span>
              <input
                type="time"
                step="60"
                .value=${e.clamp?.latest??""}
                @change=${s=>this._changeSun(n=>{n.clamp={earliest:n.clamp?.earliest??null,latest:s.target.value.slice(0,5)||null}})}
              />
            </label>
          </div>`:c}
    `}};Bs.styles=[K,E`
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
    `];let be=Bs;De([g({attribute:!1})],be.prototype,"keyframe"),De([g({attribute:!1})],be.prototype,"group"),De([g({attribute:!1})],be.prototype,"resolved"),De([g({attribute:!1})],be.prototype,"issues"),De([g()],be.prototype,"dateLabel"),De([g({type:Number})],be.prototype,"index"),R("kl-keyframe-inspector",be);var jn=Object.defineProperty,ye=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&jn(e,t,n),n};const Fs=240,Pn=60,Zs=class extends I{constructor(){super(...arguments),this.timelineId=null,this.date="",this._playing=!1,this._minute=null,this._nextDay=!1,this._run=0,this._groupId=null,this._unsub=null}disconnectedCallback(){super.disconnectedCallback(),this.stop()}willUpdate(e){this._playing&&(e.has("timelineId")||this.group?.id!==this._groupId)&&this.stop()}get playing(){return this._playing}play(){if(!this.hass||!this.group||!this.timelineId||!this.date)return;this._playing&&this.stop();const e=this.hass,t=this.group.id,s=++this._run;Rt(t,this),this._groupId=t,this._playing=!0,this._setMinute(Fs,!1),this._unsub=Fi(e,structuredClone(this.group),this.timelineId,this.date,n=>{s===this._run&&(n.done?this.stop():this._setMinute(n.minute,n.day_offset===1))},Fs,Pn),this._unsub.catch(n=>{s===this._run&&(this._unsub=null,this.stop(),se(this,`Play day failed: ${U(n)}`,"error"))})}stop(){if(!this._playing)return;this._run++;const e=this.hass,t=this._groupId,s=this._unsub;this._unsub=null,this._playing=!1,this._groupId=null,this._setMinute(null,!1),s?.then(n=>n()).catch(()=>{}),Kt(t,this),e&&At(e,t).catch(()=>{})}yieldPreview(){this.stop()}_setMinute(e,t){const s=e===null?null:(Math.round(e)%k+k)%k;this._nextDay=t,s!==this._minute&&(this._minute=s,b(this,"play-minute",s))}render(){const e=!this.hass||!this.timelineId||!this.group?.lights.length;return l`
      ${this._playing?l`<span class="badge primary live" role="status">
            <span class="dot" aria-hidden="true"></span>
            Previewing on lights${this._minute!==null?l` · <strong>${J(this._minute)}</strong>`:c}${this._nextDay?l` <span class="muted">(next day)</span>`:c}
          </span>`:c}
      <button
        class="btn ${this._playing?"primary":""}"
        ?disabled=${!this._playing&&e}
        title=${this._playing?"Stop the preview; the Timeline takes over the lights again":"Play this Timeline for the chosen date on the real lights, 04:00 to 04:00 in 60 s"}
        @click=${()=>this._playing?this.stop():this.play()}
      >
        ${this._playing?l`${v(ws,18)} Stop`:l`${v(rn,18)} Play day`}
      </button>
    `}};Zs.styles=[K,E`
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
    `];let de=Zs;ye([g({attribute:!1})],de.prototype,"hass"),ye([g({attribute:!1})],de.prototype,"group"),ye([g({attribute:!1})],de.prototype,"timelineId"),ye([g({attribute:!1})],de.prototype,"date"),ye([m()],de.prototype,"_playing"),ye([m()],de.prototype,"_minute"),ye([m()],de.prototype,"_nextDay"),R("kl-play-day",de);var Rn=Object.defineProperty,F=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Rn(e,t,n),n};const ee=i=>`${i/k*100}%`,zt=i=>Math.max(0,Math.min(k-1,i)),Ws=class extends I{constructor(){super(...arguments),this.evaluation=null,this.lights=[],this.issues=[],this.selectedKeyframeId=null,this.nowMinute=null,this.cursorMinute=null,this.playMinute=null,this.zoom=1,this._width=0,this._dragging=null,this._resize=new ResizeObserver(e=>{this._width=e[0]?.contentRect.width??0}),this._lastZoom=1}connectedCallback(){super.connectedCallback(),this.updateComplete.then(()=>{const e=this.renderRoot.querySelector(".scroller");e&&this._resize.observe(e)})}disconnectedCallback(){super.disconnectedCallback(),this._resize.disconnect()}updated(){if(this.playMinute!==null&&this.zoom>1){const e=this.renderRoot.querySelector(".scroller");if(e){const t=this.playMinute/k*e.scrollWidth;(t<e.scrollLeft||t>e.scrollLeft+e.clientWidth)&&(e.scrollLeft=t-e.clientWidth*.1)}}if(this.zoom!==this._lastZoom){const e=this.renderRoot.querySelector(".scroller");if(e){const t=this.cursorMinute??this.nowMinute??720,s=e.scrollWidth;e.scrollLeft=t/k*s-e.clientWidth/2}this._lastZoom=this.zoom}}minuteOf(e){if(e.kind==="clock")return N(e.clock_time);const t=this.evaluation?.keyframes.find(s=>s.keyframe_id===e.id);return t?N(t.at):null}_minuteAt(e){const t=this.renderRoot.querySelector(".track").getBoundingClientRect();return zt((e-t.left)/t.width*k)}_snap(e,t){const s=t?1:5;return zt(Math.round(e/s)*s)}_onMarkerDown(e,t){e.button===0&&(e.stopPropagation(),b(this,"select-keyframe",t.id),t.kind==="clock"&&(e.currentTarget.setPointerCapture(e.pointerId),this._drag={id:t.id,startX:e.clientX,moved:!1,pointerId:e.pointerId}))}_onMarkerMove(e){const t=this._drag;if(!t||t.pointerId!==e.pointerId||!t.moved&&Math.abs(e.clientX-t.startX)<4)return;t.moved=!0,this._dragging=t.id;const s=this._snap(this._minuteAt(e.clientX),e.shiftKey||e.altKey);b(this,"move-keyframe",{keyframeId:t.id,minute:s,final:!1})}_onMarkerUp(e){const t=this._drag;if(!(!t||t.pointerId!==e.pointerId)&&(this._drag=void 0,this._dragging=null,t.moved)){const s=this._snap(this._minuteAt(e.clientX),e.shiftKey||e.altKey);b(this,"move-keyframe",{keyframeId:t.id,minute:s,final:!0})}}_onMarkerKey(e,t){if(e.key==="Enter"||e.key===" "){e.preventDefault(),b(this,"select-keyframe",t.id);return}if(t.kind!=="clock")return;const s=N(t.clock_time)??0,n={ArrowLeft:e.shiftKey?-1:-5,ArrowDown:e.shiftKey?-1:-5,ArrowRight:e.shiftKey?1:5,ArrowUp:e.shiftKey?1:5,PageDown:-60,PageUp:60};let a=null;e.key in n?a=zt(s+n[e.key]):e.key==="Home"?a=0:e.key==="End"&&(a=k-1),a!==null&&(e.preventDefault(),b(this,"select-keyframe",t.id),b(this,"move-keyframe",{keyframeId:t.id,minute:a,final:!0}))}_onMarkerDblClick(e,t){e.stopPropagation(),b(this,"open-keyframe-scene",t.id)}_onTrackClick(e){e.target.closest(".marker")||b(this,"cursor",Math.round(this._minuteAt(e.clientX)))}_onLaneDblClick(e){e.target.closest(".marker")||b(this,"add-keyframe-at",this._snap(this._minuteAt(e.clientX),!1))}render(){const e=this._width*this.zoom/24||40,t=[1,2,3,4,6].find(o=>o*e>=40)??6,s=Array.from({length:25},(o,d)=>d),n=new Set(this.issues.flatMap(o=>x(o)?o.keyframe_ids:[])),a=new Set(this.issues.flatMap(o=>x(o)?[]:o.keyframe_ids)),r=this.group.lights;return l`
      <div class="scroller" tabindex="-1">
        <div class="track" style="width:${this.zoom*100}%" @click=${this._onTrackClick}>
          <div class="ruler" aria-hidden="true">
            ${s.map(o=>l`<span class="tick ${o%t===0?"major":""}" style="left:${ee(o*60)}">
                ${o%t===0&&o<24?l`<span class="tick-label">${String(o).padStart(2,"0")}</span>`:c}
              </span>`)}
          </div>

          <div class="lane" @dblclick=${this._onLaneDblClick}>
            ${this._renderSpans(n)}
            ${s.map(o=>l`<span class="grid ${o%t===0?"major":""}" style="left:${ee(o*60)}"></span>`)}
            ${this.timeline.keyframes.map((o,d)=>this._renderMarker(o,d,n,a))}
          </div>

          <div class="strips">
            ${r.length?r.map(o=>this._renderStrip(o)):l`<div class="strip-empty muted small">Add lights to see their colour through the day.</div>`}
          </div>

          ${(this.playMinute??this.nowMinute)!==null?l`<div class="playhead ${this.playMinute!==null?"playing":""}" style="left:${ee(this.playMinute??this.nowMinute)}" aria-hidden="true">
                <span class="playhead-knob">${J(this.playMinute??this.nowMinute)}</span>
              </div>`:c}
          ${this.cursorMinute!==null?l`<div class="cursor" style="left:${ee(this.cursorMinute)}" aria-hidden="true"></div>`:c}
        </div>
      </div>
    `}_renderSpans(e){return this.evaluation?this.evaluation.keyframes.map(t=>{const s=N(t.span.earliest),n=N(t.span.latest);if(s===null||n===null||s===n)return c;const a=`span ${e.has(t.keyframe_id)?"error":""} ${t.keyframe_id===this.selectedKeyframeId?"selected":""}`,r=`Yearly Span ${t.span.earliest}\u2013${t.span.latest}`;return n>s?l`<span class=${a} title=${r} style="left:${ee(s)};width:${ee(n-s)}"></span>`:l`<span class=${a} title=${r} style="left:${ee(s)};width:${ee(k-s)}"></span>
        <span class=${a} title=${r} style="left:0;width:${ee(n)}"></span>`}):c}_renderMarker(e,t,s,n){const a=this.minuteOf(e);if(a===null)return c;const r=this.evaluation?.keyframes.find(f=>f.keyframe_id===e.id),o=e.id===this.selectedKeyframeId,d=Ee(this.group,e.scene_id),h=Le(e),p=J(a),u=`${e.kind==="clock"?"Clock Keyframe":"Solar Keyframe"} ${t+1}: ${d} at ${p}${e.kind==="solar"?` (${h})`:""}${r?.pinned?", pinned":""}`,_=["marker",e.kind,o?"selected":"",s.has(e.id)?"error":n.has(e.id)?"warning":"",r?.pinned?"pinned":"",this._dragging===e.id?"dragging":""].join(" ");return l`<div
      class=${_}
      style="left:${ee(a)}"
      tabindex="0"
      role=${e.kind==="clock"?"slider":"button"}
      aria-label=${u}
      aria-pressed=${e.kind==="clock"?c:o}
      aria-valuemin=${e.kind==="clock"?0:c}
      aria-valuemax=${e.kind==="clock"?k-1:c}
      aria-valuenow=${e.kind==="clock"?a:c}
      aria-valuetext=${e.kind==="clock"?`${p}, ${d}`:c}
      title=${`${d} \u2014 ${e.kind==="clock"?p:`${h} \u2192 ${p}`}${r?.pinned?" (pinned)":""} \xB7 double-click to edit the Scene`}
      @pointerdown=${f=>this._onMarkerDown(f,e)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${f=>this._onMarkerKey(f,e)}
      @dblclick=${f=>this._onMarkerDblClick(f,e)}
      @focus=${()=>!o&&b(this,"select-keyframe",e.id)}
    >
      <span class="stem"></span>
      <span class="head">
        ${e.kind==="solar"?l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`:l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mlabel">${d}<br /><span class="mtime">${p}</span></span>
    </div>`}_renderStrip(e){const t=this.lights.find(a=>a.entity_id===e)?.name??e,s=this.evaluation?.samples??[];let n="transparent";if(s.length){const a=s.length>1?s[1].minute-s[0].minute:k;n=`linear-gradient(90deg, ${s.map(r=>{const o=r.lights[e];return`${o?oe(o.display_rgb):"transparent"} ${((r.minute+a/2)/k*100).toFixed(3)}%`}).join(", ")})`}return l`<div class="strip" style="background:${n}" title=${t}>
      <span class="strip-label">${t}</span>
    </div>`}};Ws.styles=[K,E`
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
    `];let V=Ws;F([g({attribute:!1})],V.prototype,"group"),F([g({attribute:!1})],V.prototype,"timeline"),F([g({attribute:!1})],V.prototype,"evaluation"),F([g({attribute:!1})],V.prototype,"lights"),F([g({attribute:!1})],V.prototype,"issues"),F([g({attribute:!1})],V.prototype,"selectedKeyframeId"),F([g({attribute:!1})],V.prototype,"nowMinute"),F([g({attribute:!1})],V.prototype,"cursorMinute"),F([g({attribute:!1})],V.prototype,"playMinute"),F([g({type:Number})],V.prototype,"zoom"),F([m()],V.prototype,"_width"),F([m()],V.prototype,"_dragging"),R("kl-timeline-track",V);var Kn=Object.defineProperty,C=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Kn(e,t,n),n};const ce=[1,2,3,4,6,8],Js="keyframe-lights:timelines-expanded",zn=new Set(["weekday_gap","weekday_overlap"]);function Un(){try{return localStorage.getItem(Js)==="1"}catch{return!1}}const Xs=class extends I{constructor(){super(...arguments),this.lights=[],this.issues=[],this.selectedTimelineId=null,this.selectedKeyframeId=null,this.narrow=!1,this._date="",this._today="",this._nowMinute=0,this._cursor=null,this._zoom=1,this._evaluation=null,this._evalError=null,this._evaluating=!1,this._timelinesExpanded=Un(),this._playMinute=null,this._evalKey="",this._sortKeys=new Map,this._pendingSort=null,this._evalSeq=0,this._evaluateSoon=Ce(()=>{this._evaluate()},250),this._weekdayIssueKey=""}connectedCallback(){super.connectedCallback(),this._tick(),this._date||(this._date=this._today),this.narrow&&(this._zoom=3),this._clock=window.setInterval(()=>this._tick(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._evaluateSoon.cancel()}_tick(){const e=It(this.location?.time_zone??this.hass?.config?.time_zone);this._today=e.date,this._nowMinute=e.minute}get _timeline(){const e=this.group.timelines;if(this.selectedTimelineId&&e[this.selectedTimelineId])return e[this.selectedTimelineId];const t=lt(this._date||this._today);return Object.values(e).find(s=>s.weekdays.includes(t))??Object.values(e)[0]}get _keyframe(){return this._timeline?.keyframes.find(e=>e.id===this.selectedKeyframeId)}_select(e){b(this,"selection-changed",e)}_openKeyframeScene(e){const t=this._timeline?.keyframes.find(s=>s.id===e);!t||!this.group.scenes[t.scene_id]||this._select({tab:"scenes",sceneId:t.scene_id})}willUpdate(e){e.has("location")&&this.location&&this._tick(),this._expandForWeekdayIssues()}updated(){const e=this._timeline;if(!e||!this.hass||!this._date)return;const t=`${e.id}|${this._date}|${JSON.stringify(this.group)}`;t!==this._evalKey&&(this._evalKey=t,this._evaluateSoon())}async _evaluate(){const e=this._timeline;if(!e||!this.hass)return;const t=++this._evalSeq;this._evaluating=!0;try{const s=await ds(this.hass,this.group,e.id,this._date,5);if(t!==this._evalSeq)return;this._evaluation=s,this._evalError=null;for(const n of s.keyframes){const a=N(n.span.earliest),r=N(n.span.latest);a!==null&&r!==null&&this._sortKeys.set(n.keyframe_id,(a+r)/2)}this._applyPendingSort()}catch(s){if(t!==this._evalSeq)return;this._evaluation=null,this._evalError={code:rt(s),message:U(s)}}finally{t===this._evalSeq&&(this._evaluating=!1)}}_toggleTimelines(){this._timelinesExpanded=!this._timelinesExpanded;try{localStorage.setItem(Js,this._timelinesExpanded?"1":"0")}catch{}}_expandForWeekdayIssues(){const e=this._timeline?.id,t=this.issues.filter(n=>zn.has(n.code)&&(!n.timeline_id||n.timeline_id===e)).map(n=>`${n.code}|${n.timeline_id??""}|${n.message}`).join(`
`),s=t?`${e}
${t}`:"";s&&s!==this._weekdayIssueKey&&(this._timelinesExpanded=!0),this._weekdayIssueKey=s}_change(e){b(this,"group-changed",ot(this.group,e))}_changeTimeline(e){const t=this._timeline?.id;t&&this._change(s=>e(s.timelines[t],s))}_sortKey(e){return e.kind==="clock"?N(e.clock_time):this._sortKeys.get(e.id)??null}_sorted(e){const t=e.map((n,a)=>({k:n,i:a,m:this._sortKey(n)}));let s=-1;for(const n of t)n.m===null?n.m=s:s=n.m;return t.sort((n,a)=>n.m-a.m||n.i-a.i).map(n=>n.k)}get _outOfOrder(){const e=this._timeline?.keyframes??[];return this._sorted(e).some((t,s)=>t!==e[s])}_applyPendingSort(){const e=this._pendingSort,t=this._timeline;!e||!t||!this._sortKeys.has(e)||(this._pendingSort=null,this._sorted(t.keyframes).some((s,n)=>s!==t.keyframes[n])&&this._changeTimeline(s=>s.keyframes=this._sorted(s.keyframes)))}_onMove(e){const{keyframeId:t,minute:s,final:n}=e.detail;this._changeTimeline(a=>{const r=a.keyframes.find(o=>o.id===t);!r||r.kind!=="clock"||(r.clock_time=J(s),n&&(a.keyframes=this._sorted(a.keyframes)))})}_onKeyframeChanged(e){const{keyframe:t,reorder:s}=e.detail;this._changeTimeline(n=>{n.keyframes=n.keyframes.map(a=>a.id===t.id?t:a),s&&t.kind==="clock"&&(n.keyframes=this._sorted(n.keyframes))}),s&&t.kind==="solar"&&(this._sortKeys.delete(t.id),this._pendingSort=t.id)}_defaultSceneId(){return this._keyframe?.scene_id??Object.keys(this.group.scenes)[0]??""}_addClock(e){const t=e??this._cursor??(this._date===this._today?Math.round(this._nowMinute/5)*5:720),s=pt(this._defaultSceneId(),J(t));this._changeTimeline(n=>n.keyframes=this._sorted([...n.keyframes,s])),this._select({keyframeId:s.id})}_addSolar(){const e=tn(this._defaultSceneId());this._pendingSort=e.id,this._changeTimeline(t=>t.keyframes.push(e)),this._select({keyframeId:e.id})}async _deleteKeyframe(e){this._timeline?.keyframes.find(t=>t.id===e)&&(this._changeTimeline(t=>t.keyframes=t.keyframes.filter(s=>s.id!==e)),this._select({keyframeId:null}))}_toggleWeekday(e){const t=this._timeline;t&&this._change(s=>{const n=s.timelines[t.id];if(n.weekdays.includes(e))n.weekdays=n.weekdays.filter(a=>a!==e);else{for(const a of Object.values(s.timelines))a.weekdays=a.weekdays.filter(r=>r!==e);n.weekdays=[...n.weekdays,e].sort((a,r)=>a-r)}})}_addTimeline(){const e=new Set(Object.values(this.group.timelines).flatMap(a=>a.weekdays)),t=[0,1,2,3,4,5,6].filter(a=>!e.has(a)),s=xs(`Timeline ${Object.keys(this.group.timelines).length+1}`,t),n=Object.keys(this.group.scenes)[0];n&&(s.keyframes=[pt(n,"07:00")]),this._change(a=>a.timelines[s.id]=s),this._select({timelineId:s.id,keyframeId:null}),this._timelinesExpanded=!0}_duplicateTimeline(e){const t={...structuredClone(e),id:B(),name:`${e.name} (copy)`,weekdays:[]};t.keyframes=t.keyframes.map(s=>({...s,id:B()})),this._change(s=>s.timelines[t.id]=t),this._select({timelineId:t.id,keyframeId:null}),this._timelinesExpanded=!0}async _deleteTimeline(e){await $s(this,{heading:`Delete Timeline \u201C${e.name}\u201D?`,message:[e.weekdays.length?`${e.weekdays.map(t=>fe[t]).join(", ")} will need another Timeline before you can save.`:"It is not assigned to any day.",Hn(this.status,e.id)].filter(Boolean).join(" "),confirmLabel:"Delete",danger:!0})&&(this._change(t=>delete t.timelines[e.id]),this._select({timelineId:null,keyframeId:null}))}render(){const e=Object.values(this.group.timelines),t=this._timeline,s=new Map;for(const o of e)for(const d of o.weekdays)s.set(d,o);const n=[0,1,2,3,4,5,6].filter(o=>!s.has(o)),a=(t?this.issues.filter(o=>o.timeline_id===t.id||!o.timeline_id&&!o.keyframe_ids?.length):this.issues).filter(o=>!o.keyframe_ids?.length),r=this._timelinesExpanded;return l`
      <section class="card stack">
        <div class="row">
          <h3>Timelines</h3>
          <span class="spacer"></span>
          <button class="btn" @click=${this._addTimeline}>${v(qe,18)} New Timeline</button>
          ${t?l`<button
                class="icon-btn tl-toggle"
                aria-expanded=${r}
                aria-controls="tl-details"
                aria-label="Timeline name and days"
                title=${r?"Hide Timeline name and days":"Show Timeline name and days"}
                @click=${this._toggleTimelines}
              >
                ${v(Dt,24)}
              </button>`:c}
        </div>
        <div class="tl-chips" role="listbox" aria-label="Timelines">
          ${e.map(o=>{const d=this.issues.some(h=>h.timeline_id===o.id&&x(h));return l`<button
              role="option"
              class="tl-chip ${d?"error":""}"
              aria-selected=${o.id===t?.id}
              @click=${()=>this._select({timelineId:o.id,keyframeId:null})}
            >
              <span class="tl-name">${o.name||"Unnamed Timeline"}</span>
              <span class="tl-days small">${o.weekdays.length?o.weekdays.map(h=>_s[h]).join(" "):"No days"}</span>
            </button>`})}
        </div>

        ${t?l`
              <div id="tl-details" class="tl-collapse ${r?"open":""}" ?inert=${!r}>
                <div class="tl-clip">
                  <div class="tl-details stack">
                    <div class="row tl-edit">
                      <label class="field grow">
                        <span class="label">Timeline name</span>
                        <input
                          type="text"
                          .value=${t.name}
                          @input=${o=>this._changeTimeline(d=>d.name=o.target.value)}
                        />
                      </label>
                      <button class="icon-btn" title="Duplicate Timeline" aria-label="Duplicate Timeline" @click=${()=>this._duplicateTimeline(t)}>
                        ${v(Ms,20)}
                      </button>
                      <button
                        class="icon-btn"
                        title="Delete Timeline"
                        aria-label="Delete Timeline"
                        ?disabled=${e.length<=1}
                        @click=${()=>this._deleteTimeline(t)}
                      >
                        ${v(Be,20)}
                      </button>
                    </div>
                    <div class="field">
                      <span class="label" id="wd-l">Days of the week</span>
                      <div class="weekdays" role="group" aria-labelledby="wd-l">
                        ${_s.map((o,d)=>{const h=s.get(d),p=h?.id===t.id;return l`<button
                            class="wd ${p?"mine":h?"other":"none"}"
                            aria-pressed=${p}
                            aria-label="${fe[d]}${h&&!p?` (now ${h.name})`:""}"
                            title=${h&&!p?`${fe[d]}: ${h.name} \u2014 click to move here`:fe[d]}
                            @click=${()=>this._toggleWeekday(d)}
                          >
                            ${o}
                          </button>`})}
                      </div>
                      ${n.length?l`<span class="small warn-text">Not covered by any Timeline: ${n.map(o=>fe[o]).join(", ")}</span>`:l`<span class="small muted">Every day is covered by exactly one Timeline.</span>`}
                    </div>
                  </div>
                </div>
              </div>
            `:l`<p class="muted">No Timelines yet.</p>`}
        ${a.map(o=>l`<div class="issue ${x(o)?"error":"warning"}">
            ${v(x(o)?Y:X,18)}<span>${o.message}</span>
          </div>`)}
      </section>

      ${t?this._renderTrackCard(t):c}
      ${t?this._renderInspector(t):c}
    `}_renderTrackCard(e){const t=Number((this._date||this._today).slice(0,4)),s=gs(this._date),n=lt(this._date),a=e.weekdays.includes(n),r=this.hass?.locale?.language??this.hass?.language,o=this._date===this._today,d=this.issues.filter(p=>p.timeline_id===e.id),h=this._evalError?.code==="evaluation_failed";return l`
      <section class="card stack track-card">
        <div class="row controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong class="date-text">${Ae(this._date,r)}</strong>
              ${a?c:l`<span class="warn-text"> — this Timeline isn’t assigned to ${fe[n]}</span>`}
            </label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${ms(t)}
                step="1"
                .value=${String(s)}
                aria-valuetext=${Ae(this._date,r)}
                @input=${p=>this._date=us(t,Number(p.target.value))}
              />
              <button class="btn" ?disabled=${this._date===this._today} @click=${()=>this._date=this._today}>Today</button>
            </div>
          </div>
          <div class="row zoom" role="group" aria-label="Zoom">
            <button
              class="icon-btn"
              aria-label="Zoom out"
              title="Zoom out"
              ?disabled=${this._zoom<=ce[0]}
              @click=${()=>this._zoom=ce[Math.max(0,ce.indexOf(this._zoom)-1)]}
            >
              ${v(on,20)}
            </button>
            <span class="small muted zoom-level">${this._zoom}×</span>
            <button
              class="icon-btn"
              aria-label="Zoom in"
              title="Zoom in"
              ?disabled=${this._zoom>=ce[ce.length-1]}
              @click=${()=>this._zoom=ce[Math.min(ce.length-1,ce.indexOf(this._zoom)+1)]}
            >
              ${v(qe,20)}
            </button>
          </div>
          <kl-play-day
            .hass=${this.hass}
            .group=${this.group}
            .timelineId=${e.id}
            .date=${this._date}
            @play-minute=${p=>this._playMinute=p.detail}
          ></kl-play-day>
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
          .playMinute=${this._playMinute}
          .zoom=${this._zoom}
          @select-keyframe=${p=>this._select({keyframeId:p.detail})}
          @move-keyframe=${this._onMove}
          @cursor=${p=>this._cursor=p.detail}
          @add-keyframe-at=${p=>this._addClock(p.detail)}
          @open-keyframe-scene=${p=>this._openKeyframeScene(p.detail)}
        ></kl-timeline-track>

        <div class="row">
          <button class="btn" @click=${()=>this._addClock()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${v(un,18)} Add Clock Keyframe
          </button>
          <button class="btn" @click=${()=>this._addSolar()} ?disabled=${!Object.keys(this.group.scenes).length}>
            ${v(pn,18)} Add Solar Keyframe
          </button>
          ${this._outOfOrder?l`<button class="btn" @click=${()=>this._changeTimeline(p=>p.keyframes=this._sorted(p.keyframes))}>
                Sort keyframes by time
              </button>`:c}
          <span class="spacer"></span>
          <span class="small muted">
            ${this._evaluating?"Updating preview\u2026":this.narrow?"":"Drag Clock Keyframes \xB7 double-click the track to add \xB7 double-click a keyframe to edit its Scene \xB7 click the strips to inspect"}
          </span>
        </div>
        ${this._evalError?l`<div class="issue ${h?"warning":"error"}">
              ${v(h?X:Y,18)}
              <span>
                ${h?"This draft can\u2019t be previewed yet \u2014 fix the issues shown above to see the colour strips.":`Preview unavailable: ${this._evalError.message}`}
              </span>
            </div>`:c}
        ${this._renderReadout()}
      </section>
    `}_renderReadout(){const e=this._evaluation?.samples??[];if(!e.length||!this.group.lights.length)return c;const t=this._cursor??(this._date===this._today?this._nowMinute:null);if(t===null)return l`<p class="small muted readout-hint">Click the track to see each light’s values at that time.</p>`;let s=e[0];for(const n of e)n.minute<=t&&(s=n);return l`
      <div class="readout">
        <div class="row">
          <strong>${J(t)}</strong>
          <span class="muted small">${this._cursor===null?"now":"cursor"}</span>
          ${this._cursor!==null?l`<button class="btn small-btn" @click=${()=>this._cursor=null}>Clear</button>`:c}
        </div>
        <ul role="list">
          ${this.group.lights.map(n=>{const a=s.lights[n],r=this.lights.find(o=>o.entity_id===n)?.name??n;return l`<li>
              <span class="swatch ${a&&a.on!==!1?"":"off"}" style=${a&&a.on!==!1?`background:${oe(a.display_rgb)}`:""}></span>
              <span class="rname">${r}</span>
              <span class="muted small">${a?ht(a):"\u2014"}</span>
            </li>`})}
        </ul>
      </div>
    `}_renderInspector(e){const t=this._keyframe;if(!t)return l`<section class="card empty">
        ${e.keyframes.length?"Select a keyframe on the track to edit it.":"This Timeline has no keyframes yet \u2014 add one above."}
      </section>`;const s=this._evaluation?.keyframes.find(a=>a.keyframe_id===t.id)??null,n=this.hass?.locale?.language??this.hass?.language;return l`<section class="card">
      <kl-keyframe-inspector
        .keyframe=${t}
        .group=${this.group}
        .resolved=${s}
        .index=${e.keyframes.indexOf(t)}
        .dateLabel=${Ae(this._date,n)}
        .issues=${this.issues.filter(a=>a.keyframe_ids?.includes(t.id))}
        @keyframe-changed=${this._onKeyframeChanged}
        @delete-keyframe=${a=>this._deleteKeyframe(a.detail)}
        @edit-scene=${a=>this._select({tab:"scenes",sceneId:a.detail})}
      ></kl-keyframe-inspector>
    </section>`}};Xs.styles=[K,E`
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
    `];let S=Xs;C([g({attribute:!1})],S.prototype,"hass"),C([g({attribute:!1})],S.prototype,"group"),C([g({attribute:!1})],S.prototype,"lights"),C([g({attribute:!1})],S.prototype,"location"),C([g({attribute:!1})],S.prototype,"issues"),C([g({attribute:!1})],S.prototype,"status"),C([g({attribute:!1})],S.prototype,"selectedTimelineId"),C([g({attribute:!1})],S.prototype,"selectedKeyframeId"),C([g({type:Boolean})],S.prototype,"narrow"),C([m()],S.prototype,"_date"),C([m()],S.prototype,"_today"),C([m()],S.prototype,"_nowMinute"),C([m()],S.prototype,"_cursor"),C([m()],S.prototype,"_zoom"),C([m()],S.prototype,"_evaluation"),C([m()],S.prototype,"_evalError"),C([m()],S.prototype,"_evaluating"),C([m()],S.prototype,"_timelinesExpanded"),C([m()],S.prototype,"_playMinute"),R("kl-timeline-editor",S);var Vn=Object.defineProperty,Je=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Vn(e,t,n),n};const Ys=class extends I{constructor(){super(...arguments),this._turnOn=!1}_select(e){e!==ft(this.status)&&Ln(this,{groupId:this.group.id,timelineId:e,turnOn:this._turnOn&&!!this.status&&!this.status.is_on})}render(){const e=this.status,t=this.savedConfig?.groups[this.group.id]?.timelines,s=En(this.group,t),n=ft(e),a=Nn(this.group,e,lt(It(this.timeZone).date)),r=e?.active_timeline_id?this.group.timelines[e.active_timeline_id]:void 0;return l`<section class="card switcher" aria-label="Active Timeline">
      <div class="head">
        <h3>Active Timeline</h3>
        ${r?l`<span class="muted small">Now: ${_t(r)}</span>`:c}
      </div>
      <div class="chips" role="radiogroup" aria-label="Active Timeline">
        ${s.map(o=>{const d=!e||!o.saved;return l`<button
            class="chip"
            role="radio"
            aria-checked=${o.id===n}
            ?disabled=${d}
            title=${o.saved?"":"Save the Light Group first: this Timeline is not saved yet"}
            @click=${()=>this._select(o.id)}
          >
            ${o.label}
          </button>`})}
      </div>
      ${a?l`<div class="note" role="status">
            <span class="badge warn">Selected</span>
            <span class="text">${a}</span>
            <span class="spacer"></span>
            <button class="btn" @click=${()=>this._select(null)}>Back to Automatic</button>
          </div>`:l`<p class="muted small hint">Automatic follows the weekday assignment. A selected Timeline stays until you choose Automatic.</p>`}
      ${e&&!e.is_on?l`<label class="turn-on small">
            <input type="checkbox" .checked=${this._turnOn} @change=${o=>this._turnOn=o.target.checked} />
            Also switch the Light Group on when selecting
          </label>`:c}
    </section>`}};Ys.styles=[K,E`
      :host {
        display: block;
      }
      .switcher {
        margin-bottom: 12px;
      }
      .head {
        display: flex;
        align-items: baseline;
        gap: 12px;
        margin-bottom: 8px;
      }
      .head h3 {
        margin: 0;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 8px;
      }
      .chip {
        padding: 8px 14px;
        border-radius: 10px;
        border: 1px solid var(--kl-divider);
        background: transparent;
        color: inherit;
        cursor: pointer;
      }
      .chip[aria-checked="true"] {
        border-color: var(--kl-primary);
        background: color-mix(in srgb, var(--kl-primary) 12%, transparent);
      }
      .chip:disabled {
        opacity: 0.5;
        cursor: default;
      }
      .note {
        display: flex;
        align-items: center;
        gap: 10px;
        flex-wrap: wrap;
        margin-top: 12px;
      }
      .hint,
      .turn-on {
        margin: 12px 0 0;
      }
      .turn-on {
        display: flex;
        align-items: center;
        gap: 8px;
      }
    `];let je=Ys;Je([g({attribute:!1})],je.prototype,"group"),Je([g({attribute:!1})],je.prototype,"savedConfig"),Je([g({attribute:!1})],je.prototype,"status"),Je([g({attribute:!1})],je.prototype,"timeZone"),Je([m()],je.prototype,"_turnOn"),R("kl-timeline-switcher",je);var Gn=Object.defineProperty,j=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&Gn(e,t,n),n};const $e=[{id:"timelines",label:"Timelines"},{id:"scenes",label:"Scenes"},{id:"settings",label:"Settings"}],qn=new Set(["weekday_gap","weekday_overlap","no_keyframes","overlap","order","invalid_keyframe"]);function Xe(i){return i.timeline_id||qn.has(i.code)?"timelines":i.scene_id||i.code==="unsupported_setting"?"scenes":"settings"}const Qs=class extends I{constructor(){super(...arguments),this.lights=[],this.issues=[],this.validating=!1,this.narrow=!1,this.isNew=!1,this._tab="timelines",this._sceneId=null,this._timelineId=null,this._keyframeId=null,this._issuesOpen=!1,this._select=e=>{e.stopPropagation();const t=e.detail;t.tab&&this._setTab(t.tab),t.sceneId!==void 0&&(this._sceneId=t.sceneId),t.timelineId!==void 0&&(this._timelineId=t.timelineId),t.keyframeId!==void 0&&(this._keyframeId=t.keyframeId)}}connectedCallback(){super.connectedCallback(),this.isNew&&(this._tab="settings")}_setTab(e){e!==this._tab&&(this._tab=e,this.getBoundingClientRect().top<0&&this.scrollIntoView({block:"start"}))}_goToIssue(e){this._setTab(Xe(e)),e.scene_id&&(this._sceneId=e.scene_id),e.timeline_id&&(this._timelineId=e.timeline_id),e.keyframe_ids?.length&&(this._keyframeId=e.keyframe_ids[0])}_onTabKey(e){const t=$e.findIndex(n=>n.id===this._tab);let s=t;if(e.key==="ArrowRight")s=(t+1)%$e.length;else if(e.key==="ArrowLeft")s=(t-1+$e.length)%$e.length;else if(e.key==="Home")s=0;else if(e.key==="End")s=$e.length-1;else return;e.preventDefault(),this._setTab($e[s].id),this.updateComplete.then(()=>this.renderRoot.querySelector('[role="tab"][aria-selected="true"]')?.focus())}render(){const e=this.issues.filter(x),t=this.issues.filter(n=>!x(n)),s=n=>this.issues.filter(a=>Xe(a)===n);return l`
      ${this.isNew?c:l`<kl-hold-banner
            .status=${this.status}
            .groupId=${this.group.id}
            .lights=${this.lights}
            .timeZone=${this.location?.time_zone}
          ></kl-hold-banner>`}
      ${this.isNew?c:l`<kl-timeline-switcher
            .group=${this.group}
            .savedConfig=${this.savedConfig}
            .status=${this.status}
            .timeZone=${this.location?.time_zone}
          ></kl-timeline-switcher>`}
      ${this.issues.length?l`<section class="card summary ${e.length?"has-errors":""}">
            <button class="summary-head" aria-expanded=${this._issuesOpen} @click=${()=>this._issuesOpen=!this._issuesOpen}>
              ${v(e.length?Y:X,20)}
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
                  ${this.issues.map(n=>l`<li>
                      <button class="issue ${x(n)?"error":"warning"}" @click=${()=>this._goToIssue(n)}>
                        ${v(x(n)?Y:X,18)}<span>${n.message}</span>
                      </button>
                    </li>`)}
                </ul>`:c}
          </section>`:c}

      <div class="tabs" role="tablist" aria-label="Light Group editor" @keydown=${this._onTabKey}>
        ${$e.map(n=>{const a=s(n.id),r=a.filter(x).length;return l`<button
            role="tab"
            id="tab-${n.id}"
            aria-selected=${this._tab===n.id}
            aria-controls="panel-${n.id}"
            tabindex=${this._tab===n.id?0:-1}
            @click=${()=>this._setTab(n.id)}
          >
            ${n.label}
            ${a.length?l`<span class="count ${r?"error":"warning"}" aria-label="${a.length} issues">${a.length}</span>`:c}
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
          .issues=${this.issues.filter(e=>Xe(e)==="settings")}
          .status=${this.status}
          .timeZone=${this.location?.time_zone}
          .isNew=${this.isNew}
        ></kl-group-settings>`;case"scenes":return l`<kl-scene-library
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .issues=${this.issues.filter(e=>Xe(e)==="scenes")}
          .selectedSceneId=${this._sceneId}
        ></kl-scene-library>`;case"timelines":return l`<kl-timeline-editor
          .hass=${this.hass}
          .group=${this.group}
          .lights=${this.lights}
          .location=${this.location}
          .issues=${this.issues.filter(e=>Xe(e)==="timelines")}
          .status=${this.status}
          .narrow=${this.narrow}
          .selectedTimelineId=${this._timelineId}
          .selectedKeyframeId=${this._keyframeId}
        ></kl-timeline-editor>`}}};Qs.styles=[K,E`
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
    `];let H=Qs;j([g({attribute:!1})],H.prototype,"hass"),j([g({attribute:!1})],H.prototype,"group"),j([g({attribute:!1})],H.prototype,"savedConfig"),j([g({attribute:!1})],H.prototype,"lights"),j([g({attribute:!1})],H.prototype,"location"),j([g({attribute:!1})],H.prototype,"issues"),j([g({attribute:!1})],H.prototype,"status"),j([g({type:Boolean})],H.prototype,"validating"),j([g({type:Boolean})],H.prototype,"narrow"),j([g({type:Boolean})],H.prototype,"isNew"),j([m()],H.prototype,"_tab"),j([m()],H.prototype,"_sceneId"),j([m()],H.prototype,"_timelineId"),j([m()],H.prototype,"_keyframeId"),j([m()],H.prototype,"_issuesOpen"),R("kl-group-editor",H);const ne=i=>`${i.groupId}/${i.timelineId}/${i.keyframeId}`,vt=(i,e)=>`${i}/${e}`;function Z(i,e){return i[e.groupId]?.timelines[e.timelineId]?.keyframes.find(t=>t.id===e.keyframeId)}const G=(i,e,t)=>Math.max(e,Math.min(t,i)),bt=720;function ei(i){if(i.kind==="clock"){const t=N(i.clock_time);return t===null?null:`clock ${t}`}const e=i.sun;return e?`solar ${e.event==="elevation"?`elevation ${e.elevation??0} ${e.direction??"rising"}`:e.event} ${Math.round(e.offset_minutes??0)}`:null}function Bn(i,e){const t=ei(i);return t!==null&&t===ei(e)}function Fn(i,e,t){const s=[...t],n=new Set(t.map(ne));for(const a of t){const r=Z(i,a);if(r)for(const o of Object.values(i)){if(o.id===a.groupId)continue;const d=e[o.id],h=d?o.timelines[d]:void 0;for(const p of h?.keyframes??[]){const u={groupId:o.id,timelineId:h.id,keyframeId:p.id};n.has(ne(u))||!Bn(r,p)||(n.add(ne(u)),s.push(u))}}}return s}function ti(i){return Object.entries(i).some(([e,t])=>t!==void 0&&!(e==="shiftMinutes"&&t===0))}function Zn(i,e){if(e)if(i.kind==="clock"){const t=N(i.clock_time);t!==null&&(i.clock_time=J(G(t+e,0,k-1)))}else i.sun&&(i.sun.offset_minutes=G(Math.round((i.sun.offset_minutes??0)+e),-bt,bt))}function Wn(i,e){if(i.kind==="clock"&&e.clockTime&&(i.clock_time=e.clockTime.slice(0,5)),i.kind==="solar"&&i.sun){const t=i.sun;e.sunEvent&&(t.event=e.sunEvent.event,t.elevation=e.sunEvent.event==="elevation"?e.sunEvent.elevation??0:null,t.direction=e.sunEvent.event==="elevation"?e.sunEvent.direction??"setting":null),e.offsetMinutes!==void 0&&(t.offset_minutes=G(Math.round(e.offsetMinutes),-bt,bt)),e.compression!==void 0&&(t.compression=G(e.compression,0,100)),e.clamp!==void 0&&(t.clamp=e.clamp?{...e.clamp}:null)}e.shiftMinutes&&Zn(i,e.shiftMinutes),e.transitionKind&&(i.transition.kind=e.transitionKind),e.fadeMinutes!==void 0&&(i.transition.fade_minutes=Math.max(.5,e.fadeMinutes)),e.easing&&(i.transition.easing={preset:e.easing,bezier:null}),e.autoOn!==void 0&&(i.auto_on=e.autoOn),e.resetDimmer!==void 0&&(i.reset_dimmer=e.resetDimmer)}function Jn(i,e,t){if(e.kind==="clock")return N(e.clock_time);if(t===null||!i.sun||!e.sun)return null;const{offset_minutes:s,...n}=i.sun,{offset_minutes:a,...r}=e.sun;return JSON.stringify(n)!==JSON.stringify(r)?null:G(t+(a-s),0,k-1)}function Xn(i,e){const t=new Map(i.keyframes.map(s=>[s.id,e(s)]));[...t.values()].every(s=>s!==null)&&(i.keyframes=[...i.keyframes].sort((s,n)=>t.get(s.id)-t.get(n.id)))}function si(i){return!!(i.on||i.brightness&&!(i.brightness.mode==="relative"&&!i.brightness.percent)||i.kelvin&&!(i.kelvin.mode==="relative"&&!i.kelvin.delta))}const ii={on:"power",brightness:"brightness",kelvin:"colour"};function yt(i){return[i.min_kelvin??Oe,i.max_kelvin??Te]}function Yn(i,e){const t=i.lights.map(e).filter(s=>s.color_temp).map(yt);return t.length?[Math.min(...t.map(s=>s[0])),Math.max(...t.map(s=>s[1]))]:[Oe,Te]}const ni=i=>!!i&&(i.color_temp_kelvin!==null||i.rgb_color!==null),Qn=i=>i.on===null&&i.brightness===null&&i.color_temp_kelvin===null&&i.rgb_color===null;function ai(i,e){return i<=0?i:G(Math.round(i*(1+e/100)),1,100)}function Ut(i,e){const t=new Map;for(const s of e){const n=Z(i,s);if(!n||!i[s.groupId].scenes[n.scene_id])continue;const a=vt(s.groupId,n.scene_id),r=t.get(a)??{groupId:s.groupId,sceneId:n.scene_id,refs:[]};r.refs.push(s),t.set(a,r)}return[...t.values()]}function ri(i,e){const t=new Set(e.map(ne)),s=[];for(const n of Ut(i,e)){const a=i[n.groupId],r=[];for(const o of Object.values(a.timelines))for(const d of o.keyframes){const h={groupId:a.id,timelineId:o.id,keyframeId:d.id};d.scene_id===n.sceneId&&!t.has(ne(h))&&r.push(h)}r.length&&s.push({groupId:a.id,groupName:a.name,sceneId:n.sceneId,sceneName:a.scenes[n.sceneId].name,selected:n.refs,others:r})}return s}function Ye(i){return Le(i)}function oi(i,e,t){const s=[...new Set(t.map(Ye))],n=`${e} (${s.join(", ")})`,a=new Set(Object.values(i.scenes).map(r=>r.name));if(!a.has(n))return n;for(let r=2;;r++)if(!a.has(`${n} ${r}`))return`${n} ${r}`}function ea(i,e,t,s,n,a){const r=s.lightName??(y=>y),o=(y,$)=>({groupId:e.id,groupName:e.name,sceneName:i.name,entityId:y,lightName:y?r(y):"Scene Default",detail:$}),d=()=>Object.entries(i.lights),h=()=>i.default=i.default??le(),p=()=>{for(const[y,$]of d())Qn($)&&delete i.lights[y]};if(t.on){h().on=t.on.value;for(const[y,$]of d())$.on!==null&&(t.on.replaceOverrides?(a.replaced.on.push(o(y,$.on?"On":"Off")),$.on=null):a.kept.on.push(o(y,$.on?"On":"Off")))}const u=t.brightness;if(u?.mode==="absolute"){h().brightness=G(Math.round(u.value),1,100);for(const[y,$]of d())$.brightness!==null&&(u.replaceOverrides?(a.replaced.brightness.push(o(y,`${Math.round($.brightness)}%`)),$.brightness=null):a.kept.brightness.push(o(y,`${Math.round($.brightness)}%`)))}else if(u?.mode==="relative"&&u.percent){i.default&&i.default.brightness!==null&&(i.default.brightness=ai(i.default.brightness,u.percent));for(const[,y]of d())y.brightness!==null&&(y.brightness=ai(y.brightness,u.percent))}const _=t.kelvin,[f,T]=Yn(e,s.capabilities),ae=y=>{for(const $ of e.lights){if(ni(i.lights[$]))continue;const P=s.capabilities($);if(!P.color_temp)continue;const[W,xe]=yt(P),ue=G(y,W,xe);ue!==y&&n.clamped.push(o($,`${ue} K`))}};if(_?.mode==="absolute"){const y=Math.round(_.value),$=h();$.color_temp_kelvin=G(y,f,T),$.rgb_color=null,ae(y);for(const[P,W]of d()){if(!ni(W))continue;const xe=W.rgb_color?"colour":`${W.color_temp_kelvin} K`;if(_.replaceOverrides){a.replaced.kelvin.push(o(P,xe)),W.color_temp_kelvin=null,W.rgb_color=null;const ue=s.capabilities(P);if(ue.color_temp){const[Pe,Gt]=yt(ue);G(y,Pe,Gt)!==y&&n.clamped.push(o(P,`${G(y,Pe,Gt)} K`))}}else a.kept.kelvin.push(o(P,xe))}}else if(_?.mode==="relative"&&_.delta){const y=i.default;if(y&&y.color_temp_kelvin!==null){const $=Math.round(y.color_temp_kelvin+_.delta);y.color_temp_kelvin=G($,f,T),ae($)}else y?.rgb_color&&n.rgbSkipped.push(o(null,"colour"));for(const[$,P]of d())if(P.color_temp_kelvin!==null){const W=s.capabilities($),[xe,ue]=W.color_temp?yt(W):[Oe,Te],Pe=Math.round(P.color_temp_kelvin+_.delta);P.color_temp_kelvin=G(Pe,xe,ue),P.color_temp_kelvin!==Pe&&n.clamped.push(o($,`${P.color_temp_kelvin} K`))}else P.rgb_color&&n.rgbSkipped.push(o($,"colour"))}p()}function li(i,e){const t={},s=d=>t[d]??=Ve(i.groups[d]),n={},a={clamped:[],rgbSkipped:[],kept:[],replaced:[],copies:[]},r=i.selection.filter(d=>Z(i.groups,d));if(ti(e.keyframe)){const d=new Map,h=new Map;for(const p of r){const u=Z(i.groups,p);s(p.groupId);const _=Z(t,p);Wn(_,e.keyframe);const f=Jn(u,_,i.minuteOf?.(p.groupId,u)??null);h.set(`${p.groupId}/${_.id}`,f),f!==null&&(n[`${p.groupId}/${_.id}`]=f),d.set(`${p.groupId}/${p.timelineId}`,{groupId:p.groupId,timelineId:p.timelineId})}for(const{groupId:p,timelineId:u}of d.values()){const _=t[p].timelines[u];Xn(_,f=>{const T=`${p}/${f.id}`;return h.has(T)?h.get(T):i.minuteOf?.(p,f)??null})}}if(si(e.light)){const d={kept:{on:[],brightness:[],kelvin:[]},replaced:{on:[],brightness:[],kelvin:[]}},h=new Map(ri(i.groups,r).map(p=>[vt(p.groupId,p.sceneId),p]));for(const p of Ut(i.groups,r)){const u=s(p.groupId);let _=u.scenes[p.sceneId];const f=vt(p.groupId,p.sceneId);if(h.has(f)&&(e.sceneChoices[f]??"selected")==="selected"){const T=p.refs.map(y=>Z(t,y)),ae={...Ve(_),id:i.copyId?.(f)??B(),name:oi(u,_.name,T)};u.scenes[ae.id]=ae;for(const y of T)y.scene_id=ae.id;a.copies.push({groupId:u.id,groupName:u.name,from:_.name,to:ae.name}),_=ae}ea(_,u,e.light,i,a,d)}for(const p of["on","brightness","kelvin"])d.kept[p].length&&a.kept.push({property:p,notes:d.kept[p]}),d.replaced[p].length&&a.replaced.push({property:p,notes:d.replaced[p]})}const o={};for(const[d,h]of Object.entries(t))JSON.stringify(h)!==JSON.stringify(i.groups[d])&&(o[d]=h);return{groups:o,minutes:n,notes:a}}function q(i){if(!i.length)return{mixed:!1,value:void 0};const e=JSON.stringify(i[0]);return i.every(t=>JSON.stringify(t)===e)?{mixed:!1,value:i[0]}:{mixed:!0}}function ta(i,e){const t=e.map(r=>Z(i,r)).filter(r=>!!r),s=t.filter(r=>r.kind==="clock"),n=t.filter(r=>r.kind==="solar"&&r.sun),a=Ut(i,e).map(r=>i[r.groupId].scenes[r.sceneId].default??le());return{count:t.length,groupCount:new Set(e.map(r=>r.groupId)).size,allClock:t.length>0&&s.length===t.length,allSolar:t.length>0&&n.length===t.length,clockTime:q(s.map(r=>r.clock_time)),sunEvent:q(n.map(r=>({event:r.sun.event,elevation:r.sun.elevation,direction:r.sun.direction}))),offset:q(n.map(r=>r.sun.offset_minutes)),compression:q(n.map(r=>r.sun.compression)),clamp:q(n.map(r=>r.sun.clamp)),transitionKind:q(t.map(r=>r.transition.kind)),fadeMinutes:q(t.map(r=>r.transition.fade_minutes)),easing:q(t.map(r=>r.transition.easing.bezier?"custom":r.transition.easing.preset)),autoOn:q(t.map(r=>r.auto_on)),resetDimmer:q(t.map(r=>r.reset_dimmer)),on:q(a.map(r=>r.on)),brightness:q(a.map(r=>r.brightness)),kelvin:q(a.map(r=>r.rgb_color?null:r.color_temp_kelvin))}}function sa(i){return!i||!i.earliest&&!i.latest?"None":i.earliest&&i.latest?`${i.earliest}\u2013${i.latest}`:i.earliest?`not before ${i.earliest}`:`not after ${i.latest}`}function di(i,e,t=s=>s){const s=e.transition,n=i.scenes[e.scene_id],a=[["Time",Ye(e)]];if(e.kind==="solar"&&e.sun&&a.push(["Compression",`${Math.round(e.sun.compression)}%`],["Clamp Window",sa(e.sun.clamp)]),a.push(["Transition",s.kind==="fade"?`Fade ${s.fade_minutes} min`:"Blend"],["Easing Curve",s.easing.bezier?"Custom":Ge[s.easing.preset]],["Auto On",e.auto_on?"Yes":"No"],["Reset Dimmer",e.reset_dimmer?"Yes":"No"],["Scene",n?.name??"Unknown Scene"]),n){a.push(["Scene Default",ht(n.default??le())]);const r=[...i.lights.filter(o=>n.lights[o]),...Object.keys(n.lights).filter(o=>!i.lights.includes(o))];for(const o of r)a.push([t(o),ht(n.lights[o])])}return a}function ia(i,e,t,s){const n=[];for(const a of t){const r=Z(i,a),o=Z(e,a)??r;if(!r||!o)continue;const d=new Map(di(i[a.groupId],r,s)),h=new Map(di(e[a.groupId]??i[a.groupId],o,s)),p=[...new Set([...d.keys(),...h.keys()])].filter(u=>d.get(u)!==h.get(u)).map(u=>({label:u,before:d.get(u)??"Scene Default",after:h.get(u)??"Scene Default"}));n.push({ref:a,groupName:i[a.groupId].name,keyframe:Ye(r),changes:p})}return n.sort((a,r)=>a.groupName.localeCompare(r.groupName))}var na=Object.defineProperty,D=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&na(e,t,n),n};const ke=i=>{const e=i.target.value;if(e.trim()==="")return;const t=Number(e);return Number.isFinite(t)?t:void 0},he=(i,e)=>i.mixed?"Mixed":i.value===void 0?"":e(i.value),ci=class extends I{constructor(){super(...arguments),this.groups={},this.selection=[],this.lights=[],this.report=null,this._kf={},this._onReplace=!1,this._bMode="absolute",this._bReplace=!1,this._kMode="absolute",this._kReplace=!1,this._choices={},this._preview=new An(this),this._lightName=e=>this.lights.find(t=>t.entity_id===e)?.name??e,this._caps=e=>this.lights.find(t=>t.entity_id===e)?.capabilities??Lt,this._copyIds=new Map,this._copyId=e=>(this._copyIds.has(e)||this._copyIds.set(e,B()),this._copyIds.get(e))}get _lightChange(){const e={};return this._on!==void 0&&(e.on={value:this._on,replaceOverrides:this._onReplace}),this._b!==void 0&&(e.brightness=this._bMode==="absolute"?{mode:"absolute",value:this._b,replaceOverrides:this._bReplace}:{mode:"relative",percent:this._b}),this._k!==void 0&&(e.kelvin=this._kMode==="absolute"?{mode:"absolute",value:this._k,replaceOverrides:this._kReplace}:{mode:"relative",delta:this._k}),e}get _edit(){return{keyframe:this._kf,light:this._lightChange,sceneChoices:this._choices}}_dryRun(){return li({groups:this.groups,selection:this.selection,capabilities:this._caps,lightName:this._lightName,minuteOf:this.minuteOf,copyId:this._copyId},this._edit)}_patch(e){this._kf={...this._kf,...e}}_reset(){this._kf={},this._on=void 0,this._b=void 0,this._k=void 0,this._onReplace=this._bReplace=this._kReplace=!1}_apply(){const e=this._dryRun();if(!Object.keys(e.groups).length)return;const t=ia(this.groups,{...this.groups,...e.groups},this.selection,this._lightName);b(this,"bulk-apply",{result:e,rows:t}),this._copyIds.clear(),this._reset()}_previewEntries(e){const t=[],s=new Set;for(const n of this.selection){if(s.has(n.groupId))continue;const a=e.groups[n.groupId]??this.groups[n.groupId],r=a?.timelines[n.timelineId],o=new Set(this.selection.filter(p=>p.groupId===n.groupId).map(p=>p.keyframeId)),d=r?.keyframes.find(p=>o.has(p.id)),h=d?a.scenes[d.scene_id]:void 0;!a||!h||(s.add(n.groupId),t.push({group:a,scene:h}))}return t}_togglePreview(){this._preview.active?this._preview.stop():this.hass&&this._preview.start(this.hass,this._previewEntries(this._dryRun()))}updated(){this._preview.active&&this._preview.sync(this.hass,this._previewEntries(this._dryRun()))}render(){const e=ta(this.groups,this.selection),t=this._dryRun(),s=si(this._lightChange),n=ti(this._kf)||s,a=Object.keys(t.groups).length,r=ri(this.groups,this.selection);return l`
      <div class="card stack">
        <div class="row head">
          <h3>${e.count} keyframes selected</h3>
          <span class="muted">in ${e.groupCount} Light Group${e.groupCount===1?"":"s"}</span>
          <span class="spacer"></span>
          <button class="btn" @click=${()=>b(this,"select-matching")} title="Add keyframes in other Light Groups with the same Anchor">
            Select matching
          </button>
          <button class="btn" @click=${()=>b(this,"clear-selection")}>Clear selection</button>
        </div>
        <div class="chips">
          ${this.selection.map(o=>this._renderChip(o))}
        </div>

        <div class="grid">
          ${this._renderTime(e)} ${this._renderTransition(e)} ${this._renderLights(e)}
        </div>

        ${r.length?this._renderShared(r):c}
        ${s?this._renderNotes(t):c}

        <div class="row actions">
          ${n&&!a?l`<span class="muted small">Nothing to change with these values.</span>`:c}
          <span class="spacer"></span>
          <button class="btn" ?disabled=${!this.hass} @click=${this._togglePreview} aria-pressed=${this._preview.active}>
            ${this._preview.active?l`${v(ws,18)} Stop preview`:l`${v(Ss,18)} Preview on lights`}
          </button>
          <button class="btn" ?disabled=${!n} @click=${this._reset}>Reset</button>
          <button class="btn primary" ?disabled=${!a} @click=${this._apply}>Apply</button>
        </div>
        ${this._preview.active?l`<div class="muted small">
              Showing on the lights of ${this._preview.groupIds.map(o=>this.groups[o]?.name??o).join(", ")}: the Scene of the
              first selected keyframe in each Light Group, with the values above applied.
            </div>`:c}
        ${this.report?this._renderReport(this.report):c}
      </div>
    `}_renderChip(e){const t=this.groups[e.groupId],s=Z(this.groups,e);if(!t||!s)return c;const n=this.minuteOf?.(e.groupId,s),a=Ye(s);return l`<span class="chip ${s.kind}">
      <span>${t.name} · ${a}${s.kind==="solar"&&n!=null?` (${J(n)})`:""} · ${Ee(t,s.scene_id)}</span>
      <button class="chip-x" aria-label="Remove ${t.name} ${a} from the selection" @click=${()=>b(this,"toggle-keyframe",e)}>
        ${v(ln,14)}
      </button>
    </span>`}_label(e,t,s,n){return l`<span class="label ${t?"touched":""}" id=${n??c}>
      ${e}${!t&&s?l` <span class="current">· ${s}</span>`:c}
    </span>`}_renderTime(e){const t=this._kf,s=t.sunEvent??(e.sunEvent.mixed?void 0:e.sunEvent.value),n=t.clamp!==void 0?t.clamp:e.clamp.mixed?void 0:e.clamp.value,a=t.clamp!==void 0,r=!e.allSolar;return l`<fieldset class="stack">
      <legend>Time</legend>
      <label class="field">
        ${this._label("Shift time (minutes, negative = earlier)",!!t.shiftMinutes,"")}
        <input
          type="number"
          step="5"
          min="-720"
          max="720"
          placeholder="e.g. −30"
          .value=${t.shiftMinutes?String(t.shiftMinutes):""}
          @input=${o=>this._patch({shiftMinutes:ke(o)})}
        />
        <span class="small muted">Clock Keyframes change their time, Solar Keyframes their offset. Dragging the selection does the same.</span>
      </label>
      <label class="field">
        ${this._label("Clock time",t.clockTime!==void 0,e.allClock?he(e.clockTime,o=>o??"--:--"):"")}
        <input
          type="time"
          step="60"
          ?disabled=${!e.allClock}
          .value=${t.clockTime??(e.allClock&&!e.clockTime.mixed?e.clockTime.value??"":"")}
          @change=${o=>{const d=o.target.value;this._patch({clockTime:d?d.slice(0,5):void 0})}}
        />
        ${e.allClock?c:l`<span class="small muted">Only when every selected keyframe is a Clock Keyframe.</span>`}
      </label>

      <div class="solar stack ${r?"off":""}">
        ${r?l`<span class="small muted">Sun Event, offset, Compression and Clamp Window: only when every selected keyframe is a Solar Keyframe.</span>`:c}
        <label class="field">
          ${this._label("Sun Event",!!t.sunEvent,r?"":he(e.sunEvent,o=>Ie[o.event]))}
          <select
            ?disabled=${r}
            @change=${o=>{const d=o.target.value;this._patch({sunEvent:{event:d,elevation:d==="elevation"?s?.elevation??0:null,direction:d==="elevation"?s?.direction??"setting":null}})}}
          >
            ${s?c:l`<option selected disabled value="">${r?"\u2014":"Mixed"}</option>`}
            ${Object.keys(Ie).map(o=>l`<option value=${o} ?selected=${s?.event===o}>${Ie[o]}</option>`)}
          </select>
        </label>
        ${s?.event==="elevation"&&!r?l`<div class="row nowrap">
              <label class="field grow">
                <span class="label">Elevation (°)</span>
                <input
                  type="number"
                  min="-18"
                  max="90"
                  step="0.5"
                  .value=${String(s.elevation??0)}
                  @change=${o=>this._patch({sunEvent:{...s,elevation:Math.max(-18,Math.min(90,ke(o)??0))}})}
                />
              </label>
              <div class="field">
                <span class="label" id="bk-dir">Direction</span>
                <div class="segmented" role="group" aria-labelledby="bk-dir">
                  ${["rising","setting"].map(o=>l`<button aria-pressed=${s.direction===o} @click=${()=>this._patch({sunEvent:{...s,direction:o}})}>
                      ${o==="rising"?"Rising":"Setting"}
                    </button>`)}
                </div>
              </div>
            </div>`:c}
        <div class="row nowrap">
          <label class="field grow">
            ${this._label("Offset (min)",t.offsetMinutes!==void 0,r?"":he(e.offset,o=>`${o}`))}
            <input
              type="number"
              step="5"
              min="-720"
              max="720"
              ?disabled=${r}
              placeholder=${e.offset.mixed?"Mixed":""}
              .value=${t.offsetMinutes!==void 0?String(t.offsetMinutes):!r&&!e.offset.mixed?String(e.offset.value):""}
              @change=${o=>this._patch({offsetMinutes:ke(o)})}
            />
          </label>
          <label class="field grow">
            ${this._label("Compression (%)",t.compression!==void 0,r?"":he(e.compression,o=>`${o}%`))}
            <input
              type="number"
              step="1"
              min="0"
              max="100"
              ?disabled=${r}
              placeholder=${e.compression.mixed?"Mixed":""}
              .value=${t.compression!==void 0?String(t.compression):!r&&!e.compression.mixed?String(e.compression.value):""}
              @change=${o=>{const d=ke(o);this._patch({compression:d===void 0?void 0:Math.max(0,Math.min(100,d))})}}
            />
          </label>
        </div>
        <div class="field">
          ${this._label("Clamp Window",a,r?"":e.clamp.mixed?"Mixed":"")}
          <div class="segmented" role="group" aria-label="Clamp Window">
            <button ?disabled=${r} aria-pressed=${!r&&n===null} @click=${()=>this._patch({clamp:null})}>None</button>
            <button
              ?disabled=${r}
              aria-pressed=${!r&&!!n}
              @click=${()=>!n&&this._patch({clamp:{earliest:null,latest:null}})}
            >
              Clamp
            </button>
          </div>
          ${n&&!r?l`<div class="row nowrap">
                <label class="field grow">
                  <span class="label">Earliest</span>
                  <input
                    type="time"
                    step="60"
                    .value=${n.earliest??""}
                    @change=${o=>this._patch({clamp:{...n,earliest:o.target.value.slice(0,5)||null}})}
                  />
                </label>
                <label class="field grow">
                  <span class="label">Latest</span>
                  <input
                    type="time"
                    step="60"
                    .value=${n.latest??""}
                    @change=${o=>this._patch({clamp:{...n,latest:o.target.value.slice(0,5)||null}})}
                  />
                </label>
              </div>`:c}
        </div>
      </div>
    </fieldset>`}_renderTransition(e){const t=this._kf,s=t.transitionKind??(e.transitionKind.mixed?void 0:e.transitionKind.value),n=t.easing??(e.easing.mixed?void 0:e.easing.value),a=(r,o,d,h,p)=>l`<label
      class="check"
    >
      <input
        type="checkbox"
        .checked=${d??(!h.mixed&&!!h.value)}
        .indeterminate=${d===void 0&&h.mixed}
        @change=${u=>p(u.target.checked)}
      />
      <span class="text">
        <span class=${d!==void 0?"touched-text":""}>${r}${d===void 0&&h.mixed?l` <span class="muted">· Mixed</span>`:c}</span>
        <span class="small muted">${o}</span>
      </span>
    </label>`;return l`<fieldset class="stack">
      <legend>Transition &amp; power</legend>
      <div class="field">
        ${this._label("Transition",!!t.transitionKind,e.transitionKind.mixed?"Mixed":"","bk-tr")}
        <div class="segmented" role="group" aria-labelledby="bk-tr">
          ${["blend","fade"].map(r=>l`<button aria-pressed=${s===r} @click=${()=>this._patch({transitionKind:r})}>${r==="blend"?"Blend":"Fade"}</button>`)}
        </div>
      </div>
      <label class="field">
        ${this._label("Fade (minutes)",t.fadeMinutes!==void 0,he(e.fadeMinutes,r=>`${r}`))}
        <input
          type="number"
          min="0.5"
          max="720"
          step="0.5"
          placeholder=${e.fadeMinutes.mixed?"Mixed":""}
          .value=${t.fadeMinutes!==void 0?String(t.fadeMinutes):e.fadeMinutes.mixed?"":String(e.fadeMinutes.value)}
          @change=${r=>{const o=ke(r);this._patch({fadeMinutes:o===void 0?void 0:Math.max(.5,o)})}}
        />
      </label>
      <label class="field">
        ${this._label("Easing Curve",!!t.easing,e.easing.mixed?"Mixed":"")}
        <select @change=${r=>this._patch({easing:r.target.value})}>
          ${!n||n==="custom"?l`<option selected disabled value="">${n==="custom"?"Custom":"Mixed"}</option>`:c}
          ${Object.keys(Ge).map(r=>l`<option value=${r} ?selected=${n===r}>${Ge[r]}</option>`)}
        </select>
      </label>
      ${a("Auto On","Switch the Light Group on at the keyframe, even if it was off.",t.autoOn,e.autoOn,r=>this._patch({autoOn:r}))}
      ${a("Reset Dimmer","Return the Dimmer Level to neutral and end any Manual Hold.",t.resetDimmer,e.resetDimmer,r=>this._patch({resetDimmer:r}))}
    </fieldset>`}_modeSwitch(e,t,s){return l`<div class="segmented small-seg" role="group" aria-labelledby=${e}>
      <button aria-pressed=${t==="absolute"} @click=${()=>s("absolute")}>Absolute</button>
      <button aria-pressed=${t==="relative"} @click=${()=>s("relative")}>Relative</button>
    </div>`}_replaceBox(e,t){return l`<label class="check compact">
      <input type="checkbox" .checked=${e} @change=${s=>t(s.target.checked)} />
      <span class="small">Also replace per-light values</span>
    </label>`}_renderLights(e){const t=this._on;return l`<fieldset class="stack">
      <legend>Light values</legend>
      <span class="small muted">Absolute sets the Scene Default; Relative changes the Scene Default and every per-light value that is set.</span>
      <div class="field">
        ${this._label("Power",t!==void 0,he(e.on,s=>s===!1?"Off":s?"On":"Not set"),"bk-on")}
        <div class="segmented" role="group" aria-labelledby="bk-on">
          <button aria-pressed=${t===!0} @click=${()=>this._on=t===!0?void 0:!0}>On</button>
          <button aria-pressed=${t===!1} @click=${()=>this._on=t===!1?void 0:!1}>Off</button>
        </div>
        ${t!==void 0?this._replaceBox(this._onReplace,s=>this._onReplace=s):c}
      </div>

      <div class="field">
        <div class="row nowrap between">
          ${this._label("Brightness",this._b!==void 0,this._bMode==="absolute"?he(e.brightness,s=>s===null?"Not set":`${s}%`):"","bk-b")}
          ${this._modeSwitch("bk-b",this._bMode,s=>{this._bMode=s,this._b=void 0})}
        </div>
        <div class="row nowrap">
          <input
            type="number"
            aria-labelledby="bk-b"
            min=${this._bMode==="absolute"?1:-99}
            max=${this._bMode==="absolute"?100:400}
            step="1"
            placeholder=${this._bMode==="absolute"?e.brightness.mixed?"Mixed":"1\u2013100":"e.g. \u221220"}
            .value=${this._b!==void 0?String(this._b):""}
            @input=${s=>this._b=ke(s)}
          />
          <span class="unit">%</span>
        </div>
        ${this._bMode==="relative"?l`<span class="small muted">Proportional: −20 % multiplies by 0.8. Results stay within 1–100 %, so no light is switched off.</span>`:this._b!==void 0?this._replaceBox(this._bReplace,s=>this._bReplace=s):c}
      </div>

      <div class="field">
        <div class="row nowrap between">
          ${this._label("Colour temperature",this._k!==void 0,this._kMode==="absolute"?he(e.kelvin,s=>s===null?"Not set":`${s} K`):"","bk-k")}
          ${this._modeSwitch("bk-k",this._kMode,s=>{this._kMode=s,this._k=void 0})}
        </div>
        <div class="row nowrap">
          <input
            type="number"
            aria-labelledby="bk-k"
            min=${this._kMode==="absolute"?1e3:-5e3}
            max=${this._kMode==="absolute"?1e4:5e3}
            step="50"
            placeholder=${this._kMode==="absolute"?e.kelvin.mixed?"Mixed":"e.g. 2700":"e.g. \u2212300"}
            .value=${this._k!==void 0?String(this._k):""}
            @input=${s=>this._k=ke(s)}
          />
          <span class="unit">K</span>
        </div>
        ${this._kMode==="relative"?l`<span class="small muted">Each light is held within its own colour temperature range. Colours (RGB) are not changed.</span>`:this._k!==void 0?l`<span class="small muted">Replaces a colour (RGB) in the Scene Default.</span>${this._replaceBox(this._kReplace,s=>this._kReplace=s)}`:c}
      </div>
    </fieldset>`}_renderShared(e){return l`<div class="shared stack">
      <h4>Shared Scenes</h4>
      <span class="small muted">These Scenes are also used by keyframes that are not selected. Choose what a change to the light values does.</span>
      ${e.map(t=>{const s=vt(t.groupId,t.sceneId),n=this._choices[s]??"selected",a=this.groups[t.groupId],r=t.others.map(h=>{const p=Z(this.groups,h),u=a.timelines[h.timelineId],_=t.selected.some(f=>f.timelineId===h.timelineId);return`${t.groupName} ${Ye(p)}${_?"":` (${u.name})`}`}),o=oi(a,t.sceneName,t.selected.map(h=>Z(this.groups,h))),d=`shared-${ne(t.selected[0])}`;return l`<div class="shared-item">
          <div><strong>“${t.sceneName}”</strong> <span class="muted">in ${t.groupName}</span></div>
          <div class="small">Also uses this Scene: ${r.join(", ")}</div>
          <div class="row">
            <label class="radio">
              <input
                type="radio"
                name=${d}
                .checked=${n==="selected"}
                @change=${()=>this._choices={...this._choices,[s]:"selected"}}
              />
              <span>Only the selected keyframes <span class="muted small">(copy as “${o}”)</span></span>
            </label>
            <label class="radio">
              <input
                type="radio"
                name=${d}
                .checked=${n==="everywhere"}
                @change=${()=>this._choices={...this._choices,[s]:"everywhere"}}
              />
              <span>Change everywhere</span>
            </label>
          </div>
        </div>`})}
    </div>`}_noteList(e){const t=new Map;for(const s of e){const n=`${s.groupName} \xB7 ${s.sceneName}`;t.set(n,[...t.get(n)??[],s])}return[...t].map(([s,n])=>l`<li><span class="muted">${s}:</span> ${n.map(a=>`${a.lightName} (${a.detail})`).join(", ")}</li>`)}_renderNotes(e){const t=e.notes,s=[];for(const n of t.kept)s.push(l`<div>
        <strong>Keep their own ${ii[n.property]}</strong> (tick “Also replace per-light values” to change them too):
        <ul>${this._noteList(n.notes)}</ul>
      </div>`);for(const n of t.replaced)s.push(l`<div>
        <strong>Lose their own ${ii[n.property]}</strong> and follow the Scene Default:
        <ul>${this._noteList(n.notes)}</ul>
      </div>`);return t.clamped.length&&s.push(l`<div>
        <strong>Held at the light’s own colour temperature range:</strong>
        <ul>${this._noteList(t.clamped)}</ul>
      </div>`),t.rgbSkipped.length&&s.push(l`<div>
        <strong>${t.rgbSkipped.length} colour setting${t.rgbSkipped.length===1?"":"s"} not changed</strong>
        (${t.rgbSkipped.length===1?"it uses":"they use"} a colour, not a colour temperature):
        <ul>${this._noteList(t.rgbSkipped)}</ul>
      </div>`),t.copies.length&&s.push(l`<div>
        <strong>New Scene${t.copies.length===1?"":"s"}:</strong>
        <ul>
          ${t.copies.map(n=>l`<li><span class="muted">${n.groupName}:</span> “${n.to}”, a copy of “${n.from}”</li>`)}
        </ul>
      </div>`),s.length?l`<div class="notes small">${s}</div>`:c}_renderReport(e){return l`<div class="report stack">
      <div class="row">
        <h4>Last change</h4>
        <span class="spacer"></span>
        <button class="btn" @click=${()=>b(this,"bulk-undo")}>Undo last change</button>
      </div>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Keyframe</th>
              <th>What</th>
              <th>Before</th>
              <th>After</th>
            </tr>
          </thead>
          <tbody>
            ${e.map(t=>t.changes.length?t.changes.map((s,n)=>l`<tr class=${n===0?"first":""}>
                      ${n===0?l`<th scope="row" rowspan=${t.changes.length}>${t.groupName} ${t.keyframe}</th>`:c}
                      <td>${s.label}</td>
                      <td class="before">${s.before}</td>
                      <td class="after">${s.after}</td>
                    </tr>`):l`<tr class="first">
                    <th scope="row">${t.groupName} ${t.keyframe}</th>
                    <td colspan="3" class="muted">No change</td>
                  </tr>`)}
          </tbody>
        </table>
      </div>
    </div>`}};ci.styles=[K,E`
      :host {
        display: block;
      }
      .head h3 {
        margin-right: 2px;
      }
      .chips {
        display: flex;
        flex-wrap: wrap;
        gap: 6px;
      }
      .chip {
        display: inline-flex;
        align-items: center;
        gap: 2px;
        font-size: 12px;
        padding: 2px 2px 2px 10px;
        border-radius: 14px;
        background: color-mix(in srgb, var(--kl-primary) 14%, transparent);
        max-width: 100%;
      }
      .chip.solar {
        background: color-mix(in srgb, var(--kl-warning) 18%, transparent);
      }
      .chip > span {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }
      .chip-x {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        width: 24px;
        height: 24px;
        border: none;
        border-radius: 50%;
        padding: 0;
        background: transparent;
        cursor: pointer;
        color: var(--kl-text-2);
        flex: none;
      }
      .chip-x:hover {
        background: color-mix(in srgb, currentColor 14%, transparent);
      }
      .grid {
        display: grid;
        grid-template-columns: repeat(auto-fit, minmax(min(100%, 260px), 1fr));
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
      .label .current {
        font-weight: 400;
      }
      .label.touched,
      .touched-text {
        color: var(--kl-primary);
      }
      .label.touched::before,
      .touched-text::before {
        content: "● ";
      }
      .nowrap {
        flex-wrap: nowrap;
      }
      .between {
        justify-content: space-between;
      }
      .grow {
        flex: 1;
        min-width: 0;
      }
      .unit {
        color: var(--kl-text-2);
        min-width: 14px;
      }
      .solar.off {
        opacity: 0.7;
      }
      input:disabled,
      select:disabled {
        opacity: 0.5;
        cursor: not-allowed;
      }
      .small-seg {
        flex-wrap: nowrap;
        flex: none;
        align-self: center;
      }
      .between > .label {
        min-width: 0;
      }
      .small-seg button {
        min-height: 28px;
        font-size: 12px;
        padding: 0 10px;
      }
      .check.compact {
        padding: 2px 0;
        align-items: center;
      }
      .radio {
        display: inline-flex;
        align-items: center;
        gap: 8px;
        cursor: pointer;
        padding: 4px 0;
      }
      .shared {
        gap: 8px;
        border-top: 1px solid var(--kl-divider);
        padding-top: 12px;
      }
      .shared-item {
        display: flex;
        flex-direction: column;
        gap: 2px;
        padding: 8px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-surface) 55%, transparent);
      }
      .notes {
        display: flex;
        flex-direction: column;
        gap: 6px;
        padding: 8px 10px;
        border-radius: 8px;
        background: color-mix(in srgb, var(--kl-warning) 10%, transparent);
      }
      .notes ul {
        margin: 2px 0 0;
        padding-left: 18px;
      }
      .actions {
        justify-content: flex-end;
      }
      .report {
        gap: 8px;
        border-top: 1px solid var(--kl-divider);
        padding-top: 12px;
      }
      .table-wrap {
        overflow-x: auto;
      }
      table {
        border-collapse: collapse;
        width: 100%;
        font-size: 13px;
      }
      th,
      td {
        text-align: left;
        padding: 4px 8px;
        vertical-align: top;
      }
      thead th {
        font-size: 12px;
        font-weight: 500;
        color: var(--kl-text-2);
        border-bottom: 1px solid var(--kl-divider);
      }
      tbody th {
        font-weight: 500;
        white-space: nowrap;
      }
      tr.first > * {
        border-top: 1px solid var(--kl-divider);
      }
      td.before {
        color: var(--kl-text-2);
      }
      td.after {
        font-weight: 500;
      }
    `];let L=ci;D([g({attribute:!1})],L.prototype,"hass"),D([g({attribute:!1})],L.prototype,"groups"),D([g({attribute:!1})],L.prototype,"selection"),D([g({attribute:!1})],L.prototype,"lights"),D([g({attribute:!1})],L.prototype,"minuteOf"),D([g({attribute:!1})],L.prototype,"report"),D([m()],L.prototype,"_kf"),D([m()],L.prototype,"_on"),D([m()],L.prototype,"_onReplace"),D([m()],L.prototype,"_bMode"),D([m()],L.prototype,"_b"),D([m()],L.prototype,"_bReplace"),D([m()],L.prototype,"_kMode"),D([m()],L.prototype,"_k"),D([m()],L.prototype,"_kReplace"),D([m()],L.prototype,"_choices"),R("kl-bulk-edit-panel",L);var aa=Object.defineProperty,O=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&aa(e,t,n),n};const te=i=>`${i/k*100}%`,Vt=i=>Math.max(0,Math.min(k-1,i)),ra=10;function oa(i,e){return i&&e?`${i}\u2013${e}`:i?`not before ${i}`:`not after ${e}`}function pe(i,e){const t=lt(e);return Object.values(i.timelines).find(s=>s.weekdays.includes(t))}const hi=class extends I{constructor(){super(...arguments),this.lights=[],this.status={},this.narrow=!1,this._date="",this._today="",this._nowMinute=0,this._drafts={},this._evals={},this._evalFailed={},this._issues={},this._selection=[],this._dragDelta=null,this._lastApply=null,this._saving=!1,this._optimistic={},this._pointerFocus=!1,this._evalKeys={},this._evalSeq={},this._validateSeq={},this._evaluateSoon=Ce(()=>{this._evaluateStale()},200),this._validateSoon=Ce(()=>{this._validateDrafts()},300),this._baseMinute=(e,t)=>{if(t.kind==="clock")return N(t.clock_time);const s=this._optimistic[`${e}/${t.id}`];if(s!==void 0)return s;const n=this._evals[e]?.keyframes.find(a=>a.keyframe_id===t.id);return n?N(n.at):null}}get dirty(){return Object.keys(this._drafts).length>0}connectedCallback(){super.connectedCallback(),this._tick(),this._clock=window.setInterval(()=>this._tick(),3e4)}disconnectedCallback(){super.disconnectedCallback(),window.clearInterval(this._clock),this._evaluateSoon.cancel(),this._validateSoon.cancel()}_tick(){const e=It(this.location?.time_zone??this.hass?.config?.time_zone);(this._date===""||this._date===this._today)&&(this._date=e.date),this._today=e.date,this._nowMinute=e.minute}get _groups(){return[...new Set([...Object.keys(this.config?.groups??{}),...Object.keys(this._drafts)])].map(e=>this._drafts[e]??this.config.groups[e]).filter(e=>!!e).sort((e,t)=>e.name.localeCompare(t.name))}willUpdate(e){if(e.has("config")){const t={...this._drafts};for(const[s,n]of Object.entries(t)){const a=this.config?.groups[s];(!a||JSON.stringify(a)===JSON.stringify(n))&&delete t[s]}Object.keys(t).length!==Object.keys(this._drafts).length&&(this._drafts=t)}}updated(){if(!this.hass||!this._date)return;let e=!1;for(const t of this._groups){const s=`${pe(t,this._date)?.id}|${this._date}|${JSON.stringify(t)}`;this._evalKeys[t.id]!==s&&(e=!0)}e&&this._evaluateSoon()}async _evaluateStale(){if(!this.hass)return;const e=this.hass,t=this._date;await Promise.all(this._groups.map(async s=>{const n=pe(s,t),a=`${n?.id}|${t}|${JSON.stringify(s)}`;if(this._evalKeys[s.id]===a)return;this._evalKeys[s.id]=a;const r=this._evalSeq[s.id]=(this._evalSeq[s.id]??0)+1;if(!n||!n.keyframes.length){this._evals={...this._evals,[s.id]:null};return}try{const o=await ds(e,s,n.id,t,ra);if(r!==this._evalSeq[s.id])return;this._evals={...this._evals,[s.id]:o},this._clearOptimistic(s.id),this._evalFailed={...this._evalFailed,[s.id]:!1}}catch{if(r!==this._evalSeq[s.id])return;this._evalFailed={...this._evalFailed,[s.id]:!0},this._clearOptimistic(s.id)}}))}_clearOptimistic(e){const t=Object.keys(this._optimistic).filter(n=>n.startsWith(`${e}/`));if(!t.length)return;const s={...this._optimistic};for(const n of t)delete s[n];this._optimistic=s}async _validateDrafts(){if(!this.hass)return;const e=this.hass;await Promise.all(Object.values(this._drafts).map(async t=>{const s=this._validateSeq[t.id]=(this._validateSeq[t.id]??0)+1;try{const n=await os(e,t);s===this._validateSeq[t.id]&&(this._issues={...this._issues,[t.id]:n.issues??[]})}catch(n){s===this._validateSeq[t.id]&&(this._issues={...this._issues,[t.id]:[{code:"invalid",message:U(n),severity:"error"}]})}}))}_minuteOf(e,t){const s=this._baseMinute(e,t);return s!==null&&this._dragDelta!==null&&this._isSelected(e,t.id)?Vt(s+this._dragDelta):s}get _groupMap(){return{...this.config.groups,...this._drafts}}_refFor(e,t){const s=this._drafts[e]??this.config.groups[e],n=s?pe(s,this._date):void 0;return n?{groupId:e,timelineId:n.id,keyframeId:t.id}:null}get _visibleSelection(){const e=this._groupMap;return this._selection.filter(t=>{const s=e[t.groupId],n=s?pe(s,this._date):void 0;return n?.id===t.timelineId&&n.keyframes.some(a=>a.id===t.keyframeId)})}_isSelected(e,t){return this._selection.some(s=>s.groupId===e&&s.keyframeId===t)}_toggle(e){const t=ne(e);this._selection=this._selection.some(s=>ne(s)===t)?this._selection.filter(s=>ne(s)!==t):[...this._selection,e]}_selectMatching(){const e=this._groupMap,t={};for(const r of Object.values(e))t[r.id]=pe(r,this._date)?.id;const s=this._visibleSelection,n=Fn(e,t,s);this._selection=n;const a=n.length-s.length;se(this,a?`Added ${a} matching keyframe${a===1?"":"s"}`:"No matching keyframes in other Light Groups","info")}_setDrafts(e){const t={...e},s={...this._issues};for(const[n,a]of Object.entries(t))JSON.stringify(a)===JSON.stringify(this.config.groups[n])&&delete t[n];for(const n of Object.keys(s))t[n]||delete s[n];this._drafts=t,this._issues=s,this._validateSoon()}_commit(e){const t={...this._optimistic};for(const[s,n]of Object.entries(e.minutes)){const[a,r]=s.split("/");Object.values(e.groups[a]?.timelines??{}).flatMap(o=>o.keyframes).find(o=>o.id===r)?.kind==="solar"&&(t[s]=n)}this._optimistic=t,this._setDrafts({...this._drafts,...e.groups})}_shift(e,t){if(!t||!e.length)return;const s=li({groups:this._groupMap,selection:e,capabilities:n=>this.lights.find(a=>a.entity_id===n)?.capabilities??Lt,minuteOf:this._baseMinute},{keyframe:{shiftMinutes:t},light:{},sceneChoices:{}});this._lastApply=null,this._commit(s)}_onBulkApply(e){this._lastApply={drafts:this._drafts,rows:e.detail.rows},this._commit(e.detail.result)}_undo(){if(!this._lastApply)return;const{drafts:e}=this._lastApply;this._lastApply=null,this._optimistic={},this._setDrafts(e)}_minuteAt(e,t){const s=e.getBoundingClientRect();return Vt((t-s.left)/s.width*k)}_snap(e,t){const s=t?1:5;return Vt(Math.round(e/s)*s)}_onMarkerDown(e,t,s){if(e.button!==0)return;e.stopPropagation();const n=this._refFor(t,s),a=this._baseMinute(t,s);if(!n)return;this._pointerFocus=!0;const r=e.metaKey||e.ctrlKey||e.shiftKey,o=this._isSelected(t,s.id);if(r){if(this._toggle(n),o)return}else o||(this._selection=[n]);if(a===null)return;const d=e.currentTarget.closest(".lane");e.currentTarget.setPointerCapture(e.pointerId),this._drag={ref:n,pointerId:e.pointerId,startX:e.clientX,startMinute:a,moved:!1,lane:d,collapse:!r&&o&&this._selection.length>1}}_dragDeltaAt(e,t){return this._snap(this._minuteAt(e.lane,t.clientX),t.shiftKey||t.altKey)-e.startMinute}_onMarkerMove(e){const t=this._drag;!t||t.pointerId!==e.pointerId||!t.moved&&Math.abs(e.clientX-t.startX)<4||(t.moved=!0,this._dragDelta=this._dragDeltaAt(t,e))}_onMarkerUp(e){this._pointerFocus=!1;const t=this._drag;!t||t.pointerId!==e.pointerId||(this._drag=void 0,this._dragDelta=null,t.moved?e.type!=="pointercancel"&&this._shift(this._visibleSelection,this._dragDeltaAt(t,e)):t.collapse&&(this._selection=[t.ref]))}_onMarkerFocus(e,t){if(this._pointerFocus){this._pointerFocus=!1;return}const s=this._refFor(e,t);s&&this._selection.length<=1&&!this._isSelected(e,t.id)&&(this._selection=[s])}_onMarkerKey(e,t,s){const n={ArrowLeft:e.shiftKey?-1:-5,ArrowDown:e.shiftKey?-1:-5,ArrowRight:e.shiftKey?1:5,ArrowUp:e.shiftKey?1:5,PageDown:-60,PageUp:60},a=this._refFor(t,s);if(a){if(e.key==="Escape"&&this._selection.length){e.preventDefault(),this._selection=[];return}if(e.key==="Enter"||e.key===" "){e.preventDefault(),e.metaKey||e.ctrlKey||e.shiftKey?this._toggle(a):this._selection=[a];return}e.key in n&&this._minuteOf(t,s)!==null&&(e.preventDefault(),this._isSelected(t,s.id)||(this._selection=[a]),this._shift(this._visibleSelection,n[e.key]))}}_discard(){this._drafts={},this._issues={},this._optimistic={},this._dragDelta=null,this._lastApply=null}async _saveAll(){if(!this.hass||this._saving)return;const e=Object.values(this._drafts);if(e.some(n=>Nt(this._issues[n.id]??[])))return;this._saving=!0,this._lastApply=null;const t={...this._drafts};let s=0;try{for(const n of e)try{const a=await ls(this.hass,n);a.saved?(delete t[n.id],s++):this._issues={...this._issues,[n.id]:a.issues??[]}}catch(a){se(this,`Saving \u201C${n.name}\u201D failed: ${U(a)}`,"error")}}finally{this._drafts=t,this._saving=!1}s&&(se(this,`Saved ${s} Light Group${s===1?"":"s"}`,"info"),b(this,"config-saved")),Object.keys(t).length&&se(this,"Some Light Groups were not saved: fix their errors","error")}render(){const e=this._groups,t=this.hass?.locale?.language??this.hass?.language,s=this._date||this._today,n=Number(s.slice(0,4)),a=Object.keys(this._drafts).length,r=Object.keys(this._drafts).some(d=>Nt(this._issues[d]??[])),o=s===this._today;return l`
      <div class="stack">
        <div class="card controls">
          <div class="field date">
            <label class="label" for="date">Date: <strong>${Ae(s,t)}</strong></label>
            <div class="row nowrap">
              <input
                id="date"
                type="range"
                min="1"
                max=${ms(n)}
                .value=${String(gs(s))}
                aria-valuetext=${Ae(s,t)}
                @input=${d=>this._date=us(n,Number(d.target.value))}
              />
              <button class="btn" ?disabled=${s===this._today} @click=${()=>this._date=this._today}>Today</button>
            </div>
          </div>
          <div class="row actions">
            ${a?l`<span class="badge warn">${a} Light Group${a===1?"":"s"} changed</span>`:l`<span class="muted small"
                  >Drag keyframes to move them; arrow keys move the selection by 5 min. ⌘/Ctrl- or Shift-click selects several, across
                  Light Groups.</span
                >`}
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
          ${e.length?l`
                <div class="grid">
                  <div class="name-col ruler-spacer"></div>
                  <div class="ruler" aria-hidden="true">
                    ${Array.from({length:25},(d,h)=>h).map(d=>l`<span class="tick ${d%3===0?"major":""}" style="left:${te(d*60)}">
                        ${d%3===0&&d<24?l`<span class="tick-label">${String(d).padStart(2,"0")}</span>`:c}
                      </span>`)}
                  </div>
                  ${e.map(d=>this._renderGroup(d,s,o))}
                </div>
              `:l`<div class="empty">No Light Groups yet. Create one from the Light Groups list.</div>`}
        </div>

        ${this._renderSelection(s)}
      </div>
    `}_renderGroup(e,t,s){const n=pe(e,t),a=this.status[e.id],r=this._evals[e.id],o=this._issues[e.id]??[],d=new Set(o.filter(x).flatMap(u=>u.keyframe_ids??[])),h=!!this._drafts[e.id],p=!!a&&(a.manual_hold.group||a.manual_hold.lights.length>0);return l`
      <div class="name-col">
        <button class="group-name" @click=${()=>b(this,"open-group",e.id)} title="Open “${e.name}”">
          <span class="ellipsis">${e.name}</span>${v(Dt,16)}
        </button>
        <div class="row tight">
          ${h?l`<span class="badge warn">Unsaved</span>`:c}
          ${a?l`<span class="badge ${a.is_on?"on":""}">${a.is_on?"On":"Off"}</span>
                ${a.paused?l`<span class="badge">Paused</span>`:c}
                ${p?l`<span class="badge warn">Manual Hold</span>`:c}
                ${a.previewing?l`<span class="badge primary">Previewing</span>`:c}`:c}
        </div>
        <div class="muted small ellipsis">${n?n.name:"No Timeline for this day"}</div>
      </div>
      <div class="row-track">
        <div class="lane" role="group" aria-label="${e.name} keyframes">
          ${Array.from({length:9},(u,_)=>_*3).map(u=>l`<span class="grid-line" style="left:${te(u*60)}"></span>`)}
          ${r?.keyframes.map(u=>{const _=N(u.span.earliest),f=N(u.span.latest);if(_===null||f===null||_===f)return c;const T=`span ${d.has(u.keyframe_id)?"error":""}`;return _<=f?l`<span class=${T} style="left:${te(_)};width:${te(f-_)}"></span>`:l`<span class=${T} style="left:${te(_)};width:${te(k-_)}"></span>
                  <span class=${T} style="left:0;width:${te(f)}"></span>`})}
          ${n?.keyframes.map(u=>this._renderMarker(e,u,d))}
          ${s?l`<span class="now" style="left:${te(this._nowMinute)}"></span>`:c}
        </div>
        <div class="strips">
          ${e.lights.map(u=>this._renderStrip(e.id,u))}
          ${s?l`<span class="now" style="left:${te(this._nowMinute)}"></span>`:c}
        </div>
        ${this._evalFailed[e.id]?l`<div class="muted small">Can’t show this day: fix the issues in this Light Group.</div>`:c}
        ${o.filter(x).map(u=>l`<div class="issue error">${v(Y,16)}<span>${u.message}</span></div>`)}
      </div>
    `}_renderMarker(e,t,s){const n=this._minuteOf(e.id,t);if(n===null)return c;const a=this._isSelected(e.id,t.id),r=Ee(e,t.scene_id),o=J(n),d=a&&this._dragDelta!==null,h=["marker",t.kind,a?"selected":"",s.has(t.id)?"error":"",d?"dragging":""].join(" "),p=t.kind==="solar"?Le(t):"";return l`<div
      class=${h}
      style="left:${te(n)}"
      tabindex="0"
      role="slider"
      aria-label="${e.name}: ${r}${a?" (selected)":""}"
      aria-valuemin="0"
      aria-valuemax=${k-1}
      aria-valuenow=${n}
      aria-valuetext="${o}, ${r}${p?`, ${p}`:""}"
      title="${r} — ${t.kind==="solar"?`${p} \u2192 ${o}`:o}"
      @pointerdown=${u=>this._onMarkerDown(u,e.id,t)}
      @pointermove=${this._onMarkerMove}
      @pointerup=${this._onMarkerUp}
      @pointercancel=${this._onMarkerUp}
      @keydown=${u=>this._onMarkerKey(u,e.id,t)}
      @focus=${()=>this._onMarkerFocus(e.id,t)}
    >
      <span class="stem"></span>
      <span class="head">
        ${t.kind==="solar"?l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="5" fill="currentColor"/><g stroke="currentColor" stroke-width="2" stroke-linecap="round"><path d="M12 2v2M12 20v2M2 12h2M20 12h2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></g></svg>`:l`<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="8.5" fill="none" stroke="currentColor" stroke-width="2.2"/><path d="M12 7v5.2l3.4 2" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"/></svg>`}
      </span>
      <span class="mtime">${o}</span>
    </div>`}_renderStrip(e,t){const s=this.lights.find(r=>r.entity_id===t)?.name??t,n=this._evals[e]?.samples??[];let a="transparent";if(n.length){const r=n.length>1?n[1].minute-n[0].minute:k;a=`linear-gradient(90deg, ${n.map(o=>{const d=o.lights[t];return`${d?oe(d.display_rgb):"transparent"} ${((o.minute+r/2)/k*100).toFixed(3)}%`}).join(", ")})`}return l`<div class="strip" style="background:${a}" title=${s}></div>`}_renderSelection(e){const t=this._visibleSelection;if(t.length>1)return l`<kl-bulk-edit-panel
        .hass=${this.hass}
        .groups=${this._groupMap}
        .selection=${t}
        .lights=${this.lights}
        .minuteOf=${this._baseMinute}
        .report=${this._lastApply?.rows??null}
        @bulk-apply=${this._onBulkApply}
        @bulk-undo=${this._undo}
        @select-matching=${this._selectMatching}
        @clear-selection=${()=>this._selection=[]}
        @toggle-keyframe=${_=>this._toggle(_.detail)}
      ></kl-bulk-edit-panel>`;const s=t[0],n=s?this._drafts[s.groupId]??this.config.groups[s.groupId]:void 0,a=n?pe(n,e):void 0,r=a?.keyframes.find(_=>_.id===s?.keyframeId);if(!s||!n||!r)return this._lastApply?l`<div class="card selection">${this._renderUndoRow()}</div>`:c;const o=this._minuteOf(n.id,r),d=this.config.groups[n.id],h=d?pe(d,e)?.keyframes.find(_=>_.id===r.id):void 0,p=!!h&&JSON.stringify(h)!==JSON.stringify(r),u=r.transition;return l`<div class="card selection">
      <div class="row">
        <span class="kind ${r.kind}">${r.kind==="clock"?"Clock Keyframe":"Solar Keyframe"}</span>
        <strong>${Ee(n,r.scene_id)}</strong>
        <span class="muted">in ${n.name} · ${a.name}</span>
        <span class="spacer"></span>
        <button class="btn" @click=${this._selectMatching} title="Add keyframes in other Light Groups with the same Anchor">
          Select matching
        </button>
        <button class="btn" @click=${()=>b(this,"open-group",n.id)}>Open Light Group</button>
      </div>
      <div class="row muted small">
        <span>${o===null?"--:--":J(o)} on ${Ae(e)}</span>
        ${r.kind==="solar"?l`<span>· ${Le(r)}</span>
              <span>· Compression ${r.sun?.compression??100} %</span>`:c}
        <span>· ${u.kind==="fade"?`Fade ${u.fade_minutes} min`:"Blend"}</span>
        ${r.auto_on?l`<span>· Auto On</span>`:c}
        ${p&&h?l`<span class="badge warn"
              >Moved from ${h.kind==="clock"?h.clock_time:`offset${hs(h.sun?.offset_minutes??0)||" 0 min"}`}</span
            >`:c}
      </div>
      ${r.kind==="solar"?this._renderSolarNote(n.id,r,o):c}
      ${this._lastApply?this._renderUndoRow():c}
    </div>`}_renderUndoRow(){return l`<div class="row small">
      <span class="muted">The last bulk change can still be undone.</span>
      <button class="btn" @click=${this._undo}>Undo last change</button>
    </div>`}_renderSolarNote(e,t,s){const n=this._evals[e]?.keyframes.find(o=>o.keyframe_id===t.id),a=t.sun?.clamp,r=s!==null&&!!a&&[a.earliest,a.latest].some(o=>o!==null&&N(o)===s);return l`<div class="muted small">
      Dragging a Solar Keyframe changes its offset from the Sun Event, so it keeps following the sun on other days.
      ${r?l`<strong>It is held by its Clamp Window (${oa(a.earliest,a.latest)}) on this date</strong>;
            widen the Clamp Window in the Light Group to move it further.`:c}
      ${n?.pinned?l`<strong>It is pinned next to a neighbouring keyframe on this date.</strong>`:c}
    </div>`}};hi.styles=[K,E`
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
        user-select: none;
        -webkit-user-select: none;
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
    `];let A=hi;O([g({attribute:!1})],A.prototype,"hass"),O([g({attribute:!1})],A.prototype,"config"),O([g({attribute:!1})],A.prototype,"lights"),O([g({attribute:!1})],A.prototype,"status"),O([g({attribute:!1})],A.prototype,"location"),O([g({type:Boolean,reflect:!0})],A.prototype,"narrow"),O([m()],A.prototype,"_date"),O([m()],A.prototype,"_today"),O([m()],A.prototype,"_nowMinute"),O([m()],A.prototype,"_drafts"),O([m()],A.prototype,"_evals"),O([m()],A.prototype,"_evalFailed"),O([m()],A.prototype,"_issues"),O([m()],A.prototype,"_selection"),O([m()],A.prototype,"_dragDelta"),O([m()],A.prototype,"_lastApply"),O([m()],A.prototype,"_saving"),O([m()],A.prototype,"_optimistic"),R("kl-house-view",A);var la=Object.defineProperty,M=(i,e,t,s)=>{for(var n=void 0,a=i.length-1,r;a>=0;a--)(r=i[a])&&(n=r(e,t,n)||n);return n&&la(e,t,n),n};const pi=class extends I{constructor(){super(),this.narrow=!1,this._lights=[],this._status={},this._view={name:"groups"},this._original="",this._editEpoch=0,this._holdReleaseInvalid=!1,this._isNew=!1,this._issues=[],this._validating=!1,this._saving=!1,this._toasts=[],this._validateSeq=0,this._toastSeq=0,this._validateSoon=Ce(()=>{this._validate()},400),this._back=()=>this._view.name==="house"?this._leaveHouse(()=>this._toList()):this._guard(()=>this._toList()),this._openHouse=()=>{this._view={name:"house"}},this._discard=async()=>{!this._draft||!await this._ask({heading:"Discard changes?",message:this._isNew?"This new Light Group will not be created.":"The Light Group goes back to its saved state.",confirmLabel:"Discard",danger:!0})||(this._isNew?this._toList():(this._draft=JSON.parse(this._original),this._holdReleaseInvalid=!1,this._editEpoch++,this._validateSoon()))},this._save=async()=>{if(!this.hass||!this._draft||this._saving)return;this._saving=!0;const e=Ve(this._draft);try{const t=await ls(this.hass,e);if(this._issues=t.issues??[],t.saved)this._original=JSON.stringify(e),this._isNew=!1,this._showToast({message:`Saved \u201C${e.name}\u201D`,kind:"info"}),await this._load();else{const s=this._issues.filter(x).length;this._showToast({message:`Not saved: ${s} error${s===1?"":"s"} to fix`,kind:"error"})}}catch(t){this._showToast({message:`Save failed: ${U(t)}`,kind:"error"})}finally{this._saving=!1}},this._toggleMenu=()=>{this.dispatchEvent(new Event("hass-toggle-menu",{bubbles:!0,composed:!0}))},this.addEventListener("kl-confirm",e=>this._onConfirmRequest(e)),this.addEventListener("kl-toast",e=>this._showToast(e.detail)),this.addEventListener("kl-release-hold",e=>{this._releaseHold(e)}),this.addEventListener("kl-select-timeline",e=>{this._selectTimeline(e)})}connectedCallback(){super.connectedCallback(),this._loadedFor&&this.hass&&!this._unsubStatus&&this._subscribe()}disconnectedCallback(){super.disconnectedCallback(),this._unsubscribe(),this._validateSoon.cancel()}willUpdate(e){e.has("hass")&&this.hass&&this.hass.connection!==this._loadedFor&&(this._loadedFor=this.hass.connection,this._unsubscribe(),this._subscribe(),this._load())}get _dirty(){return!!this._draft&&(this._isNew||JSON.stringify(this._draft)!==this._original)}get _houseDirty(){return this._view.name==="house"&&!!this.renderRoot?.querySelector("kl-house-view")?.dirty}async _leaveHouse(e){this._houseDirty&&!await this._ask({heading:"Discard unsaved changes?",message:"Keyframes you moved in the house overview have not been saved.",confirmLabel:"Discard",cancelLabel:"Keep editing",danger:!0})||e()}async _load(){if(this.hass)try{const[e,t]=await Promise.all([Ui(this.hass),Vi(this.hass)]);this._config=e.config,this._location=e.location,this._lights=t.lights,this._loadError=void 0}catch(e){const t=rt(e);this._loadError=t==="unauthorized"?"Only administrators can edit Keyframe Lights.":t==="not_loaded"?"The Keyframe Lights integration isn\u2019t loaded. Check Settings \u2192 Devices & services.":U(e)}}_subscribe(){!this.hass||!this.isConnected||(this._unsubStatus=Bi(this.hass,e=>{this._status=e.status??{}}),this._unsubStatus.catch(()=>{this._unsubStatus=void 0}))}_unsubscribe(){const e=this._unsubStatus;this._unsubStatus=void 0,e?.then(t=>t()).catch(()=>{})}async _validate(){if(!this.hass||!this._draft)return;const e=++this._validateSeq;this._validating=!0;try{const t=await os(this.hass,this._draft);e===this._validateSeq&&(this._issues=t.issues??[])}catch(t){e===this._validateSeq&&(this._issues=[],this._showToast({message:`Validation failed: ${U(t)}`,kind:"error"}))}finally{e===this._validateSeq&&(this._validating=!1)}}async _selectTimeline(e){e.stopPropagation();const{groupId:t,timelineId:s,turnOn:n}=e.detail;if(!this.hass)return;const a=this._config?.groups[t],r=a?.name??"the Light Group";try{await Wi(this.hass,t,s,n);const o=s?a?.timelines[s]:void 0;this._showToast({message:s?`${r}: \u201C${o?.name||"Unnamed Timeline"}\u201D selected`:`${r}: back to Automatic (weekday Timelines)`,kind:"info"})}catch(o){const d=rt(o);this._showToast({message:d==="not_found"?"That Timeline is not saved (any more). Save the Light Group and try again.":d==="unknown_command"?"Selecting a Timeline needs a newer Keyframe Lights. Update the integration and restart Home Assistant.":`Selecting the Timeline failed: ${U(o)}`,kind:"error"})}}async _releaseHold(e){e.stopPropagation();const{groupId:t,entityId:s}=e.detail;if(!this.hass)return;const n=this._config?.groups[t]?.name??"the Light Group",a=s?this._lights.find(r=>r.entity_id===s)?.name??s:void 0;try{await Zi(this.hass,t,s),this._showToast({message:a?`Released ${a}: back on the Timeline`:`Released ${n}: back on the Timeline`,kind:"info"})}catch(r){const o=rt(r);this._showToast({message:o==="not_found"?"Nothing to release: the Manual Hold has already ended.":o==="unknown_command"?"Release needs a newer Keyframe Lights. Adjust the Group Light to end the Manual Hold.":`Release failed: ${U(r)}`,kind:o==="not_found"?"info":"error"})}}async _guard(e){this._dirty&&!await this._ask({heading:"Discard unsaved changes?",message:`Your changes to \u201C${this._draft?.name}\u201D have not been saved.`,confirmLabel:"Discard",cancelLabel:"Keep editing",danger:!0})||e()}_openGroup(e,t=!1){this._draft=Ve(e),this._original=JSON.stringify(e),this._isNew=t,this._issues=[],this._holdReleaseInvalid=!1,this._editEpoch++,this._view={name:"group"},this._validateSoon()}_toList(){this._validateSoon.cancel(),this._validateSeq++,this._draft=void 0,this._isNew=!1,this._issues=[],this._holdReleaseInvalid=!1,this._view={name:"groups"}}async _deleteGroup(e){const t=this._config?.groups[e]??(this._draft?.id===e?this._draft:void 0);if(!t||!this.hass||!await this._ask({heading:`Delete \u201C${t.name}\u201D?`,message:"Its Scenes and Timelines are removed and its lights are no longer driven. This cannot be undone.",confirmLabel:"Delete",danger:!0}))return;const s=!!this._config?.groups[e];try{s&&await Gi(this.hass,e),this._draft?.id===e&&this._toList(),this._showToast({message:`Deleted \u201C${t.name}\u201D`,kind:"info"}),await this._load()}catch(n){this._showToast({message:`Delete failed: ${U(n)}`,kind:"error"})}}_ask(e){return new Promise(t=>this._onConfirmRequest(new CustomEvent("kl-confirm",{detail:{...e,resolve:t}})))}_onConfirmRequest(e){e.stopPropagation(),this._confirm?.resolve(!1),this._confirmReturnFocus=this._deepActiveElement(),this._confirm=e.detail,this.updateComplete.then(()=>{this.renderRoot.querySelector(".dialog [data-autofocus]")?.focus()})}_closeConfirm(e){const t=this._confirm;this._confirm=void 0,t?.resolve(e);const s=this._confirmReturnFocus;this._confirmReturnFocus=void 0,s?.isConnected&&s.focus()}_deepActiveElement(){let e=document.activeElement;for(;e?.shadowRoot?.activeElement;)e=e.shadowRoot.activeElement;return e}_onDialogKey(e){if(e.key==="Escape")e.preventDefault(),this._closeConfirm(!1);else if(e.key==="Tab"){const t=[...this.renderRoot.querySelectorAll(".dialog button")];if(!t.length)return;const s=t.indexOf(this.renderRoot.querySelector(".dialog button:focus")),n=e.shiftKey?s<=0?t.length-1:s-1:(s+1)%t.length;e.preventDefault(),t[n].focus()}}_showToast(e){const t={...e,id:++this._toastSeq};this._toasts=[...this._toasts,t].slice(-3),window.setTimeout(()=>{this._toasts=this._toasts.filter(s=>s.id!==t.id)},e.kind==="error"?6e3:3e3)}render(){const e=this._view.name==="group"&&this._draft,t=this._view.name==="house",s=this._issues.filter(x).length,n=!this._dirty||this._saving||Nt(this._issues)||this._holdReleaseInvalid;return l`
      <div class="layout">
        <header class="toolbar">
          ${this.narrow?l`<button class="icon-btn" @click=${this._toggleMenu} aria-label="Open sidebar" title="Sidebar">
                ${v(nn)}
              </button>`:c}
          ${e||t?l`<button class="icon-btn" @click=${this._back} aria-label="Back to Light Groups" title="Back">
                ${v(an)}
              </button>`:c}
          <h1 class="title">
            ${e?this._draft.name||"Unnamed Light Group":t?"Whole house":this.panel?.title||"Keyframe Lights"}
            ${e&&this._dirty?l`<span class="dirty" title="Unsaved changes">● <span>Unsaved</span></span>`:c}
          </h1>
          ${e?l`
                <button class="btn tb" @click=${this._discard} ?disabled=${!this._dirty||this._saving}>Discard</button>
                <button
                  class="btn tb primary"
                  @click=${this._save}
                  ?disabled=${n}
                  title=${s?`Fix ${s} error${s===1?"":"s"} to save`:this._holdReleaseInvalid?"Fix Back to the Timeline after to save":this._dirty?"Save":"No changes"}
                >
                  ${this._saving?"Saving\u2026":"Save"}
                </button>
              `:c}
          ${!e&&!t&&this._config&&Object.keys(this._config.groups).length?l`<button class="btn tb" @click=${this._openHouse} title="All Light Groups on one timeline">
                ${v(dn,18)}<span class="tb-label">Whole house</span>
              </button>`:c}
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
      </div></div>`:!this._config||!this._location?l`<div class="wrap"><div class="empty">Loading…</div></div>`:this._view.name==="group"&&this._draft?zi(this._editEpoch,l`<kl-group-editor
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
        @hold-release-invalid=${e=>this._holdReleaseInvalid=e.detail}
        @delete-group=${()=>this._deleteGroup(this._draft.id)}
      ></kl-group-editor>`):this._view.name==="house"?l`<kl-house-view
        class="wrap"
        .hass=${this.hass}
        .config=${this._config}
        .lights=${this._lights}
        .status=${this._status}
        .location=${this._location}
        .narrow=${this.narrow}
        @open-group=${e=>this._leaveHouse(()=>{const t=this._config?.groups[e.detail];t&&this._openGroup(t)})}
        @config-saved=${()=>this._load()}
      ></kl-house-view>`:l`<kl-groups-view
      class="wrap"
      .config=${this._config}
      .lights=${this._lights}
      .status=${this._status}
      .timeZone=${this._location?.time_zone}
      @open-group=${e=>{const t=this._config?.groups[e.detail];t&&this._openGroup(t)}}
      @create-group=${()=>this._openGroup(sn(this._uniqueName()),!0)}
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
    `}};pi.styles=[K,E`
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
    `];let w=pi;M([g({attribute:!1})],w.prototype,"hass"),M([g({type:Boolean,reflect:!0})],w.prototype,"narrow"),M([g({attribute:!1})],w.prototype,"route"),M([g({attribute:!1})],w.prototype,"panel"),M([m()],w.prototype,"_config"),M([m()],w.prototype,"_location"),M([m()],w.prototype,"_lights"),M([m()],w.prototype,"_status"),M([m()],w.prototype,"_loadError"),M([m()],w.prototype,"_view"),M([m()],w.prototype,"_draft"),M([m()],w.prototype,"_original"),M([m()],w.prototype,"_editEpoch"),M([m()],w.prototype,"_holdReleaseInvalid"),M([m()],w.prototype,"_isNew"),M([m()],w.prototype,"_issues"),M([m()],w.prototype,"_validating"),M([m()],w.prototype,"_saving"),M([m()],w.prototype,"_confirm"),M([m()],w.prototype,"_toasts"),R("keyframe-lights-panel",w);export{w as KeyframeLightsPanel};
