const __vite__mapDeps=(i,m=__vite__mapDeps,d=(m.f||(m.f=["assets/chunks/VPLocalSearchBox.MSjV3z-n.js","assets/chunks/framework.Bkl9zdtf.js","assets/chunks/array-field.CJLtCqS-.js","assets/chunks/getFieldProps.KA_VaEBB.js","assets/chunks/index.77FhfHBb.js","assets/chunks/ArrayField.BsMnqOoq.js","assets/chunks/Space.vue_vue_type_script_setup_true_lang.B-iUta1Q.js","assets/chunks/Field.CNbb8g0s.js","assets/chunks/Input.vue_vue_type_script_setup_true_lang.mGhoGJU8.js","assets/chunks/Button.vue_vue_type_script_setup_true_lang.rMrZ8cEu.js","assets/chunks/expression-scope.E76k6D-N.js","assets/chunks/SchemaField.DlWrdqJF.js","assets/chunks/onFieldEffects.y_kXk5Ym.js","assets/chunks/ObjectField.BOuymwQy.js","assets/chunks/VoidField.DV9Yo3MR.js","assets/chunks/field.Ce2GZkBj.js","assets/chunks/form-consumer.l2vK41aw.js","assets/chunks/FormConsumer.DETKqbbY.js","assets/chunks/form-provider.CM98Sq4b.js","assets/chunks/object-field.BWIlH5wS.js","assets/chunks/recursion-field-with-component.CjkPrNTC.js","assets/chunks/useFieldSchema.BYMm_P26.js","assets/chunks/recursion-field.CgwMjCaM.js","assets/chunks/schema-field-with-schema.BNZEXqrH.js","assets/chunks/schema-field.C33-doHi.js","assets/chunks/void-field.BBLC4DlZ.js","assets/chunks/use-field-schema.DVlgUP13.js","assets/chunks/use-field.DW88-nkr.js","assets/chunks/use-form-effects.B6MGKEhx.js","assets/chunks/use-form.DlCavbcd.js","assets/chunks/use-parent-form.DdnzD_l2.js","assets/chunks/connect.BkqV6Moc.js","assets/chunks/map-props.BVwDlLFJ.js","assets/chunks/map-read-pretty.DqIQfVH3.js","assets/chunks/observer.adrTM0ZD.js","assets/chunks/demos.DcHqf_QW.js","assets/chunks/default-slot.BT6ZDeJa.js","assets/chunks/events.CidHu77H.js","assets/chunks/named-slot.CHnzFXhY.js","assets/chunks/scoped-slot.Dssppq7l.js"])))=>i.map(i=>d[i]);
import{d as h,c as u,r as c,n as x,o as a,a as G,t as I,b,w as v,T as de,e as f,_ as F,u as Be,i as Me,f as Oe,g as me,h as y,j as d,k as s,l as z,m as se,p as V,q as H,s as X,v as D,x as ve,y as pe,z as He,A as De,F as C,B as E,C as U,D as Q,E as _,G as ye,H as M,I as Pe,J as Z,K as q,L as ee,M as Re,N as $e,O as ie,P as Se,Q as Ve,R as ne,S as je,U as Le,V as T,W as Ie,X as xe,Y as qe,Z as Ue,$ as Ge,a0 as ze,a1 as Je}from"./framework.Bkl9zdtf.js";const We=h({__name:"VPBadge",props:{text:{},type:{default:"tip"}},setup(e){return(n,t)=>(a(),u("span",{class:x(["VPBadge",e.type])},[c(n.$slots,"default",{},()=>[G(I(e.text),1)])],2))}}),Ke={key:0,class:"VPBackdrop"},Ye=h({__name:"VPBackdrop",props:{show:{type:Boolean}},setup(e){return(n,t)=>(a(),b(de,{name:"fade"},{default:v(()=>[e.show?(a(),u("div",Ke)):f("",!0)]),_:1}))}}),Xe=F(Ye,[["__scopeId","data-v-d0e038a7"]]),$=Be;function Qe(e,n){let t,o=!1;return()=>{t&&clearTimeout(t),o?t=setTimeout(e,n):(e(),(o=!0)&&setTimeout(()=>o=!1,n))}}function le(e){return e.startsWith("/")?e:`/${e}`}function fe(e){const{pathname:n,search:t,hash:o,protocol:r}=new URL(e,"http://a.com");if(Me(e)||e.startsWith("#")||!r.startsWith("http")||!Oe(n))return e;const{site:i}=$(),l=n.endsWith("/")||n.endsWith(".html")?e:e.replace(/(?:(^\.+)\/)?.*$/,`$1${n.replace(/(\.md)?$/,i.value.cleanUrls?"":".html")}${t}${o}`);return me(l)}function W({correspondingLink:e=!1}={}){const{site:n,localeIndex:t,page:o,theme:r,hash:i}=$(),l=y(()=>{var p,k;return{label:(p=n.value.locales[t.value])==null?void 0:p.label,link:((k=n.value.locales[t.value])==null?void 0:k.link)||(t.value==="root"?"/":`/${t.value}/`)}});return{localeLinks:y(()=>Object.entries(n.value.locales).flatMap(([p,k])=>l.value.label===k.label?[]:{text:k.label,link:Ze(k.link||(p==="root"?"/":`/${p}/`),r.value.i18nRouting!==!1&&e,o.value.relativePath.slice(l.value.link.length-1),!n.value.cleanUrls)+i.value})),currentLang:l}}function Ze(e,n,t,o){return n?e.replace(/\/$/,"")+le(t.replace(/(^|\/)index\.md$/,"$1").replace(/\.md$/,o?".html":"")):e}const en={class:"NotFound"},nn={class:"code"},tn={class:"title"},on={class:"quote"},rn={class:"action"},an=["href","aria-label"],sn=h({__name:"NotFound",setup(e){const{theme:n}=$(),{currentLang:t}=W();return(o,r)=>{var i,l,m,p,k;return a(),u("div",en,[d("p",nn,I(((i=s(n).notFound)==null?void 0:i.code)??"404"),1),d("h1",tn,I(((l=s(n).notFound)==null?void 0:l.title)??"PAGE NOT FOUND"),1),r[0]||(r[0]=d("div",{class:"divider"},null,-1)),d("blockquote",on,I(((m=s(n).notFound)==null?void 0:m.quote)??"But if you don't change your direction, and if you keep looking, you may end up where you are heading."),1),d("div",rn,[d("a",{class:"link",href:s(me)(s(t).link),"aria-label":((p=s(n).notFound)==null?void 0:p.linkLabel)??"go to home"},I(((k=s(n).notFound)==null?void 0:k.linkText)??"Take me home"),9,an)])])}}}),ln=F(sn,[["__scopeId","data-v-147fdddc"]]);function Te(e,n){if(Array.isArray(e))return K(e);if(e==null)return[];n=le(n);const t=Object.keys(e).sort((r,i)=>i.split("/").length-r.split("/").length).find(r=>n.startsWith(le(r))),o=t?e[t]:[];return Array.isArray(o)?K(o):K(o.items,o.base)}function cn(e){const n=[];let t=0;for(const o in e){const r=e[o];if(r.items){t=n.push(r);continue}n[t]||n.push({items:[]}),n[t].items.push(r)}return n}function un(e){const n=[];function t(o){for(const r of o)r.text&&r.link&&n.push({text:r.text,link:r.link,docFooterText:r.docFooterText}),r.items&&t(r.items)}return t(e),n}function ce(e,n){return Array.isArray(n)?n.some(t=>ce(e,t)):z(e,n.link)?!0:n.items?ce(e,n.items):!1}function K(e,n){return[...e].map(t=>{const o={...t},r=o.base||n;return r&&o.link&&(o.link=r+o.link),o.items&&(o.items=K(o.items,r)),o})}function R(){const{frontmatter:e,page:n,theme:t}=$(),o=se("(min-width: 960px)"),r=V(!1),i=y(()=>{const N=t.value.sidebar,A=n.value.relativePath;return N?Te(N,A):[]}),l=V(i.value);H(i,(N,A)=>{JSON.stringify(N)!==JSON.stringify(A)&&(l.value=i.value)});const m=y(()=>e.value.sidebar!==!1&&l.value.length>0&&e.value.layout!=="home"),p=y(()=>k?e.value.aside==null?t.value.aside==="left":e.value.aside==="left":!1),k=y(()=>e.value.layout==="home"?!1:e.value.aside!=null?!!e.value.aside:t.value.aside!==!1),S=y(()=>m.value&&o.value),g=y(()=>m.value?cn(l.value):[]);function P(){r.value=!0}function L(){r.value=!1}function w(){r.value?L():P()}return{isOpen:r,sidebar:l,sidebarGroups:g,hasSidebar:m,hasAside:k,leftAside:p,isSidebarEnabled:S,open:P,close:L,toggle:w}}function dn(e,n){let t;X(()=>{t=e.value?document.activeElement:void 0}),D(()=>{window.addEventListener("keyup",o)}),ve(()=>{window.removeEventListener("keyup",o)});function o(r){r.key==="Escape"&&e.value&&(n(),t==null||t.focus())}}function mn(e){const{page:n,hash:t}=$(),o=V(!1),r=y(()=>e.value.collapsed!=null),i=y(()=>!!e.value.link),l=V(!1),m=()=>{l.value=z(n.value.relativePath,e.value.link)};H([n,e,t],m),D(m);const p=y(()=>l.value?!0:e.value.items?ce(n.value.relativePath,e.value.items):!1),k=y(()=>!!(e.value.items&&e.value.items.length));X(()=>{o.value=!!(r.value&&e.value.collapsed)}),pe(()=>{(l.value||p.value)&&(o.value=!1)});function S(){r.value&&(o.value=!o.value)}return{collapsed:o,collapsible:r,isLink:i,isActiveLink:l,hasActiveLink:p,hasChildren:k,toggle:S}}function vn(){const{hasSidebar:e}=R(),n=se("(min-width: 960px)"),t=se("(min-width: 1280px)");return{isAsideEnabled:y(()=>!t.value&&!n.value?!1:e.value?t.value:n.value)}}const pn=/\b(?:VPBadge|header-anchor|footnote-ref|ignore-header)\b/,ue=[];function Ce(e){return typeof e.outline=="object"&&!Array.isArray(e.outline)&&e.outline.label||e.outlineTitle||"On this page"}function he(e){const n=[...document.querySelectorAll(".VPDoc :where(h1,h2,h3,h4,h5,h6)")].filter(t=>t.id&&t.hasChildNodes()).map(t=>{const o=Number(t.tagName[1]);return{element:t,title:fn(t),link:"#"+t.id,level:o}});return hn(n,e)}function fn(e){let n="";for(const t of e.childNodes)if(t.nodeType===1){if(pn.test(t.className))continue;n+=t.textContent}else t.nodeType===3&&(n+=t.textContent);return n.trim()}function hn(e,n){if(n===!1)return[];const t=(typeof n=="object"&&!Array.isArray(n)?n.level:n)||2,[o,r]=typeof t=="number"?[t,t]:t==="deep"?[2,6]:t;return gn(e,o,r)}function _n(e,n){const{isAsideEnabled:t}=vn(),o=Qe(i,100);let r=null;D(()=>{requestAnimationFrame(i),window.addEventListener("scroll",o)}),He(()=>{l(location.hash)}),ve(()=>{window.removeEventListener("scroll",o)});function i(){if(!t.value)return;const m=window.scrollY,p=window.innerHeight,k=document.body.offsetHeight,S=Math.abs(m+p-k)<1,g=ue.map(({element:L,link:w})=>({link:w,top:bn(L)})).filter(({top:L})=>!Number.isNaN(L)).sort((L,w)=>L.top-w.top);if(!g.length){l(null);return}if(m<1){l(null);return}if(S){l(g[g.length-1].link);return}let P=null;for(const{link:L,top:w}of g){if(w>m+De()+4)break;P=L}l(P)}function l(m){r&&r.classList.remove("active"),m==null?r=null:r=e.value.querySelector(`a[href="${decodeURIComponent(m)}"]`);const p=r;p?(p.classList.add("active"),n.value.style.top=p.offsetTop+39+"px",n.value.style.opacity="1"):(n.value.style.top="33px",n.value.style.opacity="0")}}function bn(e){let n=0;for(;e!==document.body;){if(e===null)return NaN;n+=e.offsetTop,e=e.offsetParent}return n}function gn(e,n,t){ue.length=0;const o=[],r=[];return e.forEach(i=>{const l={...i,children:[]};let m=r[r.length-1];for(;m&&m.level>=l.level;)r.pop(),m=r[r.length-1];if(l.element.classList.contains("ignore-header")||m&&"shouldIgnore"in m){r.push({level:l.level,shouldIgnore:!0});return}l.level>t||l.level<n||(ue.push({element:l.element,link:l.link}),m?m.children.push(l):o.push(l),r.push(l))}),o}const kn=["href","title"],Fn=h({__name:"VPDocOutlineItem",props:{headers:{},root:{type:Boolean}},setup(e){function n({target:t}){const o=t.href.split("#")[1],r=document.getElementById(decodeURIComponent(o));r==null||r.focus({preventScroll:!0})}return(t,o)=>{const r=U("VPDocOutlineItem",!0);return a(),u("ul",{class:x(["VPDocOutlineItem",e.root?"root":"nested"])},[(a(!0),u(C,null,E(e.headers,({children:i,link:l,title:m})=>(a(),u("li",null,[d("a",{class:"outline-link",href:l,onClick:n,title:m},I(m),9,kn),i!=null&&i.length?(a(),b(r,{key:0,headers:i},null,8,["headers"])):f("",!0)]))),256))],2)}}}),we=F(Fn,[["__scopeId","data-v-3e4be328"]]),yn={class:"content"},Pn={"aria-level":"2",class:"outline-title",id:"doc-outline-aria-label",role:"heading"},$n=h({__name:"VPDocAsideOutline",setup(e){const{frontmatter:n,theme:t}=$(),o=ye([]);Q(()=>{o.value=he(n.value.outline??t.value.outline)});const r=V(),i=V();return _n(r,i),(l,m)=>(a(),u("nav",{"aria-labelledby":"doc-outline-aria-label",class:x(["VPDocAsideOutline",{"has-outline":o.value.length>0}]),ref_key:"container",ref:r},[d("div",yn,[d("div",{class:"outline-marker",ref_key:"marker",ref:i},null,512),d("div",Pn,I(s(Ce)(s(t))),1),_(we,{headers:o.value,root:!0},null,8,["headers"])])],2))}}),Sn=F($n,[["__scopeId","data-v-ebda9744"]]),Vn={class:"VPDocAsideCarbonAds"},Ln=h({__name:"VPDocAsideCarbonAds",props:{carbonAds:{}},setup(e){const n=()=>null;return(t,o)=>(a(),u("div",Vn,[_(s(n),{"carbon-ads":e.carbonAds},null,8,["carbon-ads"])]))}}),In={class:"VPDocAside"},xn=h({__name:"VPDocAside",setup(e){const{theme:n}=$();return(t,o)=>(a(),u("div",In,[c(t.$slots,"aside-top",{},void 0,!0),c(t.$slots,"aside-outline-before",{},void 0,!0),_(Sn),c(t.$slots,"aside-outline-after",{},void 0,!0),o[0]||(o[0]=d("div",{class:"spacer"},null,-1)),c(t.$slots,"aside-ads-before",{},void 0,!0),s(n).carbonAds?(a(),b(Ln,{key:0,"carbon-ads":s(n).carbonAds},null,8,["carbon-ads"])):f("",!0),c(t.$slots,"aside-ads-after",{},void 0,!0),c(t.$slots,"aside-bottom",{},void 0,!0)]))}}),Tn=F(xn,[["__scopeId","data-v-30319954"]]);function Cn(){const{theme:e,page:n}=$();return y(()=>{const{text:t="Edit this page",pattern:o=""}=e.value.editLink||{};let r;return typeof o=="function"?r=o(n.value):r=o.replace(/:path/g,n.value.filePath),{url:r,text:t}})}function wn(){const{page:e,theme:n,frontmatter:t}=$();return y(()=>{var k,S,g,P,L,w,N,A;const o=Te(n.value.sidebar,e.value.relativePath),r=un(o),i=Nn(r,B=>B.link.replace(/[?#].*$/,"")),l=i.findIndex(B=>z(e.value.relativePath,B.link)),m=((k=n.value.docFooter)==null?void 0:k.prev)===!1&&!t.value.prev||t.value.prev===!1,p=((S=n.value.docFooter)==null?void 0:S.next)===!1&&!t.value.next||t.value.next===!1;return{prev:m?void 0:{text:(typeof t.value.prev=="string"?t.value.prev:typeof t.value.prev=="object"?t.value.prev.text:void 0)??((g=i[l-1])==null?void 0:g.docFooterText)??((P=i[l-1])==null?void 0:P.text),link:(typeof t.value.prev=="object"?t.value.prev.link:void 0)??((L=i[l-1])==null?void 0:L.link)},next:p?void 0:{text:(typeof t.value.next=="string"?t.value.next:typeof t.value.next=="object"?t.value.next.text:void 0)??((w=i[l+1])==null?void 0:w.docFooterText)??((N=i[l+1])==null?void 0:N.text),link:(typeof t.value.next=="object"?t.value.next.link:void 0)??((A=i[l+1])==null?void 0:A.link)}}})}function Nn(e,n){const t=new Set;return e.filter(o=>{const r=n(o);return t.has(r)?!1:t.add(r)})}const O=h({__name:"VPLink",props:{tag:{},href:{},noIcon:{type:Boolean},target:{},rel:{}},setup(e){const n=e,t=y(()=>n.tag??(n.href?"a":"span")),o=y(()=>n.href&&Pe.test(n.href)||n.target==="_blank");return(r,i)=>(a(),b(M(t.value),{class:x(["VPLink",{link:e.href,"vp-external-link-icon":o.value,"no-icon":e.noIcon}]),href:e.href?s(fe)(e.href):void 0,target:e.target??(o.value?"_blank":void 0),rel:e.rel??(o.value?"noreferrer":void 0)},{default:v(()=>[c(r.$slots,"default")]),_:3},8,["class","href","target","rel"]))}}),En={class:"VPLastUpdated"},An=["datetime"],Bn=h({__name:"VPDocFooterLastUpdated",setup(e){const{theme:n,page:t,lang:o}=$(),r=y(()=>new Date(t.value.lastUpdated)),i=y(()=>r.value.toISOString()),l=V("");return D(()=>{X(()=>{var m,p,k;l.value=new Intl.DateTimeFormat((p=(m=n.value.lastUpdated)==null?void 0:m.formatOptions)!=null&&p.forceLocale?o.value:void 0,((k=n.value.lastUpdated)==null?void 0:k.formatOptions)??{dateStyle:"short",timeStyle:"short"}).format(r.value)})}),(m,p)=>{var k;return a(),u("p",En,[G(I(((k=s(n).lastUpdated)==null?void 0:k.text)||s(n).lastUpdatedText||"Last updated")+": ",1),d("time",{datetime:i.value},I(l.value),9,An)])}}}),Mn=F(Bn,[["__scopeId","data-v-5b84cca4"]]),On={key:0,class:"VPDocFooter"},Hn={key:0,class:"edit-info"},Dn={key:0,class:"edit-link"},Rn={key:1,class:"last-updated"},jn={key:1,class:"prev-next","aria-labelledby":"doc-footer-aria-label"},qn={class:"pager"},Un=["innerHTML"],Gn=["innerHTML"],zn={class:"pager"},Jn=["innerHTML"],Wn=["innerHTML"],Kn=h({__name:"VPDocFooter",setup(e){const{theme:n,page:t,frontmatter:o}=$(),r=Cn(),i=wn(),l=y(()=>n.value.editLink&&o.value.editLink!==!1),m=y(()=>t.value.lastUpdated),p=y(()=>l.value||m.value||i.value.prev||i.value.next);return(k,S)=>{var g,P,L,w;return p.value?(a(),u("footer",On,[c(k.$slots,"doc-footer-before",{},void 0,!0),l.value||m.value?(a(),u("div",Hn,[l.value?(a(),u("div",Dn,[_(O,{class:"edit-link-button",href:s(r).url,"no-icon":!0},{default:v(()=>[S[0]||(S[0]=d("span",{class:"vpi-square-pen edit-link-icon"},null,-1)),G(" "+I(s(r).text),1)]),_:1},8,["href"])])):f("",!0),m.value?(a(),u("div",Rn,[_(Mn)])):f("",!0)])):f("",!0),(g=s(i).prev)!=null&&g.link||(P=s(i).next)!=null&&P.link?(a(),u("nav",jn,[S[1]||(S[1]=d("span",{class:"visually-hidden",id:"doc-footer-aria-label"},"Pager",-1)),d("div",qn,[(L=s(i).prev)!=null&&L.link?(a(),b(O,{key:0,class:"pager-link prev",href:s(i).prev.link},{default:v(()=>{var N;return[d("span",{class:"desc",innerHTML:((N=s(n).docFooter)==null?void 0:N.prev)||"Previous page"},null,8,Un),d("span",{class:"title",innerHTML:s(i).prev.text},null,8,Gn)]}),_:1},8,["href"])):f("",!0)]),d("div",zn,[(w=s(i).next)!=null&&w.link?(a(),b(O,{key:0,class:"pager-link next",href:s(i).next.link},{default:v(()=>{var N;return[d("span",{class:"desc",innerHTML:((N=s(n).docFooter)==null?void 0:N.next)||"Next page"},null,8,Jn),d("span",{class:"title",innerHTML:s(i).next.text},null,8,Wn)]}),_:1},8,["href"])):f("",!0)])])):f("",!0)])):f("",!0)}}}),Yn=F(Kn,[["__scopeId","data-v-f2d9007f"]]),Xn={class:"container"},Qn={class:"aside-container"},Zn={class:"aside-content"},et={class:"content"},nt={class:"content-container"},tt={class:"main"},ot=h({__name:"VPDoc",setup(e){const{theme:n}=$(),t=Z(),{hasSidebar:o,hasAside:r,leftAside:i}=R(),l=y(()=>t.path.replace(/[./]+/g,"_").replace(/_html$/,""));return(m,p)=>{const k=U("Content");return a(),u("div",{class:x(["VPDoc",{"has-sidebar":s(o),"has-aside":s(r)}])},[c(m.$slots,"doc-top",{},void 0,!0),d("div",Xn,[s(r)?(a(),u("div",{key:0,class:x(["aside",{"left-aside":s(i)}])},[p[0]||(p[0]=d("div",{class:"aside-curtain"},null,-1)),d("div",Qn,[d("div",Zn,[_(Tn,null,{"aside-top":v(()=>[c(m.$slots,"aside-top",{},void 0,!0)]),"aside-bottom":v(()=>[c(m.$slots,"aside-bottom",{},void 0,!0)]),"aside-outline-before":v(()=>[c(m.$slots,"aside-outline-before",{},void 0,!0)]),"aside-outline-after":v(()=>[c(m.$slots,"aside-outline-after",{},void 0,!0)]),"aside-ads-before":v(()=>[c(m.$slots,"aside-ads-before",{},void 0,!0)]),"aside-ads-after":v(()=>[c(m.$slots,"aside-ads-after",{},void 0,!0)]),_:3})])])],2)):f("",!0),d("div",et,[d("div",nt,[c(m.$slots,"doc-before",{},void 0,!0),d("main",tt,[_(k,{class:x(["vp-doc",[l.value,s(n).externalLinkIcon&&"external-link-icon-enabled"]])},null,8,["class"])]),_(Yn,null,{"doc-footer-before":v(()=>[c(m.$slots,"doc-footer-before",{},void 0,!0)]),_:3}),c(m.$slots,"doc-after",{},void 0,!0)])])]),c(m.$slots,"doc-bottom",{},void 0,!0)],2)}}}),rt=F(ot,[["__scopeId","data-v-46da6928"]]),at=h({__name:"VPButton",props:{tag:{},size:{default:"medium"},theme:{default:"brand"},text:{},href:{},target:{},rel:{}},setup(e){const n=e,t=y(()=>n.href&&Pe.test(n.href)),o=y(()=>n.tag||(n.href?"a":"button"));return(r,i)=>(a(),b(M(o.value),{class:x(["VPButton",[e.size,e.theme]]),href:e.href?s(fe)(e.href):void 0,target:n.target??(t.value?"_blank":void 0),rel:n.rel??(t.value?"noreferrer":void 0)},{default:v(()=>[G(I(e.text),1)]),_:1},8,["class","href","target","rel"]))}}),st=F(at,[["__scopeId","data-v-a7e7756c"]]),it=["src","alt"],lt=h({inheritAttrs:!1,__name:"VPImage",props:{image:{},alt:{}},setup(e){return(n,t)=>{const o=U("VPImage",!0);return e.image?(a(),u(C,{key:0},[typeof e.image=="string"||"src"in e.image?(a(),u("img",q({key:0,class:"VPImage"},typeof e.image=="string"?n.$attrs:{...e.image,...n.$attrs},{src:s(me)(typeof e.image=="string"?e.image:e.image.src),alt:e.alt??(typeof e.image=="string"?"":e.image.alt||"")}),null,16,it)):(a(),u(C,{key:1},[_(o,q({class:"dark",image:e.image.dark,alt:e.image.alt},n.$attrs),null,16,["image","alt"]),_(o,q({class:"light",image:e.image.light,alt:e.image.alt},n.$attrs),null,16,["image","alt"])],64))],64)):f("",!0)}}}),Y=F(lt,[["__scopeId","data-v-ef721954"]]),ct={class:"container"},ut={class:"main"},dt={class:"heading"},mt=["innerHTML"],vt=["innerHTML"],pt=["innerHTML"],ft={key:0,class:"actions"},ht={key:0,class:"image"},_t={class:"image-container"},bt=h({__name:"VPHero",props:{name:{},text:{},tagline:{},image:{},actions:{}},setup(e){const n=ee("hero-image-slot-exists");return(t,o)=>(a(),u("div",{class:x(["VPHero",{"has-image":e.image||s(n)}])},[d("div",ct,[d("div",ut,[c(t.$slots,"home-hero-info-before",{},void 0,!0),c(t.$slots,"home-hero-info",{},()=>[d("h1",dt,[e.name?(a(),u("span",{key:0,innerHTML:e.name,class:"name clip"},null,8,mt)):f("",!0),e.text?(a(),u("span",{key:1,innerHTML:e.text,class:"text"},null,8,vt)):f("",!0)]),e.tagline?(a(),u("p",{key:0,innerHTML:e.tagline,class:"tagline"},null,8,pt)):f("",!0)],!0),c(t.$slots,"home-hero-info-after",{},void 0,!0),e.actions?(a(),u("div",ft,[(a(!0),u(C,null,E(e.actions,r=>(a(),u("div",{key:r.link,class:"action"},[_(st,{tag:"a",size:"medium",theme:r.theme,text:r.text,href:r.link,target:r.target,rel:r.rel},null,8,["theme","text","href","target","rel"])]))),128))])):f("",!0),c(t.$slots,"home-hero-actions-after",{},void 0,!0)]),e.image||s(n)?(a(),u("div",ht,[d("div",_t,[o[0]||(o[0]=d("div",{class:"image-bg"},null,-1)),c(t.$slots,"home-hero-image",{},()=>[e.image?(a(),b(Y,{key:0,class:"image-src",image:e.image},null,8,["image"])):f("",!0)],!0)])])):f("",!0)])],2))}}),gt=F(bt,[["__scopeId","data-v-4d89ba30"]]),kt=h({__name:"VPHomeHero",setup(e){const{frontmatter:n}=$();return(t,o)=>s(n).hero?(a(),b(gt,{key:0,class:"VPHomeHero",name:s(n).hero.name,text:s(n).hero.text,tagline:s(n).hero.tagline,image:s(n).hero.image,actions:s(n).hero.actions},{"home-hero-info-before":v(()=>[c(t.$slots,"home-hero-info-before")]),"home-hero-info":v(()=>[c(t.$slots,"home-hero-info")]),"home-hero-info-after":v(()=>[c(t.$slots,"home-hero-info-after")]),"home-hero-actions-after":v(()=>[c(t.$slots,"home-hero-actions-after")]),"home-hero-image":v(()=>[c(t.$slots,"home-hero-image")]),_:3},8,["name","text","tagline","image","actions"])):f("",!0)}}),Ft={class:"box"},yt={key:0,class:"icon"},Pt=["innerHTML"],$t=["innerHTML"],St=["innerHTML"],Vt={key:4,class:"link-text"},Lt={class:"link-text-value"},It=h({__name:"VPFeature",props:{icon:{},title:{},details:{},link:{},linkText:{},rel:{},target:{}},setup(e){return(n,t)=>(a(),b(O,{class:"VPFeature",href:e.link,rel:e.rel,target:e.target,"no-icon":!0,tag:e.link?"a":"div"},{default:v(()=>[d("article",Ft,[typeof e.icon=="object"&&e.icon.wrap?(a(),u("div",yt,[_(Y,{image:e.icon,alt:e.icon.alt,height:e.icon.height||48,width:e.icon.width||48},null,8,["image","alt","height","width"])])):typeof e.icon=="object"?(a(),b(Y,{key:1,image:e.icon,alt:e.icon.alt,height:e.icon.height||48,width:e.icon.width||48},null,8,["image","alt","height","width"])):e.icon?(a(),u("div",{key:2,class:"icon",innerHTML:e.icon},null,8,Pt)):f("",!0),d("h2",{class:"title",innerHTML:e.title},null,8,$t),e.details?(a(),u("p",{key:3,class:"details",innerHTML:e.details},null,8,St)):f("",!0),e.linkText?(a(),u("div",Vt,[d("p",Lt,[G(I(e.linkText)+" ",1),t[0]||(t[0]=d("span",{class:"vpi-arrow-right link-text-icon"},null,-1))])])):f("",!0)])]),_:1},8,["href","rel","target","tag"]))}}),xt=F(It,[["__scopeId","data-v-81940dd8"]]),Tt={key:0,class:"VPFeatures"},Ct={class:"container"},wt={class:"items"},Nt=h({__name:"VPFeatures",props:{features:{}},setup(e){const n=e,t=y(()=>{const o=n.features.length;if(o){if(o===2)return"grid-2";if(o===3)return"grid-3";if(o%3===0)return"grid-6";if(o>3)return"grid-4"}else return});return(o,r)=>e.features?(a(),u("div",Tt,[d("div",Ct,[d("div",wt,[(a(!0),u(C,null,E(e.features,i=>(a(),u("div",{key:i.title,class:x(["item",[t.value]])},[_(xt,{icon:i.icon,title:i.title,details:i.details,link:i.link,"link-text":i.linkText,rel:i.rel,target:i.target},null,8,["icon","title","details","link","link-text","rel","target"])],2))),128))])])])):f("",!0)}}),Et=F(Nt,[["__scopeId","data-v-8f689606"]]),At=h({__name:"VPHomeFeatures",setup(e){const{frontmatter:n}=$();return(t,o)=>s(n).features?(a(),b(Et,{key:0,class:"VPHomeFeatures",features:s(n).features},null,8,["features"])):f("",!0)}}),Bt=h({__name:"VPHomeContent",setup(e){const{width:n}=Re({initialWidth:0,includeScrollbar:!1});return(t,o)=>(a(),u("div",{class:"vp-doc container",style:$e(s(n)?{"--vp-offset":`calc(50% - ${s(n)/2}px)`}:{})},[c(t.$slots,"default",{},void 0,!0)],4))}}),Mt=F(Bt,[["__scopeId","data-v-d16fcaf7"]]),Ot=h({__name:"VPHome",setup(e){const{frontmatter:n,theme:t}=$();return(o,r)=>{const i=U("Content");return a(),u("div",{class:x(["VPHome",{"external-link-icon-enabled":s(t).externalLinkIcon}])},[c(o.$slots,"home-hero-before",{},void 0,!0),_(kt,null,{"home-hero-info-before":v(()=>[c(o.$slots,"home-hero-info-before",{},void 0,!0)]),"home-hero-info":v(()=>[c(o.$slots,"home-hero-info",{},void 0,!0)]),"home-hero-info-after":v(()=>[c(o.$slots,"home-hero-info-after",{},void 0,!0)]),"home-hero-actions-after":v(()=>[c(o.$slots,"home-hero-actions-after",{},void 0,!0)]),"home-hero-image":v(()=>[c(o.$slots,"home-hero-image",{},void 0,!0)]),_:3}),c(o.$slots,"home-hero-after",{},void 0,!0),c(o.$slots,"home-features-before",{},void 0,!0),_(At),c(o.$slots,"home-features-after",{},void 0,!0),s(n).markdownStyles!==!1?(a(),b(Mt,{key:0},{default:v(()=>[_(i)]),_:1})):(a(),b(i,{key:1}))],2)}}}),Ht=F(Ot,[["__scopeId","data-v-b514c3cd"]]),Dt={},Rt={class:"VPPage"};function jt(e,n){const t=U("Content");return a(),u("div",Rt,[c(e.$slots,"page-top"),_(t),c(e.$slots,"page-bottom")])}const qt=F(Dt,[["render",jt]]),Ut=h({__name:"VPContent",setup(e){const{page:n,frontmatter:t}=$(),{hasSidebar:o}=R();return(r,i)=>(a(),u("div",{class:x(["VPContent",{"has-sidebar":s(o),"is-home":s(t).layout==="home"}]),id:"VPContent"},[s(n).isNotFound?c(r.$slots,"not-found",{},()=>[_(ln)],!0,0):s(t).layout==="page"?(a(),b(qt,{key:1},{"page-top":v(()=>[c(r.$slots,"page-top",{},void 0,!0)]),"page-bottom":v(()=>[c(r.$slots,"page-bottom",{},void 0,!0)]),_:3})):s(t).layout==="home"?(a(),b(Ht,{key:2},{"home-hero-before":v(()=>[c(r.$slots,"home-hero-before",{},void 0,!0)]),"home-hero-info-before":v(()=>[c(r.$slots,"home-hero-info-before",{},void 0,!0)]),"home-hero-info":v(()=>[c(r.$slots,"home-hero-info",{},void 0,!0)]),"home-hero-info-after":v(()=>[c(r.$slots,"home-hero-info-after",{},void 0,!0)]),"home-hero-actions-after":v(()=>[c(r.$slots,"home-hero-actions-after",{},void 0,!0)]),"home-hero-image":v(()=>[c(r.$slots,"home-hero-image",{},void 0,!0)]),"home-hero-after":v(()=>[c(r.$slots,"home-hero-after",{},void 0,!0)]),"home-features-before":v(()=>[c(r.$slots,"home-features-before",{},void 0,!0)]),"home-features-after":v(()=>[c(r.$slots,"home-features-after",{},void 0,!0)]),_:3})):s(t).layout&&s(t).layout!=="doc"?(a(),b(M(s(t).layout),{key:3})):(a(),b(rt,{key:4},{"doc-top":v(()=>[c(r.$slots,"doc-top",{},void 0,!0)]),"doc-bottom":v(()=>[c(r.$slots,"doc-bottom",{},void 0,!0)]),"doc-footer-before":v(()=>[c(r.$slots,"doc-footer-before",{},void 0,!0)]),"doc-before":v(()=>[c(r.$slots,"doc-before",{},void 0,!0)]),"doc-after":v(()=>[c(r.$slots,"doc-after",{},void 0,!0)]),"aside-top":v(()=>[c(r.$slots,"aside-top",{},void 0,!0)]),"aside-outline-before":v(()=>[c(r.$slots,"aside-outline-before",{},void 0,!0)]),"aside-outline-after":v(()=>[c(r.$slots,"aside-outline-after",{},void 0,!0)]),"aside-ads-before":v(()=>[c(r.$slots,"aside-ads-before",{},void 0,!0)]),"aside-ads-after":v(()=>[c(r.$slots,"aside-ads-after",{},void 0,!0)]),"aside-bottom":v(()=>[c(r.$slots,"aside-bottom",{},void 0,!0)]),_:3}))],2))}}),Gt=F(Ut,[["__scopeId","data-v-d3a16250"]]),zt={class:"container"},Jt=["innerHTML"],Wt=["innerHTML"],Kt=h({__name:"VPFooter",setup(e){const{theme:n,frontmatter:t}=$(),{hasSidebar:o}=R();return(r,i)=>s(n).footer&&s(t).footer!==!1?(a(),u("footer",{key:0,class:x(["VPFooter",{"has-sidebar":s(o)}])},[d("div",zt,[s(n).footer.message?(a(),u("p",{key:0,class:"message",innerHTML:s(n).footer.message},null,8,Jt)):f("",!0),s(n).footer.copyright?(a(),u("p",{key:1,class:"copyright",innerHTML:s(n).footer.copyright},null,8,Wt)):f("",!0)])],2)):f("",!0)}}),Yt=F(Kt,[["__scopeId","data-v-772e8f7b"]]);function Xt(){const{theme:e,frontmatter:n}=$(),t=ye([]),o=y(()=>t.value.length>0);return Q(()=>{t.value=he(n.value.outline??e.value.outline)}),{headers:t,hasLocalNav:o}}const Qt={class:"menu-text"},Zt={class:"header"},eo={class:"outline"},no=h({__name:"VPLocalNavOutlineDropdown",props:{headers:{},navHeight:{}},setup(e){const n=e,{theme:t}=$(),o=V(!1),r=V(0),i=V(),l=V();function m(g){var P;(P=i.value)!=null&&P.contains(g.target)||(o.value=!1)}H(o,g=>{if(g){document.addEventListener("click",m);return}document.removeEventListener("click",m)}),ie("Escape",()=>{o.value=!1}),Q(()=>{o.value=!1});function p(){o.value=!o.value,r.value=window.innerHeight+Math.min(window.scrollY-n.navHeight,0)}function k(g){g.target.classList.contains("outline-link")&&(l.value&&(l.value.style.transition="none"),Se(()=>{o.value=!1}))}function S(){o.value=!1,window.scrollTo({top:0,left:0,behavior:"smooth"})}return(g,P)=>(a(),u("div",{class:"VPLocalNavOutlineDropdown",style:$e({"--vp-vh":r.value+"px"}),ref_key:"main",ref:i},[e.headers.length>0?(a(),u("button",{key:0,onClick:p,class:x({open:o.value})},[d("span",Qt,I(s(Ce)(s(t))),1),P[0]||(P[0]=d("span",{class:"vpi-chevron-right icon"},null,-1))],2)):(a(),u("button",{key:1,onClick:S},I(s(t).returnToTopLabel||"Return to top"),1)),_(de,{name:"flyout"},{default:v(()=>[o.value?(a(),u("div",{key:0,ref_key:"items",ref:l,class:"items",onClick:k},[d("div",Zt,[d("a",{class:"top-link",href:"#",onClick:S},I(s(t).returnToTopLabel||"Return to top"),1)]),d("div",eo,[_(we,{headers:e.headers},null,8,["headers"])])],512)):f("",!0)]),_:1})],4))}}),to=F(no,[["__scopeId","data-v-899a1e22"]]),oo={class:"container"},ro=["aria-expanded"],ao={class:"menu-text"},so=h({__name:"VPLocalNav",props:{open:{type:Boolean}},emits:["open-menu"],setup(e){const{theme:n,frontmatter:t}=$(),{hasSidebar:o}=R(),{headers:r}=Xt(),{y:i}=Ve(),l=V(0);D(()=>{l.value=parseInt(getComputedStyle(document.documentElement).getPropertyValue("--vp-nav-height"))}),Q(()=>{r.value=he(t.value.outline??n.value.outline)});const m=y(()=>r.value.length===0),p=y(()=>m.value&&!o.value),k=y(()=>({VPLocalNav:!0,"has-sidebar":o.value,empty:m.value,fixed:p.value}));return(S,g)=>s(t).layout!=="home"&&(!p.value||s(i)>=l.value)?(a(),u("div",{key:0,class:x(k.value)},[d("div",oo,[s(o)?(a(),u("button",{key:0,class:"menu","aria-expanded":e.open,"aria-controls":"VPSidebarNav",onClick:g[0]||(g[0]=P=>S.$emit("open-menu"))},[g[1]||(g[1]=d("span",{class:"vpi-align-left menu-icon"},null,-1)),d("span",ao,I(s(n).sidebarMenuLabel||"Menu"),1)],8,ro)):f("",!0),_(to,{headers:s(r),navHeight:l.value},null,8,["headers","navHeight"])])],2)):f("",!0)}}),io=F(so,[["__scopeId","data-v-902dae56"]]);function lo(){const e=V(!1);function n(){e.value=!0,window.addEventListener("resize",r)}function t(){e.value=!1,window.removeEventListener("resize",r)}function o(){e.value?t():n()}function r(){window.outerWidth>=768&&t()}const i=Z();return H(()=>i.path,t),{isScreenOpen:e,openScreen:n,closeScreen:t,toggleScreen:o}}const co={},uo={class:"VPSwitch",type:"button",role:"switch"},mo={class:"check"},vo={key:0,class:"icon"};function po(e,n){return a(),u("button",uo,[d("span",mo,[e.$slots.default?(a(),u("span",vo,[c(e.$slots,"default",{},void 0,!0)])):f("",!0)])])}const fo=F(co,[["render",po],["__scopeId","data-v-60794434"]]),ho=h({__name:"VPSwitchAppearance",setup(e){const{isDark:n,theme:t}=$(),o=ee("toggle-appearance",()=>{n.value=!n.value}),r=V("");return pe(()=>{r.value=n.value?t.value.lightModeSwitchTitle||"Switch to light theme":t.value.darkModeSwitchTitle||"Switch to dark theme"}),(i,l)=>(a(),b(fo,{title:r.value,class:"VPSwitchAppearance","aria-checked":s(n),onClick:s(o)},{default:v(()=>[...l[0]||(l[0]=[d("span",{class:"vpi-sun sun"},null,-1),d("span",{class:"vpi-moon moon"},null,-1)])]),_:1},8,["title","aria-checked","onClick"]))}}),_e=F(ho,[["__scopeId","data-v-6fcd8685"]]),_o={key:0,class:"VPNavBarAppearance"},bo=h({__name:"VPNavBarAppearance",setup(e){const{site:n}=$();return(t,o)=>s(n).appearance&&s(n).appearance!=="force-dark"&&s(n).appearance!=="force-auto"?(a(),u("div",_o,[_(_e)])):f("",!0)}}),go=F(bo,[["__scopeId","data-v-f68f061b"]]),be=V();let Ne=!1,ae=0;function ko(e){const n=V(!1);if(ne){!Ne&&Fo(),ae++;const t=H(be,o=>{var r,i,l;o===e.el.value||(r=e.el.value)!=null&&r.contains(o)?(n.value=!0,(i=e.onFocus)==null||i.call(e)):(n.value=!1,(l=e.onBlur)==null||l.call(e))});ve(()=>{t(),ae--,ae||yo()})}return je(n)}function Fo(){document.addEventListener("focusin",Ee),Ne=!0,be.value=document.activeElement}function yo(){document.removeEventListener("focusin",Ee)}function Ee(){be.value=document.activeElement}const Po={class:"VPMenuLink"},$o=["innerHTML"],So=h({__name:"VPMenuLink",props:{item:{}},setup(e){const{page:n}=$();return(t,o)=>(a(),u("div",Po,[_(O,{class:x({active:s(z)(s(n).relativePath,e.item.activeMatch||e.item.link,!!e.item.activeMatch)}),href:e.item.link,target:e.item.target,rel:e.item.rel,"no-icon":e.item.noIcon},{default:v(()=>[d("span",{innerHTML:e.item.text},null,8,$o)]),_:1},8,["class","href","target","rel","no-icon"])]))}}),te=F(So,[["__scopeId","data-v-a678eb35"]]),Vo={class:"VPMenuGroup"},Lo={key:0,class:"title"},Io=h({__name:"VPMenuGroup",props:{text:{},items:{}},setup(e){return(n,t)=>(a(),u("div",Vo,[e.text?(a(),u("p",Lo,I(e.text),1)):f("",!0),(a(!0),u(C,null,E(e.items,o=>(a(),u(C,null,["link"in o?(a(),b(te,{key:0,item:o},null,8,["item"])):f("",!0)],64))),256))]))}}),xo=F(Io,[["__scopeId","data-v-0ef723fd"]]),To={class:"VPMenu"},Co={key:0,class:"items"},wo=h({__name:"VPMenu",props:{items:{}},setup(e){return(n,t)=>(a(),u("div",To,[e.items?(a(),u("div",Co,[(a(!0),u(C,null,E(e.items,o=>(a(),u(C,{key:JSON.stringify(o)},["link"in o?(a(),b(te,{key:0,item:o},null,8,["item"])):"component"in o?(a(),b(M(o.component),q({key:1,ref_for:!0},o.props),null,16)):(a(),b(xo,{key:2,text:o.text,items:o.items},null,8,["text","items"]))],64))),128))])):f("",!0),c(n.$slots,"default",{},void 0,!0)]))}}),No=F(wo,[["__scopeId","data-v-35fcc4ae"]]),Eo=["aria-expanded","aria-label"],Ao={key:0,class:"text"},Bo=["innerHTML"],Mo={key:1,class:"vpi-more-horizontal icon"},Oo={class:"menu"},Ho=h({__name:"VPFlyout",props:{icon:{},button:{},label:{},items:{}},setup(e){const n=V(!1),t=V();ko({el:t,onBlur:o});function o(){n.value=!1}return(r,i)=>(a(),u("div",{class:"VPFlyout",ref_key:"el",ref:t,onMouseenter:i[1]||(i[1]=l=>n.value=!0),onMouseleave:i[2]||(i[2]=l=>n.value=!1)},[d("button",{type:"button",class:"button","aria-haspopup":"true","aria-expanded":n.value,"aria-label":e.label,onClick:i[0]||(i[0]=l=>n.value=!n.value)},[e.button||e.icon?(a(),u("span",Ao,[e.icon?(a(),u("span",{key:0,class:x([e.icon,"option-icon"])},null,2)):f("",!0),e.button?(a(),u("span",{key:1,innerHTML:e.button},null,8,Bo)):f("",!0),i[3]||(i[3]=d("span",{class:"vpi-chevron-down text-icon"},null,-1))])):(a(),u("span",Mo))],8,Eo),d("div",Oo,[_(No,{items:e.items},{default:v(()=>[c(r.$slots,"default",{},void 0,!0)]),_:3},8,["items"])])],544))}}),ge=F(Ho,[["__scopeId","data-v-1d2b415e"]]),Do=["href","aria-label","innerHTML"],Ro=h({__name:"VPSocialLink",props:{icon:{},link:{},ariaLabel:{}},setup(e){const n=e,t=V();D(async()=>{var i;await Se();const r=(i=t.value)==null?void 0:i.children[0];r instanceof HTMLElement&&r.className.startsWith("vpi-social-")&&(getComputedStyle(r).maskImage||getComputedStyle(r).webkitMaskImage)==="none"&&r.style.setProperty("--icon",`url('https://api.iconify.design/simple-icons/${n.icon}.svg')`)});const o=y(()=>typeof n.icon=="object"?n.icon.svg:`<span class="vpi-social-${n.icon}"></span>`);return(r,i)=>(a(),u("a",{ref_key:"el",ref:t,class:"VPSocialLink no-icon",href:e.link,"aria-label":e.ariaLabel??(typeof e.icon=="string"?e.icon:""),target:"_blank",rel:"noopener",innerHTML:o.value},null,8,Do))}}),jo=F(Ro,[["__scopeId","data-v-07e68b16"]]),qo={class:"VPSocialLinks"},Uo=h({__name:"VPSocialLinks",props:{links:{}},setup(e){return(n,t)=>(a(),u("div",qo,[(a(!0),u(C,null,E(e.links,({link:o,icon:r,ariaLabel:i})=>(a(),b(jo,{key:o,icon:r,link:o,ariaLabel:i},null,8,["icon","link","ariaLabel"]))),128))]))}}),ke=F(Uo,[["__scopeId","data-v-eb5d8fd1"]]),Go={key:0,class:"group translations"},zo={class:"trans-title"},Jo={key:1,class:"group"},Wo={class:"item appearance"},Ko={class:"label"},Yo={class:"appearance-action"},Xo={key:2,class:"group"},Qo={class:"item social-links"},Zo=h({__name:"VPNavBarExtra",setup(e){const{site:n,theme:t}=$(),{localeLinks:o,currentLang:r}=W({correspondingLink:!0}),i=y(()=>o.value.length&&r.value.label||n.value.appearance||t.value.socialLinks);return(l,m)=>i.value?(a(),b(ge,{key:0,class:"VPNavBarExtra",label:"extra navigation"},{default:v(()=>[s(o).length&&s(r).label?(a(),u("div",Go,[d("p",zo,I(s(r).label),1),(a(!0),u(C,null,E(s(o),p=>(a(),b(te,{key:p.link,item:p},null,8,["item"]))),128))])):f("",!0),s(n).appearance&&s(n).appearance!=="force-dark"&&s(n).appearance!=="force-auto"?(a(),u("div",Jo,[d("div",Wo,[d("p",Ko,I(s(t).darkModeSwitchLabel||"Appearance"),1),d("div",Yo,[_(_e)])])])):f("",!0),s(t).socialLinks?(a(),u("div",Xo,[d("div",Qo,[_(ke,{class:"social-links-list",links:s(t).socialLinks},null,8,["links"])])])):f("",!0)]),_:1})):f("",!0)}}),er=F(Zo,[["__scopeId","data-v-0aee1db4"]]),nr=["aria-expanded"],tr=h({__name:"VPNavBarHamburger",props:{active:{type:Boolean}},emits:["click"],setup(e){return(n,t)=>(a(),u("button",{type:"button",class:x(["VPNavBarHamburger",{active:e.active}]),"aria-label":"mobile navigation","aria-expanded":e.active,"aria-controls":"VPNavScreen",onClick:t[0]||(t[0]=o=>n.$emit("click"))},[...t[1]||(t[1]=[d("span",{class:"container"},[d("span",{class:"top"}),d("span",{class:"middle"}),d("span",{class:"bottom"})],-1)])],10,nr))}}),or=F(tr,[["__scopeId","data-v-9b1af946"]]),rr=["innerHTML"],ar=h({__name:"VPNavBarMenuLink",props:{item:{}},setup(e){const{page:n}=$();return(t,o)=>(a(),b(O,{class:x({VPNavBarMenuLink:!0,active:s(z)(s(n).relativePath,e.item.activeMatch||e.item.link,!!e.item.activeMatch)}),href:e.item.link,target:e.item.target,rel:e.item.rel,"no-icon":e.item.noIcon,tabindex:"0"},{default:v(()=>[d("span",{innerHTML:e.item.text},null,8,rr)]),_:1},8,["class","href","target","rel","no-icon"]))}}),sr=F(ar,[["__scopeId","data-v-47a7cf39"]]),ir=h({__name:"VPNavBarMenuGroup",props:{item:{}},setup(e){const n=e,{page:t}=$(),o=i=>"component"in i?!1:"link"in i?z(t.value.relativePath,i.link,!!n.item.activeMatch):i.items.some(o),r=y(()=>o(n.item));return(i,l)=>(a(),b(ge,{class:x({VPNavBarMenuGroup:!0,active:s(z)(s(t).relativePath,e.item.activeMatch,!!e.item.activeMatch)||r.value}),button:e.item.text,items:e.item.items},null,8,["class","button","items"]))}}),lr={key:0,"aria-labelledby":"main-nav-aria-label",class:"VPNavBarMenu"},cr=h({__name:"VPNavBarMenu",setup(e){const{theme:n}=$();return(t,o)=>s(n).nav?(a(),u("nav",lr,[o[0]||(o[0]=d("span",{id:"main-nav-aria-label",class:"visually-hidden"}," Main Navigation ",-1)),(a(!0),u(C,null,E(s(n).nav,r=>(a(),u(C,{key:JSON.stringify(r)},["link"in r?(a(),b(sr,{key:0,item:r},null,8,["item"])):"component"in r?(a(),b(M(r.component),q({key:1,ref_for:!0},r.props),null,16)):(a(),b(ir,{key:2,item:r},null,8,["item"]))],64))),128))])):f("",!0)}}),ur=F(cr,[["__scopeId","data-v-f0546af4"]]);function dr(e){const{localeIndex:n,theme:t}=$();function o(r){var w,N,A;const i=r.split("."),l=(w=t.value.search)==null?void 0:w.options,m=l&&typeof l=="object",p=m&&((A=(N=l.locales)==null?void 0:N[n.value])==null?void 0:A.translations)||null,k=m&&l.translations||null;let S=p,g=k,P=e;const L=i.pop();for(const B of i){let j=null;const J=P==null?void 0:P[B];J&&(j=P=J);const oe=g==null?void 0:g[B];oe&&(j=g=oe);const re=S==null?void 0:S[B];re&&(j=S=re),J||(P=j),oe||(g=j),re||(S=j)}return(S==null?void 0:S[L])??(g==null?void 0:g[L])??(P==null?void 0:P[L])??""}return o}const mr=["aria-label"],vr={class:"DocSearch-Button-Container"},pr={class:"DocSearch-Button-Placeholder"},Fe=h({__name:"VPNavBarSearchButton",setup(e){const t=dr({button:{buttonText:"Search",buttonAriaLabel:"Search"}});return(o,r)=>(a(),u("button",{type:"button",class:"DocSearch DocSearch-Button","aria-label":s(t)("button.buttonAriaLabel")},[d("span",vr,[r[0]||(r[0]=d("span",{class:"vp-icon DocSearch-Search-Icon"},null,-1)),d("span",pr,I(s(t)("button.buttonText")),1)]),r[1]||(r[1]=d("span",{class:"DocSearch-Button-Keys"},[d("kbd",{class:"DocSearch-Button-Key"}),d("kbd",{class:"DocSearch-Button-Key"},"K")],-1))],8,mr))}}),fr={class:"VPNavBarSearch"},hr={id:"local-search"},_r={key:1,id:"docsearch"},br=h({__name:"VPNavBarSearch",setup(e){const n=Le(()=>T(()=>import("./VPLocalSearchBox.MSjV3z-n.js"),__vite__mapDeps([0,1]))),t=()=>null,{theme:o}=$(),r=V(!1),i=V(!1);D(()=>{});function l(){r.value||(r.value=!0,setTimeout(m,16))}function m(){const g=new Event("keydown");g.key="k",g.metaKey=!0,window.dispatchEvent(g),setTimeout(()=>{document.querySelector(".DocSearch-Modal")||m()},16)}function p(g){const P=g.target,L=P.tagName;return P.isContentEditable||L==="INPUT"||L==="SELECT"||L==="TEXTAREA"}const k=V(!1);ie("k",g=>{(g.ctrlKey||g.metaKey)&&(g.preventDefault(),k.value=!0)}),ie("/",g=>{p(g)||(g.preventDefault(),k.value=!0)});const S="local";return(g,P)=>{var L;return a(),u("div",fr,[s(S)==="local"?(a(),u(C,{key:0},[k.value?(a(),b(s(n),{key:0,onClose:P[0]||(P[0]=w=>k.value=!1)})):f("",!0),d("div",hr,[_(Fe,{onClick:P[1]||(P[1]=w=>k.value=!0)})])],64)):s(S)==="algolia"?(a(),u(C,{key:1},[r.value?(a(),b(s(t),{key:0,algolia:((L=s(o).search)==null?void 0:L.options)??s(o).algolia,onVnodeBeforeMount:P[2]||(P[2]=w=>i.value=!0)},null,8,["algolia"])):f("",!0),i.value?f("",!0):(a(),u("div",_r,[_(Fe,{onClick:l})]))],64)):f("",!0)])}}}),gr=h({__name:"VPNavBarSocialLinks",setup(e){const{theme:n}=$();return(t,o)=>s(n).socialLinks?(a(),b(ke,{key:0,class:"VPNavBarSocialLinks",links:s(n).socialLinks},null,8,["links"])):f("",!0)}}),kr=F(gr,[["__scopeId","data-v-2e23a3c2"]]),Fr=["href","rel","target"],yr=["innerHTML"],Pr={key:2},$r=h({__name:"VPNavBarTitle",setup(e){const{site:n,theme:t}=$(),{hasSidebar:o}=R(),{currentLang:r}=W(),i=y(()=>{var p;return typeof t.value.logoLink=="string"?t.value.logoLink:(p=t.value.logoLink)==null?void 0:p.link}),l=y(()=>{var p;return typeof t.value.logoLink=="string"||(p=t.value.logoLink)==null?void 0:p.rel}),m=y(()=>{var p;return typeof t.value.logoLink=="string"||(p=t.value.logoLink)==null?void 0:p.target});return(p,k)=>(a(),u("div",{class:x(["VPNavBarTitle",{"has-sidebar":s(o)}])},[d("a",{class:"title",href:i.value??s(fe)(s(r).link),rel:l.value,target:m.value},[c(p.$slots,"nav-bar-title-before",{},void 0,!0),s(t).logo?(a(),b(Y,{key:0,class:"logo",image:s(t).logo},null,8,["image"])):f("",!0),s(t).siteTitle?(a(),u("span",{key:1,innerHTML:s(t).siteTitle},null,8,yr)):s(t).siteTitle===void 0?(a(),u("span",Pr,I(s(n).title),1)):f("",!0),c(p.$slots,"nav-bar-title-after",{},void 0,!0)],8,Fr)],2))}}),Sr=F($r,[["__scopeId","data-v-c6fc3367"]]),Vr={class:"items"},Lr={class:"title"},Ir=h({__name:"VPNavBarTranslations",setup(e){const{theme:n}=$(),{localeLinks:t,currentLang:o}=W({correspondingLink:!0});return(r,i)=>s(t).length&&s(o).label?(a(),b(ge,{key:0,class:"VPNavBarTranslations",icon:"vpi-languages",label:s(n).langMenuLabel||"Change language"},{default:v(()=>[d("div",Vr,[d("p",Lr,I(s(o).label),1),(a(!0),u(C,null,E(s(t),l=>(a(),b(te,{key:l.link,item:l},null,8,["item"]))),128))])]),_:1},8,["label"])):f("",!0)}}),xr=F(Ir,[["__scopeId","data-v-7fb56198"]]),Tr={class:"wrapper"},Cr={class:"container"},wr={class:"title"},Nr={class:"content"},Er={class:"content-body"},Ar=h({__name:"VPNavBar",props:{isScreenOpen:{type:Boolean}},emits:["toggle-screen"],setup(e){const n=e,{y:t}=Ve(),{hasSidebar:o}=R(),{frontmatter:r}=$(),i=V({});return pe(()=>{i.value={"has-sidebar":o.value,home:r.value.layout==="home",top:t.value===0,"screen-open":n.isScreenOpen}}),(l,m)=>(a(),u("div",{class:x(["VPNavBar",i.value])},[d("div",Tr,[d("div",Cr,[d("div",wr,[_(Sr,null,{"nav-bar-title-before":v(()=>[c(l.$slots,"nav-bar-title-before",{},void 0,!0)]),"nav-bar-title-after":v(()=>[c(l.$slots,"nav-bar-title-after",{},void 0,!0)]),_:3})]),d("div",Nr,[d("div",Er,[c(l.$slots,"nav-bar-content-before",{},void 0,!0),_(br,{class:"search"}),_(ur,{class:"menu"}),_(xr,{class:"translations"}),_(go,{class:"appearance"}),_(kr,{class:"social-links"}),_(er,{class:"extra"}),c(l.$slots,"nav-bar-content-after",{},void 0,!0),_(or,{class:"hamburger",active:e.isScreenOpen,onClick:m[0]||(m[0]=p=>l.$emit("toggle-screen"))},null,8,["active"])])])])]),m[1]||(m[1]=d("div",{class:"divider"},[d("div",{class:"divider-line"})],-1))],2))}}),Br=F(Ar,[["__scopeId","data-v-a2d06e36"]]),Mr={key:0,class:"VPNavScreenAppearance"},Or={class:"text"},Hr=h({__name:"VPNavScreenAppearance",setup(e){const{site:n,theme:t}=$();return(o,r)=>s(n).appearance&&s(n).appearance!=="force-dark"&&s(n).appearance!=="force-auto"?(a(),u("div",Mr,[d("p",Or,I(s(t).darkModeSwitchLabel||"Appearance"),1),_(_e)])):f("",!0)}}),Dr=F(Hr,[["__scopeId","data-v-f2f48290"]]),Rr=["innerHTML"],jr=h({__name:"VPNavScreenMenuLink",props:{item:{}},setup(e){const n=ee("close-screen");return(t,o)=>(a(),b(O,{class:"VPNavScreenMenuLink",href:e.item.link,target:e.item.target,rel:e.item.rel,"no-icon":e.item.noIcon,onClick:s(n)},{default:v(()=>[d("span",{innerHTML:e.item.text},null,8,Rr)]),_:1},8,["href","target","rel","no-icon","onClick"]))}}),qr=F(jr,[["__scopeId","data-v-929c8d19"]]),Ur=["innerHTML"],Gr=h({__name:"VPNavScreenMenuGroupLink",props:{item:{}},setup(e){const n=ee("close-screen");return(t,o)=>(a(),b(O,{class:"VPNavScreenMenuGroupLink",href:e.item.link,target:e.item.target,rel:e.item.rel,"no-icon":e.item.noIcon,onClick:s(n)},{default:v(()=>[d("span",{innerHTML:e.item.text},null,8,Ur)]),_:1},8,["href","target","rel","no-icon","onClick"]))}}),Ae=F(Gr,[["__scopeId","data-v-aedabcd6"]]),zr={class:"VPNavScreenMenuGroupSection"},Jr={key:0,class:"title"},Wr=h({__name:"VPNavScreenMenuGroupSection",props:{text:{},items:{}},setup(e){return(n,t)=>(a(),u("div",zr,[e.text?(a(),u("p",Jr,I(e.text),1)):f("",!0),(a(!0),u(C,null,E(e.items,o=>(a(),b(Ae,{key:o.text,item:o},null,8,["item"]))),128))]))}}),Kr=F(Wr,[["__scopeId","data-v-595c3815"]]),Yr=["aria-controls","aria-expanded"],Xr=["innerHTML"],Qr=["id"],Zr={key:0,class:"item"},ea={key:1,class:"item"},na={key:2,class:"group"},ta=h({__name:"VPNavScreenMenuGroup",props:{text:{},items:{}},setup(e){const n=e,t=V(!1),o=y(()=>`NavScreenGroup-${n.text.replace(" ","-").toLowerCase()}`);function r(){t.value=!t.value}return(i,l)=>(a(),u("div",{class:x(["VPNavScreenMenuGroup",{open:t.value}])},[d("button",{class:"button","aria-controls":o.value,"aria-expanded":t.value,onClick:r},[d("span",{class:"button-text",innerHTML:e.text},null,8,Xr),l[0]||(l[0]=d("span",{class:"vpi-plus button-icon"},null,-1))],8,Yr),d("div",{id:o.value,class:"items"},[(a(!0),u(C,null,E(e.items,m=>(a(),u(C,{key:JSON.stringify(m)},["link"in m?(a(),u("div",Zr,[_(Ae,{item:m},null,8,["item"])])):"component"in m?(a(),u("div",ea,[(a(),b(M(m.component),q({ref_for:!0},m.props,{"screen-menu":""}),null,16))])):(a(),u("div",na,[_(Kr,{text:m.text,items:m.items},null,8,["text","items"])]))],64))),128))],8,Qr)],2))}}),oa=F(ta,[["__scopeId","data-v-e0d64f25"]]),ra={key:0,class:"VPNavScreenMenu"},aa=h({__name:"VPNavScreenMenu",setup(e){const{theme:n}=$();return(t,o)=>s(n).nav?(a(),u("nav",ra,[(a(!0),u(C,null,E(s(n).nav,r=>(a(),u(C,{key:JSON.stringify(r)},["link"in r?(a(),b(qr,{key:0,item:r},null,8,["item"])):"component"in r?(a(),b(M(r.component),q({key:1,ref_for:!0},r.props,{"screen-menu":""}),null,16)):(a(),b(oa,{key:2,text:r.text||"",items:r.items},null,8,["text","items"]))],64))),128))])):f("",!0)}}),sa=h({__name:"VPNavScreenSocialLinks",setup(e){const{theme:n}=$();return(t,o)=>s(n).socialLinks?(a(),b(ke,{key:0,class:"VPNavScreenSocialLinks",links:s(n).socialLinks},null,8,["links"])):f("",!0)}}),ia={class:"list"},la=h({__name:"VPNavScreenTranslations",setup(e){const{localeLinks:n,currentLang:t}=W({correspondingLink:!0}),o=V(!1);function r(){o.value=!o.value}return(i,l)=>s(n).length&&s(t).label?(a(),u("div",{key:0,class:x(["VPNavScreenTranslations",{open:o.value}])},[d("button",{class:"title",onClick:r},[l[0]||(l[0]=d("span",{class:"vpi-languages icon lang"},null,-1)),G(" "+I(s(t).label)+" ",1),l[1]||(l[1]=d("span",{class:"vpi-chevron-down icon chevron"},null,-1))]),d("ul",ia,[(a(!0),u(C,null,E(s(n),m=>(a(),u("li",{key:m.link,class:"item"},[_(O,{class:"link",href:m.link},{default:v(()=>[G(I(m.text),1)]),_:2},1032,["href"])]))),128))])],2)):f("",!0)}}),ca=F(la,[["__scopeId","data-v-64547bb8"]]),ua={class:"container"},da=h({__name:"VPNavScreen",props:{open:{type:Boolean}},setup(e){const n=V(null),t=Ie(ne?document.body:null);return(o,r)=>(a(),b(de,{name:"fade",onEnter:r[0]||(r[0]=i=>t.value=!0),onAfterLeave:r[1]||(r[1]=i=>t.value=!1)},{default:v(()=>[e.open?(a(),u("div",{key:0,class:"VPNavScreen",ref_key:"screen",ref:n,id:"VPNavScreen"},[d("div",ua,[c(o.$slots,"nav-screen-content-before",{},void 0,!0),_(aa,{class:"menu"}),_(ca,{class:"translations"}),_(Dr,{class:"appearance"}),_(sa,{class:"social-links"}),c(o.$slots,"nav-screen-content-after",{},void 0,!0)])],512)):f("",!0)]),_:3}))}}),ma=F(da,[["__scopeId","data-v-ec6abfbb"]]),va={key:0,class:"VPNav"},pa=h({__name:"VPNav",setup(e){const{isScreenOpen:n,closeScreen:t,toggleScreen:o}=lo(),{frontmatter:r}=$(),i=y(()=>r.value.navbar!==!1);return xe("close-screen",t),X(()=>{ne&&document.documentElement.classList.toggle("hide-nav",!i.value)}),(l,m)=>i.value?(a(),u("header",va,[_(Br,{"is-screen-open":s(n),onToggleScreen:s(o)},{"nav-bar-title-before":v(()=>[c(l.$slots,"nav-bar-title-before",{},void 0,!0)]),"nav-bar-title-after":v(()=>[c(l.$slots,"nav-bar-title-after",{},void 0,!0)]),"nav-bar-content-before":v(()=>[c(l.$slots,"nav-bar-content-before",{},void 0,!0)]),"nav-bar-content-after":v(()=>[c(l.$slots,"nav-bar-content-after",{},void 0,!0)]),_:3},8,["is-screen-open","onToggleScreen"]),_(ma,{open:s(n)},{"nav-screen-content-before":v(()=>[c(l.$slots,"nav-screen-content-before",{},void 0,!0)]),"nav-screen-content-after":v(()=>[c(l.$slots,"nav-screen-content-after",{},void 0,!0)]),_:3},8,["open"])])):f("",!0)}}),fa=F(pa,[["__scopeId","data-v-be6eaf59"]]),ha=["role","tabindex"],_a={key:1,class:"items"},ba=h({__name:"VPSidebarItem",props:{item:{},depth:{}},setup(e){const n=e,{collapsed:t,collapsible:o,isLink:r,isActiveLink:i,hasActiveLink:l,hasChildren:m,toggle:p}=mn(y(()=>n.item)),k=y(()=>m.value?"section":"div"),S=y(()=>r.value?"a":"div"),g=y(()=>m.value?n.depth+2===7?"p":`h${n.depth+2}`:"p"),P=y(()=>r.value?void 0:"button"),L=y(()=>[[`level-${n.depth}`],{collapsible:o.value},{collapsed:t.value},{"is-link":r.value},{"is-active":i.value},{"has-active":l.value}]);function w(A){"key"in A&&A.key!=="Enter"||!n.item.link&&p()}function N(){n.item.link&&p()}return(A,B)=>{const j=U("VPSidebarItem",!0);return a(),b(M(k.value),{class:x(["VPSidebarItem",L.value])},{default:v(()=>[e.item.text?(a(),u("div",q({key:0,class:"item",role:P.value},qe(e.item.items?{click:w,keydown:w}:{},!0),{tabindex:e.item.items&&0}),[B[1]||(B[1]=d("div",{class:"indicator"},null,-1)),e.item.link?(a(),b(O,{key:0,tag:S.value,class:"link",href:e.item.link,rel:e.item.rel,target:e.item.target},{default:v(()=>[(a(),b(M(g.value),{class:"text",innerHTML:e.item.text},null,8,["innerHTML"]))]),_:1},8,["tag","href","rel","target"])):(a(),b(M(g.value),{key:1,class:"text",innerHTML:e.item.text},null,8,["innerHTML"])),e.item.collapsed!=null&&e.item.items&&e.item.items.length?(a(),u("div",{key:2,class:"caret",role:"button","aria-label":"toggle section",onClick:N,onKeydown:Ue(N,["enter"]),tabindex:"0"},[...B[0]||(B[0]=[d("span",{class:"vpi-chevron-right caret-icon"},null,-1)])],32)):f("",!0)],16,ha)):f("",!0),e.item.items&&e.item.items.length?(a(),u("div",_a,[e.depth<5?(a(!0),u(C,{key:0},E(e.item.items,J=>(a(),b(j,{key:J.text,item:J,depth:e.depth+1},null,8,["item","depth"]))),128)):f("",!0)])):f("",!0)]),_:1},8,["class"])}}}),ga=F(ba,[["__scopeId","data-v-8f9f3991"]]),ka=h({__name:"VPSidebarGroup",props:{items:{}},setup(e){const n=V(!0);let t=null;return D(()=>{t=setTimeout(()=>{t=null,n.value=!1},300)}),Ge(()=>{t!=null&&(clearTimeout(t),t=null)}),(o,r)=>(a(!0),u(C,null,E(e.items,i=>(a(),u("div",{key:i.text,class:x(["group",{"no-transition":n.value}])},[_(ga,{item:i,depth:0},null,8,["item"])],2))),128))}}),Fa=F(ka,[["__scopeId","data-v-8081bdb7"]]),ya={class:"nav",id:"VPSidebarNav","aria-labelledby":"sidebar-aria-label",tabindex:"-1"},Pa=h({__name:"VPSidebar",props:{open:{type:Boolean}},setup(e){const{sidebarGroups:n,hasSidebar:t}=R(),o=e,r=V(null),i=Ie(ne?document.body:null);H([o,r],()=>{var m;o.open?(i.value=!0,(m=r.value)==null||m.focus()):i.value=!1},{immediate:!0,flush:"post"});const l=V(0);return H(n,()=>{l.value+=1},{deep:!0}),(m,p)=>s(t)?(a(),u("aside",{key:0,class:x(["VPSidebar",{open:e.open}]),ref_key:"navEl",ref:r,onClick:p[0]||(p[0]=ze(()=>{},["stop"]))},[p[2]||(p[2]=d("div",{class:"curtain"},null,-1)),d("nav",ya,[p[1]||(p[1]=d("span",{class:"visually-hidden",id:"sidebar-aria-label"}," Sidebar Navigation ",-1)),c(m.$slots,"sidebar-nav-before",{},void 0,!0),(a(),b(Fa,{items:s(n),key:l.value},null,8,["items"])),c(m.$slots,"sidebar-nav-after",{},void 0,!0)])],2)):f("",!0)}}),$a=F(Pa,[["__scopeId","data-v-9ce9403d"]]),Sa=h({__name:"VPSkipLink",setup(e){const{theme:n}=$(),t=Z(),o=V();H(()=>t.path,()=>o.value.focus());function r({target:i}){const l=document.getElementById(decodeURIComponent(i.hash).slice(1));if(l){const m=()=>{l.removeAttribute("tabindex"),l.removeEventListener("blur",m)};l.setAttribute("tabindex","-1"),l.addEventListener("blur",m),l.focus(),window.scrollTo(0,0)}}return(i,l)=>(a(),u(C,null,[d("span",{ref_key:"backToTop",ref:o,tabindex:"-1"},null,512),d("a",{href:"#VPContent",class:"VPSkipLink visually-hidden",onClick:r},I(s(n).skipToContentLabel||"Skip to content"),1)],64))}}),Va=F(Sa,[["__scopeId","data-v-cf6d69a4"]]),La=h({__name:"Layout",setup(e){const{isOpen:n,open:t,close:o}=R(),r=Z();H(()=>r.path,o),dn(n,o);const{frontmatter:i}=$(),l=Je(),m=y(()=>!!l["home-hero-image"]);return xe("hero-image-slot-exists",m),(p,k)=>{const S=U("Content");return s(i).layout!==!1?(a(),u("div",{key:0,class:x(["Layout",s(i).pageClass])},[c(p.$slots,"layout-top",{},void 0,!0),_(Va),_(Xe,{class:"backdrop",show:s(n),onClick:s(o)},null,8,["show","onClick"]),_(fa,null,{"nav-bar-title-before":v(()=>[c(p.$slots,"nav-bar-title-before",{},void 0,!0)]),"nav-bar-title-after":v(()=>[c(p.$slots,"nav-bar-title-after",{},void 0,!0)]),"nav-bar-content-before":v(()=>[c(p.$slots,"nav-bar-content-before",{},void 0,!0)]),"nav-bar-content-after":v(()=>[c(p.$slots,"nav-bar-content-after",{},void 0,!0)]),"nav-screen-content-before":v(()=>[c(p.$slots,"nav-screen-content-before",{},void 0,!0)]),"nav-screen-content-after":v(()=>[c(p.$slots,"nav-screen-content-after",{},void 0,!0)]),_:3}),_(io,{open:s(n),onOpenMenu:s(t)},null,8,["open","onOpenMenu"]),_($a,{open:s(n)},{"sidebar-nav-before":v(()=>[c(p.$slots,"sidebar-nav-before",{},void 0,!0)]),"sidebar-nav-after":v(()=>[c(p.$slots,"sidebar-nav-after",{},void 0,!0)]),_:3},8,["open"]),_(Gt,null,{"page-top":v(()=>[c(p.$slots,"page-top",{},void 0,!0)]),"page-bottom":v(()=>[c(p.$slots,"page-bottom",{},void 0,!0)]),"not-found":v(()=>[c(p.$slots,"not-found",{},void 0,!0)]),"home-hero-before":v(()=>[c(p.$slots,"home-hero-before",{},void 0,!0)]),"home-hero-info-before":v(()=>[c(p.$slots,"home-hero-info-before",{},void 0,!0)]),"home-hero-info":v(()=>[c(p.$slots,"home-hero-info",{},void 0,!0)]),"home-hero-info-after":v(()=>[c(p.$slots,"home-hero-info-after",{},void 0,!0)]),"home-hero-actions-after":v(()=>[c(p.$slots,"home-hero-actions-after",{},void 0,!0)]),"home-hero-image":v(()=>[c(p.$slots,"home-hero-image",{},void 0,!0)]),"home-hero-after":v(()=>[c(p.$slots,"home-hero-after",{},void 0,!0)]),"home-features-before":v(()=>[c(p.$slots,"home-features-before",{},void 0,!0)]),"home-features-after":v(()=>[c(p.$slots,"home-features-after",{},void 0,!0)]),"doc-footer-before":v(()=>[c(p.$slots,"doc-footer-before",{},void 0,!0)]),"doc-before":v(()=>[c(p.$slots,"doc-before",{},void 0,!0)]),"doc-after":v(()=>[c(p.$slots,"doc-after",{},void 0,!0)]),"doc-top":v(()=>[c(p.$slots,"doc-top",{},void 0,!0)]),"doc-bottom":v(()=>[c(p.$slots,"doc-bottom",{},void 0,!0)]),"aside-top":v(()=>[c(p.$slots,"aside-top",{},void 0,!0)]),"aside-bottom":v(()=>[c(p.$slots,"aside-bottom",{},void 0,!0)]),"aside-outline-before":v(()=>[c(p.$slots,"aside-outline-before",{},void 0,!0)]),"aside-outline-after":v(()=>[c(p.$slots,"aside-outline-after",{},void 0,!0)]),"aside-ads-before":v(()=>[c(p.$slots,"aside-ads-before",{},void 0,!0)]),"aside-ads-after":v(()=>[c(p.$slots,"aside-ads-after",{},void 0,!0)]),_:3}),_(Yt),c(p.$slots,"layout-bottom",{},void 0,!0)],2)):(a(),b(S,{key:1}))}}}),Ia=F(La,[["__scopeId","data-v-5689066b"]]),xa={Layout:Ia,enhanceApp:({app:e})=>{e.component("Badge",We)}},Ta=`<template>
  <FormProvider :form="form">
    <ArrayField name="array">
      <template #default="{ field }">
        <div
          v-for="(item, index) in field.value || []"
          :key="\`\${item.id}-\${index}\`"
          class="mb-2.5"
        >
          <Space>
            <Field :name="\`\${index}.value\`" :component="[Input]" />
            <Button
              @click="
                () => {
                  field.remove(index)
                }
              "
            >
              Remove
            </Button>
            <Button
              @click="
                () => {
                  field.moveUp(index)
                }
              "
            >
              Move Up
            </Button>
            <Button
              @click="
                () => {
                  field.moveDown(index)
                }
              "
            >
              Move Down
            </Button>
          </Space>
        </div>
        <Button @click="() => field.push({ id: Date.now(), value: '' })">
          Add
        </Button>
      </template>
    </ArrayField>
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, ArrayField, Field } from '@formivue/vue'
import { Button, Input, Space } from '../../../ui'

const form = createForm()
<\/script>
`,Ca=`<template>
  <FormProvider :form="form">
    <SchemaField :scope="{ $outerScope: 'outer scope value' }">
      <SchemaVoidField x-component="Container">
        <SchemaVoidField
          name="div"
          x-component="Text"
          :x-component-props="{ text: \`{{$innerScope + ' ' + $outerScope}}\` }"
        />
      </SchemaVoidField>
    </SchemaField>
  </FormProvider>
</template>

<script setup>
import { defineComponent } from 'vue'
import { createForm } from '@formivue/core'
import {
  FormProvider,
  h,
  createSchemaField,
  ExpressionScope,
} from '@formivue/vue'

const Container = defineComponent({
  setup(_props, { slots }) {
    return () =>
      h(
        ExpressionScope,
        {
          props: { value: { $innerScope: 'inner scope value' } },
        },
        slots,
      )
  },
})

const Text = defineComponent({
  props: ['text'],
  setup(props) {
    return () => h('div', {}, { default: () => props.text })
  },
})

const SchemaField = createSchemaField({
  components: { Container, Text },
})

const form = createForm()
<\/script>
`,wa=`<template>
  <FormProvider :form="form">
    <Field name="input" :component="[Input, { placeholder: 'Please Input' }]" />
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, Field } from '@formivue/vue'
import { Input } from '../../../ui'

const form = createForm()
<\/script>
`,Na=`<template>
  <FormProvider :form="form">
    <Field name="input" :component="[Input]" />
    <FormConsumer>
      <template #default="{ form }">
        {{ form.values.input }}
      </template>
    </FormConsumer>
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, Field, FormConsumer } from '@formivue/vue'
import { Input } from '../../../ui'

const form = createForm()
<\/script>
`,Ea=`<template>
  <FormProvider :form="form">
    <Field name="input" :component="[Input]" />
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, Field } from '@formivue/vue'
import { Input } from '../../../ui'

const form = createForm()
<\/script>
`,Aa=`<template>
  <FormProvider :form="form">
    <ObjectField name="object">
      <template #default="{ field }">
        <div
          v-for="key in Object.keys(field.value || {})"
          :key="key"
          class="mb-2.5"
        >
          <Space>
            <Field :name="key" :component="[Input, { placeholder: key }]" />
            <Button @click="field.removeProperty(key)"> Remove </Button>
          </Space>
        </div>
        <Space>
          <Field
            name="propertyName"
            basePath=""
            required
            :component="[Input, { placeholder: 'Property Name' }]"
          />
          <Button @click="addPropertyToField(field)"> Add </Button>
        </Space>
      </template>
    </ObjectField>
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, ObjectField, Field } from '@formivue/vue'
import { Button, Input, Space } from '../../../ui'

const form = createForm()

const addPropertyToField = (field) => {
  const name = form.values.propertyName
  if (name && !form.existValuesIn(\`object.\${name}\`)) {
    field.addProperty(name, '')
    form.deleteValuesIn('propertyName')
  }
}
<\/script>
`,Ba=`<template>
  <FormProvider :form="form">
    <SchemaField>
      <SchemaArrayField name="custom" x-component="ArrayItems">
        <SchemaObjectField>
          <SchemaStringField name="input" x-component="Input" />
        </SchemaObjectField>
      </SchemaArrayField>
    </SchemaField>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import {
  FormProvider,
  createSchemaField,
  RecursionField,
  useField,
  useFieldSchema,
} from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { Button, Input, Space } from '../../../ui'

const ArrayItems = observer(
  defineComponent({
    setup() {
      const fieldRef = useField()
      const schemaRef = useFieldSchema()

      return () => {
        const field = fieldRef.value
        const schema = schemaRef.value
        const items = field.value?.map((item, index) => {
          return h('div', { key: item.id, class: 'mb-2.5' }, [
            h(Space, [
              h(RecursionField, { schema: schema.items, name: index }),
              h(
                Button,
                { onClick: () => field.remove(index) },
                { default: () => 'Remove' },
              ),
            ]),
          ])
        })
        const button = h(
          Button,
          { onClick: () => field.push({ id: Date.now() }) },
          { default: () => 'Add' },
        )
        return h('div', [items, button])
      }
    },
  }),
)

const { SchemaField, SchemaStringField, SchemaArrayField, SchemaObjectField } =
  createSchemaField({
    components: {
      ArrayItems,
      Input,
    },
  })

const form = createForm()
<\/script>
`,Ma=`<template>
  <FormProvider :form="form">
    <SchemaField>
      <SchemaObjectField
        name="custom"
        x-component="Custom"
        :x-component-props="{
          schema: {
            type: 'object',
            properties: {
              input: {
                type: 'string',
                'x-component': 'Input',
              },
            },
          },
        }"
      />
    </SchemaField>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField, RecursionField } from '@formivue/vue'
import { Input } from '../../../ui'

const Custom = defineComponent({
  props: ['name', 'schema'],
  setup(props) {
    return () =>
      h(RecursionField, {
        name: props.name,
        schema: props.schema,
        onlyRenderProperties: true,
      })
  },
})

const { SchemaField, SchemaObjectField } = createSchemaField({
  components: {
    Custom,
    Input,
  },
})

const form = createForm()
<\/script>
`,Oa=`<template>
  <FormProvider :form="form">
    <SchemaField
      :schema="{
        type: 'object',
        properties: {
          input: {
            type: 'string',
            'x-component': 'Input',
          },
        },
      }"
    >
    </SchemaField>
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Input } from '../../../ui'

const { SchemaField } = createSchemaField({
  components: {
    Input,
  },
})

const form = createForm()
<\/script>
`,Ha=`<template>
  <FormProvider :form="form">
    <SchemaField>
      <SchemaStringField name="input" x-component="Input" />
    </SchemaField>
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Input } from '../../../ui'

const { SchemaField, SchemaStringField } = createSchemaField({
  components: {
    Input,
  },
})

const form = createForm()
<\/script>
`,Da=`<template>
  <FormProvider :form="form">
    <Space direction="vertical">
      <VoidField name="layout">
        <Field name="input" :component="[Input]" />
      </VoidField>
      <FormConsumer>
        <template #default="{ form }">
          <Space>
            <Button
              @click="
                () => {
                  form
                    .query('layout')
                    .take()
                    .setState((state) => {
                      state.visible = !state.visible
                    })
                }
              "
            >
              {{ form.query('layout').get('visible') ? 'Hide' : 'Show' }}
            </Button>
            <div>{{ JSON.stringify(form.values, null, 2) }}</div>
          </Space>
        </template>
      </FormConsumer>
    </Space>
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, Field, FormConsumer, VoidField } from '@formivue/vue'
import { Button, Input, Space } from '../../../ui'

const form = createForm()
<\/script>
`,Ra=`<template>
  <FormProvider :form="form">
    <SchemaField>
      <SchemaObjectField
        name="custom"
        x-component="Custom"
        :x-component-props="{
          schema: {
            type: 'object',
            properties: {
              input: {
                type: 'string',
                'x-component': 'Custom',
              },
            },
          },
        }"
      />
    </SchemaField>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField, useFieldSchema } from '@formivue/vue'

const Custom = defineComponent({
  setup() {
    const schemaRef = useFieldSchema()
    return () => {
      const schema = schemaRef.value
      return h('div', { class: 'whitespace-pre' }, [
        JSON.stringify(schema.toJSON(), null, 4),
      ])
    }
  },
})

const { SchemaField, SchemaObjectField } = createSchemaField({
  components: {
    Custom,
  },
})

const form = createForm({ validateFirst: true })
<\/script>
`,ja=`<template>
  <FormProvider :form="form">
    <Field
      name="name"
      title="Name"
      required
      :decorator="[FormItem]"
      :component="[Input, { placeholder: 'Please Input' }]"
    />
    <FormConsumer>
      <template #default="{ form }">
        <div class="mb-4 whitespace-pre">
          {{ JSON.stringify(form.values, null, 2) }}
        </div>
        <Button
          type="primary"
          @click="
            () => {
              form.submit(log)
            }
          "
        >
          Submit
        </Button>
      </template>
    </FormConsumer>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm, setValidateLanguage } from '@formivue/core'
import { FormProvider, FormConsumer, Field, useField } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { Button, FormItemBase, Input } from '../../../ui'

setValidateLanguage('en')

const FormItem = observer(
  defineComponent({
    setup(props, { slots }) {
      const fieldRef = useField()
      return () => {
        const field = fieldRef.value
        return h(
          FormItemBase,
          {
            label: field.title,
            required: field.required,
            help: field.selfErrors?.length ? field.selfErrors : undefined,
            extra: field.description,
            validateStatus: field.validateStatus,
          },
          slots,
        )
      }
    },
  }),
)

const form = createForm({ validateFirst: true })

const log = (...args) => {
  console.log(...args)
}
<\/script>
`,qa=`<template>
  <FormProvider :form="form">
    <Field
      name="input"
      :decorator="[FormItem]"
      :component="[Input, { placeholder: 'input' }]"
    />
    <Field name="custom" :decorator="[FormItem]" :component="[Custom]" />
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm, onFieldReact } from '@formivue/core'
import { FormProvider, Field, useFormEffects } from '@formivue/vue'
import { FormItem, Input } from '../../../ui'

const Custom = defineComponent({
  setup() {
    useFormEffects(() => {
      onFieldReact('custom.bb', (field) => {
        field.value = field.query('.aa').get('value')
      })
    })
    return () =>
      h('div', {}, [
        h(Field, {
          name: 'aa',
          decorator: [FormItem],
          component: [Input, { placeholder: 'aa' }],
        }),
        h(Field, {
          name: 'bb',
          decorator: [FormItem],
          component: [Input, { placeholder: 'bb' }],
        }),
      ])
  },
})

const form = createForm({
  effects() {
    onFieldReact('custom.aa', (field) => {
      field.value = field.query('input').get('value')
    })
  },
})
<\/script>
`,Ua=`<template>
  <FormProvider :form="form">
    <Space>
      <Field name="input" :component="[Input]" />
      <Field name="custom" :component="[Custom]" />
    </Space>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, Field, useForm } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { Input, Space } from '../../../ui'

const Custom = observer(
  defineComponent({
    setup() {
      const formRef = useForm()
      return () => {
        const form = formRef.value
        return h('div', {}, [form.values.input])
      }
    },
  }),
)

const form = createForm({ validateFirst: true })
<\/script>
`,Ga=`<template>
  <FormProvider :form="form">
    <ObjectField name="object">
      <Custom></Custom>
    </ObjectField>
    <Custom></Custom>
    <VoidField name="void">
      <Custom></Custom>
    </VoidField>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import {
  FormProvider,
  ObjectField,
  VoidField,
  useParentForm,
} from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'

const Custom = observer(
  defineComponent({
    setup() {
      const formRef = useParentForm()
      return () => {
        const form = formRef.value
        return h('div', {}, [form.displayName])
      }
    },
  }),
)

const form = createForm()
<\/script>
`,za=`<template>
  <FormProvider :form="form">
    <Field
      name="name"
      title="Name"
      required
      :decorator="[FormItem]"
      :component="[Input, { placeholder: 'Please Input' }]"
    />
    <FormConsumer>
      <template #default="{ form }">
        <div class="mb-4 whitespace-pre">
          {{ JSON.stringify(form.values, null, 2) }}
        </div>
        <Button
          type="primary"
          @click="
            () => {
              form.submit(log)
            }
          "
        >
          Submit
        </Button>
      </template>
    </FormConsumer>
  </FormProvider>
</template>

<script setup>
import { createForm, setValidateLanguage } from '@formivue/core'
import {
  FormProvider,
  FormConsumer,
  Field,
  connect,
  mapProps,
} from '@formivue/vue'
import { Button, FormItemBase, Input } from '../../../ui'

setValidateLanguage('en')

const FormItem = connect(
  FormItemBase,
  mapProps(
    {
      title: 'label',
      description: 'extra',
      required: true,
      validateStatus: true,
    },
    (props, field) => {
      return {
        ...props,
        help: field.selfErrors?.length ? field.selfErrors : undefined,
      }
    },
  ),
)

const form = createForm({ validateFirst: true })

const log = (...args) => {
  console.log(...args)
}
<\/script>
`,Ja=`<template>
  <FormProvider :form="form">
    <Field
      name="name"
      title="Name"
      required
      :decorator="[FormItem]"
      :component="[Input, { placeholder: 'Please Input' }]"
    />
    <FormConsumer>
      <template #default="{ form }">
        <div class="mb-4 whitespace-pre">
          {{ JSON.stringify(form.values, null, 2) }}
        </div>
        <Button
          type="primary"
          @click="
            () => {
              form.submit(log)
            }
          "
        >
          Submit
        </Button>
      </template>
    </FormConsumer>
  </FormProvider>
</template>

<script setup>
import { createForm, setValidateLanguage } from '@formivue/core'
import {
  FormProvider,
  FormConsumer,
  Field,
  connect,
  mapProps,
} from '@formivue/vue'
import { Button, FormItemBase, Input } from '../../../ui'

setValidateLanguage('en')

const FormItem = connect(
  FormItemBase,
  mapProps(
    {
      title: 'label',
      description: 'extra',
      required: true,
      validateStatus: true,
    },
    (props, field) => {
      return {
        ...props,
        help: field.selfErrors?.length ? field.selfErrors : undefined,
      }
    },
  ),
)

const form = createForm({ validateFirst: true })

const log = (...args) => {
  console.log(...args)
}
<\/script>
`,Wa=`<template>
  <FormProvider :form="form">
    <Field
      name="name"
      title="Name"
      required
      initialValue="Hello world"
      :decorator="[FormItem]"
      :component="[PreviewText, { placeholder: 'Please Input' }]"
    />
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm, setValidateLanguage } from '@formivue/core'
import {
  FormProvider,
  Field,
  connect,
  mapProps,
  mapReadPretty,
} from '@formivue/vue'
import { FormItemBase, Input } from '../../../ui'

setValidateLanguage('en')

const FormItem = connect(
  FormItemBase,
  mapProps(
    {
      title: 'label',
      description: 'extra',
      required: true,
      validateStatus: true,
    },
    (props, field) => {
      return {
        ...props,
        help: field.selfErrors?.length ? field.selfErrors : undefined,
      }
    },
  ),
)

const ReadPrettyText = defineComponent({
  props: ['value'],
  setup(props) {
    return () => h('div', [props.value])
  },
})

const PreviewText = connect(Input, mapReadPretty(ReadPrettyText))

const form = createForm({ validateFirst: true, readPretty: true })
<\/script>
`,Ka=`<template>
  <FormProvider :form="form">
    <Space direction="vertical">
      <Field
        name="name"
        title="Name"
        required
        :component="[Input, { placeholder: 'Please Input' }]"
      />
      <FormPreviewer />
    </Space>
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, Field, useForm } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'
import { Input, Space } from '../../../ui'

const FormPreviewer = observer(
  defineComponent({
    name: 'FormPreviewer',
    setup() {
      const formRef = useForm()
      return () => {
        const form = formRef.value
        return h('div', [JSON.stringify(form.values)])
      }
    },
  }),
)

const form = createForm({ validateFirst: true })
<\/script>
`,Ya=`<template>
  <FormProvider :form="form">
    <Field
      name="name"
      title="Name"
      required
      :decorator="[FormItem]"
      :component="[Input, { placeholder: 'Please Input' }]"
    />
    <Field
      name="password"
      title="Password"
      required
      :decorator="[FormItem]"
      :component="[Input, { type: 'password', placeholder: 'Please Input' }]"
      :reactions="createPasswordEqualValidate('confirm_password')"
    />
    <Field
      name="confirm_password"
      title="Confirm Password"
      required
      :decorator="[FormItem]"
      :component="[Input, { type: 'password', placeholder: 'Please Input' }]"
      :reactions="createPasswordEqualValidate('password')"
    />
    <FormConsumer>
      <template #default="{ form }">
        <div class="whitespace-pre">
          {{ JSON.stringify(form.values, null, 2) }}
        </div>
      </template>
    </FormConsumer>
  </FormProvider>
</template>

<script setup>
import { createForm, isVoidField, setValidateLanguage } from '@formivue/core'
import { FormProvider, FormConsumer, Field } from '@formivue/vue'
import { FormItem, Input } from '../ui'

setValidateLanguage('en')

const form = createForm({ validateFirst: true })

const createPasswordEqualValidate = (equalName) => (field) => {
  if (
    form.values.confirm_password &&
    field.value &&
    form.values[equalName] !== field.value
  ) {
    field.selfErrors = ['Password does not match Confirm Password.']
  } else {
    field.selfErrors = []
  }
}
<\/script>
`,Xa=`<template>
  <FormProvider :form="form">
    <SchemaField :schema="schema" />
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Button } from '../../ui'

const { SchemaField } = createSchemaField({
  components: {
    Button,
  },
})

const schema = {
  type: 'object',
  properties: {
    button: {
      type: 'void',
      'x-component': 'Button',
      'x-content': 'A plain button',
    },
  },
}

const form = createForm()
<\/script>
`,Qa=`<template>
  <FormProvider :form="form">
    <SchemaField :schema="schema" />
  </FormProvider>
</template>

<script setup>
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Input } from '../../ui'

const { SchemaField } = createSchemaField({
  components: {
    Input,
  },
})

const schema = {
  type: 'object',
  properties: {
    input: {
      type: 'string',
      'x-component': 'Input',
      'x-component-props': {
        '@change': (value) => console.log(value),
        onFocus: (event) => console.log(event),
      },
    },
  },
}

const form = createForm()
<\/script>
`,Za=`<template>
  <FormProvider :form="form">
    <SchemaField :schema="schema" />
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { Input } from '../../ui'

const UserIcon = defineComponent({
  name: 'UserIcon',
  setup() {
    return () =>
      h(
        'svg',
        {
          class: 'size-4 text-gray-400',
          viewBox: '0 0 24 24',
          fill: 'none',
          stroke: 'currentColor',
          'stroke-width': '2',
        },
        [
          h('path', {
            d: 'M16 7a4 4 0 11-8 0 4 4 0 018 0zM12 14a7 7 0 00-7 7h14a7 7 0 00-7-7z',
            'stroke-linecap': 'round',
            'stroke-linejoin': 'round',
          }),
        ],
      )
  },
})

const { SchemaField } = createSchemaField({
  components: {
    Input,
  },
})

const schema = {
  type: 'object',
  properties: {
    input: {
      type: 'string',
      'x-component': 'Input',
      'x-content': {
        prefix: UserIcon,
      },
    },
  },
}

const form = createForm()
<\/script>
`,es=`<template>
  <FormProvider :form="form">
    <SchemaField :schema="schema" />
  </FormProvider>
</template>

<script setup>
import { defineComponent, h } from 'vue'
import { createForm } from '@formivue/core'
import { FormProvider, createSchemaField } from '@formivue/vue'
import { observer } from '@formivue/reactive-vue'

// A plain component with scoped slots
const TextPreviewer = defineComponent({
  name: 'TextPreviewer',
  setup(_, { slots }) {
    return () =>
      h('div', [
        slots.default?.({
          slotProp: 'Slot prop value of the default scoped-slot component',
          onScopedFunc: ($event) => {
            alert($event)
          },
        }),
      ])
  },
})

// Reactive component
const ObservedComponent = observer(
  defineComponent({
    setup(_, { slots }) {
      return () => h(TextPreviewer, {}, slots)
    },
  }),
)

// Scoped-slot component
const ScopedSlotComponent = (_props, { attrs }) => {
  return h(
    'div',
    {
      onClick: () => {
        attrs.onScopedFunc(
          'Event function passed through the scoped slot, value is passed back after the event',
        )
      },
    },
    [attrs.slotProp],
  )
}

const { SchemaField } = createSchemaField({
  components: {
    ObservedComponent,
  },
})

const schema = {
  type: 'object',
  properties: {
    textPreview: {
      type: 'string',
      'x-component': 'ObservedComponent',
      'x-content': {
        default: ScopedSlotComponent,
      },
    },
  },
}

const form = createForm()
<\/script>
`,ns={class:"preview-stage"},ts={key:0},os={key:0,class:"preview-source"},rs=h({__name:"Previewer",props:{demoPath:{type:String,required:!0}},setup(e){const n=e,t=Object.assign({"../../../demos/api/components/array-field.vue":()=>T(()=>import("./array-field.CJLtCqS-.js"),__vite__mapDeps([2,3,1,4,5,6,7,8,9])),"../../../demos/api/components/expression-scope.vue":()=>T(()=>import("./expression-scope.E76k6D-N.js"),__vite__mapDeps([10,3,1,11,12,13,5,7,14])),"../../../demos/api/components/field.vue":()=>T(()=>import("./field.Ce2GZkBj.js"),__vite__mapDeps([15,3,1,4,7,8])),"../../../demos/api/components/form-consumer.vue":()=>T(()=>import("./form-consumer.l2vK41aw.js"),__vite__mapDeps([16,3,1,4,7,8,17])),"../../../demos/api/components/form-provider.vue":()=>T(()=>import("./form-provider.CM98Sq4b.js"),__vite__mapDeps([18,3,1,4,7,8])),"../../../demos/api/components/object-field.vue":()=>T(()=>import("./object-field.BWIlH5wS.js"),__vite__mapDeps([19,3,1,4,13,6,7,8,9])),"../../../demos/api/components/recursion-field-with-component.vue":()=>T(()=>import("./recursion-field-with-component.CjkPrNTC.js"),__vite__mapDeps([20,3,1,4,21,6,11,12,13,5,7,14,9,8])),"../../../demos/api/components/recursion-field.vue":()=>T(()=>import("./recursion-field.CgwMjCaM.js"),__vite__mapDeps([22,3,1,4,11,12,13,5,7,14,8])),"../../../demos/api/components/schema-field-with-schema.vue":()=>T(()=>import("./schema-field-with-schema.BNZEXqrH.js"),__vite__mapDeps([23,3,1,4,11,12,13,5,7,14,8])),"../../../demos/api/components/schema-field.vue":()=>T(()=>import("./schema-field.C33-doHi.js"),__vite__mapDeps([24,3,1,4,11,12,13,5,7,14,8])),"../../../demos/api/components/void-field.vue":()=>T(()=>import("./void-field.BBLC4DlZ.js"),__vite__mapDeps([25,3,1,4,6,14,7,8,17,9])),"../../../demos/api/hooks/use-field-schema.vue":()=>T(()=>import("./use-field-schema.DVlgUP13.js"),__vite__mapDeps([26,3,1,11,12,13,5,7,14,21])),"../../../demos/api/hooks/use-field.vue":()=>T(()=>import("./use-field.DW88-nkr.js"),__vite__mapDeps([27,3,1,4,7,8,17,9])),"../../../demos/api/hooks/use-form-effects.vue":()=>T(()=>import("./use-form-effects.B6MGKEhx.js"),__vite__mapDeps([28,3,1,4,12,7,8])),"../../../demos/api/hooks/use-form.vue":()=>T(()=>import("./use-form.DlCavbcd.js"),__vite__mapDeps([29,3,1,4,6,7,8])),"../../../demos/api/hooks/use-parent-form.vue":()=>T(()=>import("./use-parent-form.DdnzD_l2.js"),__vite__mapDeps([30,3,1,13,14])),"../../../demos/api/shared/connect.vue":()=>T(()=>import("./connect.BkqV6Moc.js"),__vite__mapDeps([31,3,1,4,7,8,17,9])),"../../../demos/api/shared/map-props.vue":()=>T(()=>import("./map-props.BVwDlLFJ.js"),__vite__mapDeps([32,3,1,4,7,8,17,9])),"../../../demos/api/shared/map-read-pretty.vue":()=>T(()=>import("./map-read-pretty.DqIQfVH3.js"),__vite__mapDeps([33,3,1,4,8,7])),"../../../demos/api/shared/observer.vue":()=>T(()=>import("./observer.adrTM0ZD.js"),__vite__mapDeps([34,3,1,4,6,7,8])),"../../../demos/index.vue":()=>T(()=>import("./demos.DcHqf_QW.js"),__vite__mapDeps([35,3,1,4,7,8,17])),"../../../demos/questions/default-slot.vue":()=>T(()=>import("./default-slot.BT6ZDeJa.js"),__vite__mapDeps([36,3,1,4,11,12,13,5,7,14,9])),"../../../demos/questions/events.vue":()=>T(()=>import("./events.CidHu77H.js"),__vite__mapDeps([37,3,1,4,11,12,13,5,7,14,8])),"../../../demos/questions/named-slot.vue":()=>T(()=>import("./named-slot.CHnzFXhY.js"),__vite__mapDeps([38,3,1,4,11,12,13,5,7,14,8])),"../../../demos/questions/scoped-slot.vue":()=>T(()=>import("./scoped-slot.Dssppq7l.js"),__vite__mapDeps([39,3,1,11,12,13,5,7,14]))}),o=Object.assign({"../../../demos/api/components/array-field.vue":Ta,"../../../demos/api/components/expression-scope.vue":Ca,"../../../demos/api/components/field.vue":wa,"../../../demos/api/components/form-consumer.vue":Na,"../../../demos/api/components/form-provider.vue":Ea,"../../../demos/api/components/object-field.vue":Aa,"../../../demos/api/components/recursion-field-with-component.vue":Ba,"../../../demos/api/components/recursion-field.vue":Ma,"../../../demos/api/components/schema-field-with-schema.vue":Oa,"../../../demos/api/components/schema-field.vue":Ha,"../../../demos/api/components/void-field.vue":Da,"../../../demos/api/hooks/use-field-schema.vue":Ra,"../../../demos/api/hooks/use-field.vue":ja,"../../../demos/api/hooks/use-form-effects.vue":qa,"../../../demos/api/hooks/use-form.vue":Ua,"../../../demos/api/hooks/use-parent-form.vue":Ga,"../../../demos/api/shared/connect.vue":za,"../../../demos/api/shared/map-props.vue":Ja,"../../../demos/api/shared/map-read-pretty.vue":Wa,"../../../demos/api/shared/observer.vue":Ka,"../../../demos/index.vue":Ya,"../../../demos/questions/default-slot.vue":Xa,"../../../demos/questions/events.vue":Qa,"../../../demos/questions/named-slot.vue":Za,"../../../demos/questions/scoped-slot.vue":es}),r=y(()=>`../../../demos/${n.demoPath}.vue`),i=Le(t[r.value]),l=V("");D(()=>{l.value=o[r.value]});const m=V(!1);return(p,k)=>{const S=U("ClientOnly");return a(),u(C,null,[d("div",ns,[_(S,null,{fallback:v(()=>[...k[1]||(k[1]=[d("p",null,"loading...",-1)])]),default:v(()=>[_(s(i))]),_:1})]),l.value?(a(),u("div",ts,[d("button",{class:x(["mb-2 rounded-md border border-solid px-3 py-1 text-sm",m.value?"border-gray-300 bg-gray-100 dark:border-gray-600 dark:bg-gray-800":"border-[var(--vp-c-brand)] text-[var(--vp-c-brand)]"]),onClick:k[0]||(k[0]=g=>m.value=!m.value)},I(m.value?"Hide code":"View code"),3),m.value?(a(),u("div",os,[d("pre",null,[d("code",null,I(l.value),1)])])):f("",!0)])):f("",!0)],64)}}}),ss={...xa,enhanceApp({app:e}){e.component("Previewer",rs)}};export{dr as c,ss as t,$ as u};
