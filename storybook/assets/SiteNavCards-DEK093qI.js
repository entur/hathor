import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t,Bn as n,_t as r,et as i,pt as a,tt as ee}from"./iframe-DGDtU8xY.js";import{n as o,t as s}from"./Box-DL6-ZFwJ.js";import{n as te,t as c}from"./Skeleton-D3Zn4uIO.js";import{n as ne,t as l}from"./Typography-BCfwavba.js";import{n as u,t as d}from"./Divider-DPSQijtB.js";import{n as f,t as p}from"./useTranslation-Dr36GdgR.js";import{t as m,u as h}from"./chunk-Z7SQORRT-0OVtdyX6.js";import{n as g,t as _}from"./MenuIcon-ByAxeSdX.js";import{n as v,t as y}from"./featureFlags-VnPcn_cL.js";import{n as b,t as re}from"./Add-FYJ2Bz3Z.js";import{n as x,t as S}from"./SquareButton-DxH-AVvv.js";import{n as C,t as w}from"./colorOver-CuFk7amj.js";import{n as ie,t as ae}from"./srOnly-jcaQSIPD.js";var T,E,D;function O(){return(O=e((()=>{T=600,E=(e,t)=>()=>new Promise(n=>setTimeout(()=>n(e),T*(t+1))),D=[{id:`vehicleTypes`,icon:`vehicleTypes`,path:`/vehicle-types`,titleKey:`home.features.vehicletypes.headline`,descKey:`home.features.vehicletypes.description`,statKey:`home.stat.vehicleTypes`,createKey:`home.createNew.vehicleType`,count:E(142,0)},{id:`vehicles`,icon:`vehicles`,path:`/vehicles`,titleKey:`vehicles.title`,descKey:`home.nav.vehicles.desc`,statKey:`home.stat.vehicles`,createKey:`home.createNew.vehicle`,count:E(3870,1)},{id:`deckPlans`,icon:`deckPlans`,path:`/deck-plans`,titleKey:`home.features.deckplans.headline`,descKey:`home.features.deckplans.description`,statKey:`home.stat.deckPlans`,createKey:`home.createNew.deckPlan`,count:E(58,2),flag:`DeckPlans`}]})))()}function k({ctx:e,types:t=D}){let{t:n}=f();return(0,L.jsx)(s,{component:`section`,"aria-label":n(`home.overview`),sx:{display:`grid`,gridTemplateColumns:{xs:`1fr`,sm:`repeat(3, 1fr)`},gap:2},children:t.map(t=>(0,L.jsxs)(s,{sx:{p:2.5,borderRadius:V,bgcolor:`action.hover`},children:[(0,L.jsxs)(s,{sx:{display:`flex`,alignItems:`center`,gap:1,mb:1,color:`text.secondary`},children:[(0,L.jsx)(_,{name:t.icon,size:ue}),(0,L.jsx)(l,{variant:`overline`,sx:{letterSpacing:`0.08em`},children:n(t.statKey)})]}),(0,L.jsx)(P,{fn:t.count,ctx:e})]},t.id))})}function A({types:e=D}){let{t}=f();return(0,L.jsxs)(s,{component:`section`,children:[(0,L.jsx)(l,{variant:`h6`,component:`h2`,sx:{mb:2},children:t(`home.browse`)}),(0,L.jsx)(s,{sx:{display:`grid`,gridTemplateColumns:{xs:`1fr`,sm:`repeat(2, 1fr)`,md:`repeat(3, 1fr)`},gap:2},children:e.map(e=>(0,L.jsx)(ce,{to:e.path,icon:e.icon,title:t(e.titleKey),desc:t(e.descKey)},e.id))})]})}function j({types:e=D}){let{t}=f();return(0,L.jsxs)(s,{component:`section`,children:[(0,L.jsx)(l,{variant:`h6`,component:`h2`,sx:{mb:2},children:t(`home.createNew.title`)}),(0,L.jsx)(s,{sx:{display:`flex`,flexWrap:`wrap`,alignItems:`stretch`,borderRadius:V,bgcolor:`background.paper`,border:1,borderColor:`divider`,overflow:`hidden`},children:e.map((e,n)=>(0,L.jsxs)(I.Fragment,{children:[n>0&&(0,L.jsx)(d,{flexItem:!0,orientation:`vertical`,sx:{display:{xs:`none`,sm:`block`}}}),(0,L.jsx)(le,{to:Q(e.path),icon:e.icon,label:t(e.createKey)})]},e.id))})]})}function M({ctx:e,types:t=D,...n}){let r={...fe,...pe(n)},{t:i}=f();return(0,L.jsx)(s,{component:`section`,"aria-label":i(`home.browse`),sx:{display:`grid`,gridTemplateColumns:{xs:`1fr`,md:`repeat(${t.length}, 1fr)`},gap:W,containerType:`inline-size`},children:t.map((n,i)=>(0,L.jsx)(se,{type:n,ctx:e,idx:i,n:t.length,look:r},n.id))})}function N({variant:e=`combo`,...t}){let n=v(),r=(t.types??D).filter(e=>n(e.flag));return e===`combo`?(0,L.jsx)(M,{...t,types:r}):(0,L.jsxs)(s,{sx:{display:`flex`,flexDirection:`column`,gap:H},children:[(0,L.jsx)(k,{ctx:t.ctx,types:r}),(0,L.jsx)(A,{types:r}),(0,L.jsx)(j,{types:r})]})}function oe(e,t){let[n,r]=(0,I.useState)({st:`pending`});return(0,I.useEffect)(()=>{let n=!0;return r({st:`pending`}),e(t).then(e=>n&&r({st:`ok`,n:e}),()=>n&&r({st:`err`})),()=>{n=!1}},[e,t]),n}function P({fn:e,ctx:t}){let{t:n,i18n:r}=f(),i=oe(e,t),a=i.st===`err`;return(0,L.jsx)(l,{variant:`h4`,sx:{lineHeight:1,...a&&{color:`text.disabled`}},title:a?n(`home.countUnavailable`):void 0,"data-testid":i.st===`pending`?`site-count-pending`:a?`site-count-err`:void 0,children:i.st===`ok`?i.n.toLocaleString(r.language):a?(0,L.jsxs)(L.Fragment,{children:[(0,L.jsx)(`span`,{"aria-hidden":`true`,children:`—`}),(0,L.jsx)(s,{component:`span`,sx:ae,children:n(`home.countUnavailable`)})]}):(0,L.jsx)(c,{width:U})})}function se({type:e,ctx:t,idx:n,n:r,look:{counts:i,iconSize:a,bgURL:o,ink:te,busOpacity:c,createAlign:ne,halo:u,bg:p,hoverBg:h}}){let{t:g}=f(),_=ee(),v=Z(_,p),y=Z(_,h),b=C(_.palette.background.default,v),x=C(b,y),w={position:`relative`,textDecoration:`none`,transition:_.transitions.create(`background-color`,{duration:K}),"--halo":b,textShadow:u?G.map(e=>`0 0 ${e}px var(--halo)`).join(`, `):`none`,"&:hover":{bgcolor:y,"--halo":x},"& > *":{position:`relative`,zIndex:2}};return(0,L.jsxs)(s,{sx:{display:`flex`,flexDirection:`column`,borderRadius:V,bgcolor:v,overflow:`hidden`,position:`relative`,isolation:`isolate`,"&::before":o===`none`?void 0:{content:`""`,position:`absolute`,inset:0,zIndex:1,pointerEvents:`none`,backgroundImage:`url(${o})`,backgroundRepeat:`no-repeat`,backgroundSize:`100cqw auto`,backgroundPosition:`center ${J}`,[_.breakpoints.up(`md`)]:{backgroundPosition:me(n,r,_.spacing(W))},...Y[te],...c!==void 0&&{opacity:c}}},children:[(0,L.jsxs)(s,{component:m,to:e.path,sx:{...w,flex:1,display:`flex`,flexDirection:`column`,gap:1.25,p:2.5,color:`text.primary`},children:[(0,L.jsxs)(s,{sx:{display:`flex`,alignItems:`center`,gap:1},children:[(0,L.jsx)(F,{name:e.icon,size:a}),(0,L.jsx)(l,{variant:`subtitle1`,sx:{fontWeight:`fontWeightBold`},children:g(e.titleKey)})]}),i&&(0,L.jsx)(P,{fn:e.count,ctx:t}),(0,L.jsx)(l,{variant:`body2`,sx:{color:`text.secondary`},children:g(e.descKey)})]}),(0,L.jsx)(d,{}),(0,L.jsx)(s,{sx:{position:`relative`,zIndex:2,display:`flex`,justifyContent:ne===`right`?`flex-end`:`flex-start`,px:2.5,py:1.5},children:(0,L.jsx)(S,{icon:(0,L.jsx)(re,{}),size:`small`,to:Q(e.path),"aria-label":`${g(`home.createNew.title`)} ${g(e.createKey)}`,children:g(e.createKey)})})]})}function ce({to:e,icon:t,title:n,desc:r}){return(0,L.jsxs)(s,{component:m,to:e,sx:{display:`flex`,flexDirection:`column`,gap:1.25,p:2.5,borderRadius:V,textDecoration:`none`,color:`text.primary`,bgcolor:`action.hover`,transition:e=>e.transitions.create([`background-color`,`transform`],{duration:K}),"&:hover":{bgcolor:`action.selected`,transform:`translateY(-2px)`}},children:[(0,L.jsx)(F,{name:t,size:R}),(0,L.jsx)(l,{variant:`subtitle1`,sx:{fontWeight:`fontWeightBold`},children:n}),(0,L.jsx)(l,{variant:`body2`,sx:{color:`text.secondary`},children:r})]})}function le({to:e,icon:t,label:n}){return(0,L.jsx)(s,{sx:{flex:{xs:`1 1 100%`,sm:`1 1 0`},display:`flex`,p:2.5},children:(0,L.jsx)(S,{icon:(0,L.jsx)(F,{name:t,size:B}),to:e,children:n})})}function F({name:e,size:t}){return(0,L.jsx)(s,{sx:{color:`primary.main`,display:`flex`},children:(0,L.jsx)(_,{name:e,size:t})})}var I,L,R,ue,z,B,V,H,U,W,G,K,q,J,Y,X,de,Z,Q,fe,pe,me;function $(){return($=e((()=>{o(),u(),te(),ne(),i(),r(),I=n(),h(),p(),b(),g(),x(),O(),y(),ie(),w(),L=t(),R=30,ue=20,z=40,B=22,V=2,H={xs:4,md:6},U=96,W=2,G=[2,4],K=150,q=`/assets/bus-sketch-alpha.png`,J=`75%`,Y={white:{filter:`invert(1)`,opacity:1},black:{filter:`none`,opacity:.1}},X=e=>a(e.palette.primary.main,e.palette.action.selectedOpacity),de=`action.hover`,Z=(e,t)=>{if(typeof t==`function`)return t(e);let[n,r]=t.split(`.`),i=r&&e.palette[n]?.[r];return typeof i==`string`?i:t},Q=e=>`${e}/new`,fe={counts:!1,iconSize:z,bgURL:`none`,ink:`black`,createAlign:`right`,halo:!0,bg:X,hoverBg:de},pe=e=>Object.fromEntries(Object.entries(e).filter(([,e])=>e!==void 0)),me=(e,t,n)=>`calc(0cqw - ${e} * (100cqw + ${n}) / ${t}) ${J}`,k.__docgenInfo={description:"Overview metric strip — flat tiles separated by gaps, no borders.\n@param {LayoutProps} props - `ctx` for the count fetchers; `types` defaults to {@link TYPES}.\n@returns a 3-up (1-up on xs) grid of metric tiles.",methods:[],displayName:`StatStrip`,props:{ctx:{required:!0,tsType:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},description:``},types:{required:!1,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  id: string;
  icon: MenuIconName;
  path: string;
  titleKey: string;
  descKey: string;
  statKey: string;
  createKey: string;
  count: (ctx: CountCtx) => Promise<number>;
  /** Hides the type unless this \`sandboxFeatures\` key is on in config.json. */
  flag?: FeatureFlag;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`icon`,value:{name:`union`,raw:`'home' | 'vehicleTypes' | 'contractualVehicleTypes' | 'vehicles' | 'deckPlans' | 'menu'`,elements:[{name:`literal`,value:`'home'`},{name:`literal`,value:`'vehicleTypes'`},{name:`literal`,value:`'contractualVehicleTypes'`},{name:`literal`,value:`'vehicles'`},{name:`literal`,value:`'deckPlans'`},{name:`literal`,value:`'menu'`}],required:!0}},{key:`path`,value:{name:`string`,required:!0}},{key:`titleKey`,value:{name:`string`,required:!0}},{key:`descKey`,value:{name:`string`,required:!0}},{key:`statKey`,value:{name:`string`,required:!0}},{key:`createKey`,value:{name:`string`,required:!0}},{key:`count`,value:{name:`signature`,type:`function`,raw:`(ctx: CountCtx) => Promise<number>`,signature:{arguments:[{type:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},name:`ctx`}],return:{name:`Promise`,elements:[{name:`number`}],raw:`Promise<number>`}},required:!0}},{key:`flag`,value:{name:`SandboxFeatures`,required:!1},description:"Hides the type unless this `sandboxFeatures` key is on in config.json."}]}}],raw:`SiteType[]`},description:``,defaultValue:{value:`[
  {
    id: 'vehicleTypes',
    icon: 'vehicleTypes',
    path: '/vehicle-types',
    titleKey: 'home.features.vehicletypes.headline',
    descKey: 'home.features.vehicletypes.description',
    statKey: 'home.stat.vehicleTypes',
    createKey: 'home.createNew.vehicleType',
    count: fakeCount(142, 0),
  },
  {
    id: 'vehicles',
    icon: 'vehicles',
    path: '/vehicles',
    titleKey: 'vehicles.title',
    descKey: 'home.nav.vehicles.desc',
    statKey: 'home.stat.vehicles',
    createKey: 'home.createNew.vehicle',
    count: fakeCount(3870, 1),
  },
  {
    id: 'deckPlans',
    icon: 'deckPlans',
    path: '/deck-plans',
    titleKey: 'home.features.deckplans.headline',
    descKey: 'home.features.deckplans.description',
    statKey: 'home.stat.deckPlans',
    createKey: 'home.createNew.deckPlan',
    count: fakeCount(58, 2),
    flag: 'DeckPlans',
  },
]`,computed:!1}}}},A.__docgenInfo={description:`Browse section — headed grid of {@link NavTile}s into the list views.
@param {{ types?: SiteType[] }} props - \`types\` defaults to {@link TYPES}.
@returns the "Browse the registry" section.`,methods:[],displayName:`NavGrid`,props:{types:{required:!1,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  id: string;
  icon: MenuIconName;
  path: string;
  titleKey: string;
  descKey: string;
  statKey: string;
  createKey: string;
  count: (ctx: CountCtx) => Promise<number>;
  /** Hides the type unless this \`sandboxFeatures\` key is on in config.json. */
  flag?: FeatureFlag;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`icon`,value:{name:`union`,raw:`'home' | 'vehicleTypes' | 'contractualVehicleTypes' | 'vehicles' | 'deckPlans' | 'menu'`,elements:[{name:`literal`,value:`'home'`},{name:`literal`,value:`'vehicleTypes'`},{name:`literal`,value:`'contractualVehicleTypes'`},{name:`literal`,value:`'vehicles'`},{name:`literal`,value:`'deckPlans'`},{name:`literal`,value:`'menu'`}],required:!0}},{key:`path`,value:{name:`string`,required:!0}},{key:`titleKey`,value:{name:`string`,required:!0}},{key:`descKey`,value:{name:`string`,required:!0}},{key:`statKey`,value:{name:`string`,required:!0}},{key:`createKey`,value:{name:`string`,required:!0}},{key:`count`,value:{name:`signature`,type:`function`,raw:`(ctx: CountCtx) => Promise<number>`,signature:{arguments:[{type:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},name:`ctx`}],return:{name:`Promise`,elements:[{name:`number`}],raw:`Promise<number>`}},required:!0}},{key:`flag`,value:{name:`SandboxFeatures`,required:!1},description:"Hides the type unless this `sandboxFeatures` key is on in config.json."}]}}],raw:`SiteType[]`},description:``,defaultValue:{value:`[
  {
    id: 'vehicleTypes',
    icon: 'vehicleTypes',
    path: '/vehicle-types',
    titleKey: 'home.features.vehicletypes.headline',
    descKey: 'home.features.vehicletypes.description',
    statKey: 'home.stat.vehicleTypes',
    createKey: 'home.createNew.vehicleType',
    count: fakeCount(142, 0),
  },
  {
    id: 'vehicles',
    icon: 'vehicles',
    path: '/vehicles',
    titleKey: 'vehicles.title',
    descKey: 'home.nav.vehicles.desc',
    statKey: 'home.stat.vehicles',
    createKey: 'home.createNew.vehicle',
    count: fakeCount(3870, 1),
  },
  {
    id: 'deckPlans',
    icon: 'deckPlans',
    path: '/deck-plans',
    titleKey: 'home.features.deckplans.headline',
    descKey: 'home.features.deckplans.description',
    statKey: 'home.stat.deckPlans',
    createKey: 'home.createNew.deckPlan',
    count: fakeCount(58, 2),
    flag: 'DeckPlans',
  },
]`,computed:!1}}}},j.__docgenInfo={description:`Create section — flat action row of {@link CreateAction}s, divided on sm+.
@param {{ types?: SiteType[] }} props - \`types\` defaults to {@link TYPES}.
@returns the "Create new" section.`,methods:[],displayName:`CreateRow`,props:{types:{required:!1,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  id: string;
  icon: MenuIconName;
  path: string;
  titleKey: string;
  descKey: string;
  statKey: string;
  createKey: string;
  count: (ctx: CountCtx) => Promise<number>;
  /** Hides the type unless this \`sandboxFeatures\` key is on in config.json. */
  flag?: FeatureFlag;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`icon`,value:{name:`union`,raw:`'home' | 'vehicleTypes' | 'contractualVehicleTypes' | 'vehicles' | 'deckPlans' | 'menu'`,elements:[{name:`literal`,value:`'home'`},{name:`literal`,value:`'vehicleTypes'`},{name:`literal`,value:`'contractualVehicleTypes'`},{name:`literal`,value:`'vehicles'`},{name:`literal`,value:`'deckPlans'`},{name:`literal`,value:`'menu'`}],required:!0}},{key:`path`,value:{name:`string`,required:!0}},{key:`titleKey`,value:{name:`string`,required:!0}},{key:`descKey`,value:{name:`string`,required:!0}},{key:`statKey`,value:{name:`string`,required:!0}},{key:`createKey`,value:{name:`string`,required:!0}},{key:`count`,value:{name:`signature`,type:`function`,raw:`(ctx: CountCtx) => Promise<number>`,signature:{arguments:[{type:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},name:`ctx`}],return:{name:`Promise`,elements:[{name:`number`}],raw:`Promise<number>`}},required:!0}},{key:`flag`,value:{name:`SandboxFeatures`,required:!1},description:"Hides the type unless this `sandboxFeatures` key is on in config.json."}]}}],raw:`SiteType[]`},description:``,defaultValue:{value:`[
  {
    id: 'vehicleTypes',
    icon: 'vehicleTypes',
    path: '/vehicle-types',
    titleKey: 'home.features.vehicletypes.headline',
    descKey: 'home.features.vehicletypes.description',
    statKey: 'home.stat.vehicleTypes',
    createKey: 'home.createNew.vehicleType',
    count: fakeCount(142, 0),
  },
  {
    id: 'vehicles',
    icon: 'vehicles',
    path: '/vehicles',
    titleKey: 'vehicles.title',
    descKey: 'home.nav.vehicles.desc',
    statKey: 'home.stat.vehicles',
    createKey: 'home.createNew.vehicle',
    count: fakeCount(3870, 1),
  },
  {
    id: 'deckPlans',
    icon: 'deckPlans',
    path: '/deck-plans',
    titleKey: 'home.features.deckplans.headline',
    descKey: 'home.features.deckplans.description',
    statKey: 'home.stat.deckPlans',
    createKey: 'home.createNew.deckPlan',
    count: fakeCount(58, 2),
    flag: 'DeckPlans',
  },
]`,computed:!1}}}},M.__docgenInfo={description:`Combo strip — one {@link ComboCard} per type: count + browse link on top,
create action in a divided footer. 1-up below md, 3-up from md.
@param {ComboProps} props - \`ctx\` for the count fetchers; \`types\` defaults to
  {@link TYPES}; remaining {@link ComboLook} toggles default to {@link DEF_LOOK}.
@returns the equal-height card grid.`,methods:[],displayName:`ComboStrip`,props:{ctx:{required:!0,tsType:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},description:``},types:{required:!1,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  id: string;
  icon: MenuIconName;
  path: string;
  titleKey: string;
  descKey: string;
  statKey: string;
  createKey: string;
  count: (ctx: CountCtx) => Promise<number>;
  /** Hides the type unless this \`sandboxFeatures\` key is on in config.json. */
  flag?: FeatureFlag;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`icon`,value:{name:`union`,raw:`'home' | 'vehicleTypes' | 'contractualVehicleTypes' | 'vehicles' | 'deckPlans' | 'menu'`,elements:[{name:`literal`,value:`'home'`},{name:`literal`,value:`'vehicleTypes'`},{name:`literal`,value:`'contractualVehicleTypes'`},{name:`literal`,value:`'vehicles'`},{name:`literal`,value:`'deckPlans'`},{name:`literal`,value:`'menu'`}],required:!0}},{key:`path`,value:{name:`string`,required:!0}},{key:`titleKey`,value:{name:`string`,required:!0}},{key:`descKey`,value:{name:`string`,required:!0}},{key:`statKey`,value:{name:`string`,required:!0}},{key:`createKey`,value:{name:`string`,required:!0}},{key:`count`,value:{name:`signature`,type:`function`,raw:`(ctx: CountCtx) => Promise<number>`,signature:{arguments:[{type:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},name:`ctx`}],return:{name:`Promise`,elements:[{name:`number`}],raw:`Promise<number>`}},required:!0}},{key:`flag`,value:{name:`SandboxFeatures`,required:!1},description:"Hides the type unless this `sandboxFeatures` key is on in config.json."}]}}],raw:`SiteType[]`},description:``,defaultValue:{value:`[
  {
    id: 'vehicleTypes',
    icon: 'vehicleTypes',
    path: '/vehicle-types',
    titleKey: 'home.features.vehicletypes.headline',
    descKey: 'home.features.vehicletypes.description',
    statKey: 'home.stat.vehicleTypes',
    createKey: 'home.createNew.vehicleType',
    count: fakeCount(142, 0),
  },
  {
    id: 'vehicles',
    icon: 'vehicles',
    path: '/vehicles',
    titleKey: 'vehicles.title',
    descKey: 'home.nav.vehicles.desc',
    statKey: 'home.stat.vehicles',
    createKey: 'home.createNew.vehicle',
    count: fakeCount(3870, 1),
  },
  {
    id: 'deckPlans',
    icon: 'deckPlans',
    path: '/deck-plans',
    titleKey: 'home.features.deckplans.headline',
    descKey: 'home.features.deckplans.description',
    statKey: 'home.stat.deckPlans',
    createKey: 'home.createNew.deckPlan',
    count: fakeCount(58, 2),
    flag: 'DeckPlans',
  },
]`,computed:!1}}}},N.__docgenInfo={description:`The Home dashboard's org-gated body. Types whose feature flag is off are dropped
here, before any layout sees them.
@param {ComboProps & { variant?: 'combo' | 'rows' }} props - \`variant\` picks the
  layout (default \`combo\`); look toggles apply to combo only (see {@link ComboStrip}).
@returns the combo strip, or the metric strip + browse grid + create row stacked.`,methods:[],displayName:`SiteNavCards`,props:{ctx:{required:!0,tsType:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},description:``},types:{required:!1,tsType:{name:`Array`,elements:[{name:`signature`,type:`object`,raw:`{
  id: string;
  icon: MenuIconName;
  path: string;
  titleKey: string;
  descKey: string;
  statKey: string;
  createKey: string;
  count: (ctx: CountCtx) => Promise<number>;
  /** Hides the type unless this \`sandboxFeatures\` key is on in config.json. */
  flag?: FeatureFlag;
}`,signature:{properties:[{key:`id`,value:{name:`string`,required:!0}},{key:`icon`,value:{name:`union`,raw:`'home' | 'vehicleTypes' | 'contractualVehicleTypes' | 'vehicles' | 'deckPlans' | 'menu'`,elements:[{name:`literal`,value:`'home'`},{name:`literal`,value:`'vehicleTypes'`},{name:`literal`,value:`'contractualVehicleTypes'`},{name:`literal`,value:`'vehicles'`},{name:`literal`,value:`'deckPlans'`},{name:`literal`,value:`'menu'`}],required:!0}},{key:`path`,value:{name:`string`,required:!0}},{key:`titleKey`,value:{name:`string`,required:!0}},{key:`descKey`,value:{name:`string`,required:!0}},{key:`statKey`,value:{name:`string`,required:!0}},{key:`createKey`,value:{name:`string`,required:!0}},{key:`count`,value:{name:`signature`,type:`function`,raw:`(ctx: CountCtx) => Promise<number>`,signature:{arguments:[{type:{name:`signature`,type:`object`,raw:`{
  apiUrl?: string;
  getToken: () => Promise<string | null>;
  org?: string;
}`,signature:{properties:[{key:`apiUrl`,value:{name:`string`,required:!1}},{key:`getToken`,value:{name:`signature`,type:`function`,raw:`() => Promise<string | null>`,signature:{arguments:[],return:{name:`Promise`,elements:[{name:`union`,raw:`string | null`,elements:[{name:`string`},{name:`null`}]}],raw:`Promise<string | null>`}},required:!0}},{key:`org`,value:{name:`string`,required:!1}}]}},name:`ctx`}],return:{name:`Promise`,elements:[{name:`number`}],raw:`Promise<number>`}},required:!0}},{key:`flag`,value:{name:`SandboxFeatures`,required:!1},description:"Hides the type unless this `sandboxFeatures` key is on in config.json."}]}}],raw:`SiteType[]`},description:``},variant:{required:!1,tsType:{name:`union`,raw:`'combo' | 'rows'`,elements:[{name:`literal`,value:`'combo'`},{name:`literal`,value:`'rows'`}]},description:``,defaultValue:{value:`'combo'`,computed:!1}}}}})))()}export{N as a,D as c,A as i,O as l,M as n,k as o,j as r,$ as s,q as t};