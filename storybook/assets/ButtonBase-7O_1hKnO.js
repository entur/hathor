import{n as e,o as t}from"./rolldown-runtime-BCiCTKAo.js";import{t as n}from"./react-BWPDF9mI.js";import{M as r,f as i,i as a,j as o,lt as s,n as c,o as l,st as u,t as d}from"./DefaultPropsProvider-Cbz3kD-C.js";import{t as f}from"./jsx-runtime-BB9-612F.js";import{a as p,c as m,i as h,l as g,r as _,s as v,u as y}from"./capitalize-hC3jPAjx.js";import{C as b,S as x,a as S,c as ee,d as C,f as w,i as T,l as te,n as E,p as D,r as ne,s as O,u as k}from"./useTimeout-FqeJFs19.js";function re(e){return g(`MuiButtonBase`,e)}var A;function j(){return(j=e((()=>{m(),y(),A=v(`MuiButtonBase`,[`root`,`disabled`,`focusVisible`])})))()}function ie(e){let{focusableWhenDisabled:t,disabled:n,composite:r=!1,tabIndex:i=0,isNativeButton:a}=e,o=r&&t!==!1,s=r&&t===!1;return M.useMemo(()=>{let e={onKeyDown(e){n&&t&&e.key!==`Tab`&&e.preventDefault()}};return r||(e.tabIndex=i,!a&&n&&(e.tabIndex=t?i:-1)),(a&&(t||o)||!a&&n)&&(e[`aria-disabled`]=n),a&&(!t||s)&&(e.disabled=n),e},[r,n,t,o,s,a,i])}var M;function N(){return(N=e((()=>{M=t(n(),1)})))()}function ae(e){let{nativeButton:t,nativeButtonProp:n,internalNativeButton:r=t,allowInferredHostMismatch:i=!1,disabled:a,type:o,hasFormAction:s=!1,tabIndex:c=0,focusableWhenDisabled:l,stopEventPropagation:u=!1,onBeforeKeyDown:d,onBeforeKeyUp:f}=e,p=P.useRef(null),m=l===!0,h=ie({focusableWhenDisabled:m,disabled:a,isNativeButton:t,tabIndex:c}),g=P.useCallback(()=>{let e=p.current;return e==null?t:e.tagName===`BUTTON`||!!(e.tagName===`A`&&e.href)},[t]),_=P.useMemo(()=>{let e=m?{}:{tabIndex:a?-1:c};return t?(e.type=o===void 0&&!s?`button`:o,m||(e.disabled=a)):(e.role=`button`,!m&&a&&(e[`aria-disabled`]=a)),m?{...e,...h}:e},[a,m,h,s,t,c,o]);return{getButtonProps:P.useCallback((e=oe)=>{let{onClick:t,onKeyDown:n,onKeyUp:r,...i}=e,o=e=>{u&&e.stopPropagation(),a?e.preventDefault():t?.(e)},s=e=>{m&&h.onKeyDown(e),a||(d?.(e),n?.(e),e.defaultMuiPrevented||e.target!==e.currentTarget||g()||(e.key===` `?e.preventDefault():e.key===`Enter`&&(e.preventDefault(),e.currentTarget.click())))},c=e=>{a||(f?.(e),r?.(e),e.defaultMuiPrevented||e.target!==e.currentTarget||g()||e.key!==` `||e.defaultPrevented||e.currentTarget.click())};return{..._,...i,onClick:o,onKeyDown:s,onKeyUp:c}},[_,a,m,h,g,d,f,u]),rootRef:p}}var P,oe;function F(){return(F=e((()=>{P=t(n(),1),N(),oe={}})))()}function se(){return ce.use()}function I(){let e,t,n=new Promise((n,r)=>{e=n,t=r});return n.resolve=e,n.reject=t,n}var L,ce;function R(){return(R=e((()=>{L=t(n(),1),k(),ce=class e{ref={current:null};shouldMount=!1;mounted=null;didMount=!1;setShouldMount=null;static create(){return new e}static use(){let t=C(e.create).current,[n,r]=L.useState(!1);return t.shouldMount=n,t.setShouldMount=r,L.useEffect(t.mountEffect,[n]),t}mount(){return this.mounted||(this.mounted=I(),this.shouldMount=!0,this.setShouldMount(this.shouldMount)),this.mounted}mountEffect=()=>{this.shouldMount&&!this.didMount&&(this.ref.current!==null&&(this.didMount=!0),this.mounted.resolve())};start(...e){this.mount().then(()=>this.ref.current?.start(...e))}stop(...e){this.mount().then(()=>this.ref.current?.stop(...e))}pulsate(...e){this.mount().then(()=>this.ref.current?.pulsate(...e))}}})))()}function le(e){let{className:t,classes:n,pulsate:r=!1,rippleX:i,rippleY:a,rippleSize:s,in:c,onExited:l,timeout:u}=e,[d,f]=z.useState(!1),p=ne(),m=z.useRef(!1),h=z.useRef(l);h.current=l;let g=l!=null,_=o(t,n.ripple,n.rippleVisible,r&&n.ripplePulsate),v={width:s,height:s,top:-(s/2)+a,left:-(s/2)+i},y=o(n.child,d&&n.childLeaving,r&&n.childPulsate);return!c&&!d&&f(!0),z.useEffect(()=>{!c&&g?m.current||(m.current=!0,p.start(u,()=>{m.current=!1,h.current?.()})):(m.current=!1,p.clear())},[p,g,c,u]),(0,B.jsx)(`span`,{className:_,style:v,children:(0,B.jsx)(`span`,{className:y})})}var z,B;function V(){return(V=e((()=>{z=t(n(),1),r(),E(),B=f()})))()}var H;function U(){return(U=e((()=>{m(),H=v(`MuiTouchRipple`,[`root`,`ripple`,`rippleVisible`,`ripplePulsate`,`child`,`childLeaving`,`childPulsate`])})))()}function W(e,t){let n=new Set(t),r=new Map,i=[];for(let t of e)n.has(t)?i.length>0&&(r.set(t,i),i=[]):i.push(t);let a=[];for(let e of t){let t=r.get(e);t&&a.push(...t),a.push(e)}return a.push(...i),a}function ue({event:e,element:t,center:n}){let r=t?t.getBoundingClientRect():{width:0,height:0,left:0,top:0},i,a;if(n||e===void 0||e.clientX===0&&e.clientY===0||!e.clientX&&!e.touches)i=Math.round(r.width/2),a=Math.round(r.height/2);else{let{clientX:t,clientY:n}=e.touches&&e.touches.length>0?e.touches[0]:e;i=Math.round(t-r.left),a=Math.round(n-r.top)}let o;if(n)o=Math.sqrt((2*r.width**2+r.height**2)/3),o%2==0&&(o+=1);else{let e=Math.max(Math.abs((t?t.clientWidth:0)-i),i)*2+2,n=Math.max(Math.abs((t?t.clientHeight:0)-a),a)*2+2;o=Math.sqrt(e**2+n**2)}return{rippleX:i,rippleY:a,rippleSize:o}}function de(e){if(e.motion.reducedMotion===`always`)return null;let t=u`
    &.${H.rippleVisible} {
      animation-name: ${fe};
      animation-duration: ${q}ms;
      animation-timing-function: ${e.transitions.easing.easeInOut};
    }

    &.${H.ripplePulsate} {
      animation-duration: ${e.transitions.duration.shorter}ms;
    }

    & .${H.childLeaving} {
      animation-name: ${pe};
      animation-duration: ${q}ms;
      animation-timing-function: ${e.transitions.easing.easeInOut};
    }

    & .${H.childPulsate} {
      animation-name: ${me};
      animation-duration: 2500ms;
      animation-timing-function: ${e.transitions.easing.easeInOut};
      animation-iteration-count: infinite;
      animation-delay: 200ms;
    }
  `;return e.motion.reducedMotion===`system`?u`
      @media (prefers-reduced-motion: no-preference) {
        ${t}
      }
    `:t}var G,K,q,J,Y,X,fe,pe,me,he,ge,_e;function ve(){return(ve=e((()=>{G=t(n(),1),r(),T(),E(),a(),d(),V(),U(),w(),ee(),K=f(),q=550,J={},Y=[],X=()=>{},fe=s`
  0% {
    transform: scale(0);
    opacity: 0.1;
  }

  100% {
    transform: scale(1);
    opacity: 0.3;
  }
`,pe=s`
  0% {
    opacity: 1;
  }

  100% {
    opacity: 0;
  }
`,me=s`
  0% {
    transform: scale(1);
  }

  50% {
    transform: scale(0.92);
  }

  100% {
    transform: scale(1);
  }
`,he=l(`span`,{name:`MuiTouchRipple`,slot:`Root`})({overflow:`hidden`,pointerEvents:`none`,position:`absolute`,zIndex:0,top:0,right:0,bottom:0,left:0,borderRadius:`inherit`}),ge=l(le,{name:`MuiTouchRipple`,slot:`Ripple`})`
  opacity: 0;
  position: absolute;

  &.${H.rippleVisible} {
    opacity: 0.3;
    transform: scale(1);
  }

  /*
   * Order matters: 'child', 'childLeaving' and 'childPulsate' apply to the same
   * element with equal specificity, so the later rule wins. 'child' must come
   * before 'childLeaving' so the leaving 'opacity: 0' takes precedence. A focus
   * (pulsate) ripple keeps 'pulsateKeyframe' (no opacity animation) on exit, so
   * it relies on this static 'opacity: 0' to disappear on blur instead of
   * lingering until removal.
   */
  & .${H.child} {
    opacity: 1;
    display: block;
    width: 100%;
    height: 100%;
    border-radius: 50%;
    background-color: currentColor;
  }

  & .${H.childLeaving} {
    opacity: 0;
  }

  & .${H.childPulsate} {
    position: absolute;
    /* @noflip */
    left: 0px;
    top: 0;
  }

  ${({theme:e})=>de(e)}
`,_e=G.forwardRef(function(e,t){let n=c({props:e,name:`MuiTouchRipple`}),r=i(),a=te(r.motion.reducedMotion,!1),{center:s=!1,classes:l=J,className:u,...d}=n,[f,p]=G.useState({items:Y,order:Y}),m=f.items,h=G.useRef(0),g=G.useRef(null),_=G.useRef(!1);S(()=>(_.current=!0,()=>{_.current=!1})),G.useEffect(()=>{g.current&&=(g.current(),null)},[m]);let v=G.useRef(!1),y=ne(),b=G.useRef(null),x=G.useRef(null),ee=D(e=>{_.current&&p(t=>{let n=t.items.filter(t=>t.key!==e);return{items:n,order:W(t.order.filter(t=>t!==e),n.filter(e=>!e.exiting).map(e=>e.key))}})}),C=D(e=>{let{pulsate:t,rippleX:n,rippleY:r,rippleSize:i,cb:a}=e,o=h.current;h.current+=1,p(e=>{let a=[...e.items,{key:o,pulsate:t,rippleX:n,rippleY:r,rippleSize:i,exiting:!1}];return{items:a,order:W(e.order,a.filter(e=>!e.exiting).map(e=>e.key))}}),g.current=a}),w=D((e=J,t=J,n=X)=>{let{pulsate:r=!1,center:i=s||t.pulsate,fakeElement:a=!1}=t;if(e?.type===`mousedown`&&v.current){v.current=!1;return}e?.type===`touchstart`&&(v.current=!0);let{rippleX:o,rippleY:c,rippleSize:l}=ue({event:e,element:a?null:x.current,center:i});e?.touches?b.current===null&&(b.current=()=>{C({pulsate:r,rippleX:o,rippleY:c,rippleSize:l,cb:n})},y.start(80,()=>{b.current&&=(b.current(),null)})):C({pulsate:r,rippleX:o,rippleY:c,rippleSize:l,cb:n})}),T=D(()=>{w(J,{pulsate:!0})}),E=D((e,t)=>{y.clear(),e?.type===`touchend`&&b.current?(b.current(),b.current=null,y.start(0,()=>{E(e,t)})):(b.current=null,p(e=>{let t=e.items.findIndex(e=>!e.exiting);if(t===-1)return e;let n=e.items.slice();return n[t]={...n[t],exiting:!0},{items:n,order:W(e.order,n.filter(e=>!e.exiting).map(e=>e.key))}}),g.current=t)});G.useImperativeHandle(t,()=>({pulsate:T,start:w,stop:E}),[T,w,E]);let O=new Map(m.map(e=>[e.key,e])),k=f.order.map(e=>O.get(e)).filter(Boolean);return(0,K.jsx)(he,{className:o(H.root,l.root,u),ref:x,...d,children:k.map(e=>(0,K.jsx)(ge,{classes:{ripple:o(l.ripple,H.ripple),rippleVisible:o(l.rippleVisible,H.rippleVisible),ripplePulsate:o(l.ripplePulsate,H.ripplePulsate),child:o(l.child,H.child),childLeaving:o(l.childLeaving,H.childLeaving),childPulsate:o(l.childPulsate,H.childPulsate)},timeout:a.shouldReduceMotion?0:q,pulsate:e.pulsate,rippleX:e.rippleX,rippleY:e.rippleY,rippleSize:e.rippleSize,in:!e.exiting,onExited:()=>ee(e.key)},e.key))})})})))()}function Z(e,t,n,r=!1){return D(i=>(n&&n(i),r||e[t](i),!0))}var Q,ye,be,xe,Se;function Ce(){return(Ce=e((()=>{Q=t(n(),1),r(),a(),_(),d(),x(),w(),F(),R(),ve(),j(),ye=f(),be=e=>{let{disabled:t,focusVisible:n,focusVisibleClassName:r,suppressFocusVisible:i,classes:a}=e,o=p({root:[`root`,t&&`disabled`,n&&!i&&`focusVisible`]},re,a);return n&&!i&&r&&(o.root+=` ${r}`),o},xe=l(`button`,{name:`MuiButtonBase`,slot:`Root`})(h(({theme:e})=>({display:`inline-flex`,alignItems:`center`,justifyContent:`center`,position:`relative`,boxSizing:`border-box`,WebkitTapHighlightColor:`transparent`,backgroundColor:`transparent`,outline:0,border:0,margin:0,borderRadius:0,padding:0,cursor:`pointer`,userSelect:`none`,verticalAlign:`middle`,MozAppearance:`none`,WebkitAppearance:`none`,textDecoration:`none`,color:`inherit`,"&::-moz-focus-inner":{borderStyle:`none`},[`&.${A.disabled}`]:{pointerEvents:`none`,cursor:`default`},"@media print":{colorAdjust:`exact`},variants:[{props:{internalDisabledThemeFocusVisible:!1},style:e.focusVisible&&{[`&.${A.focusVisible}`]:e.focusVisible}}]}))),Se=Q.forwardRef(function(e,t){let n=c({props:e,name:`MuiButtonBase`}),{action:r,centerRipple:i=!1,children:a,className:s,component:l=`button`,disabled:u=!1,disableRipple:d=!1,disableTouchRipple:f=!1,focusRipple:p=!1,focusVisibleClassName:m,focusableWhenDisabled:h,suppressFocusVisible:g=!1,internalNativeButton:_,internalDisabledThemeFocusVisible:v=!1,LinkComponent:y=`a`,nativeButton:x,onBlur:S,onClick:ee,onContextMenu:C,onDragLeave:w,onFocus:T,onFocusVisible:te,onKeyDown:E,onKeyUp:ne,onMouseDown:k,onMouseLeave:re,onMouseUp:A,onTouchEnd:j,onTouchMove:ie,onTouchStart:M,tabIndex:N=0,TouchRippleProps:P,touchRippleRef:oe,type:F,...I}=n,L=!!(I.href||I.to),ce=!!I.formAction,R=l;R===`button`&&L&&(R=y);let le=typeof R==`string`?R===`button`:_??!1,z=x??le,B=se(),V=b(B.ref,oe),[H,U]=Q.useState(!1);(u||g)&&H&&U(!1);let W=D(e=>{p&&!e.repeat&&H&&e.key===` `&&B.stop(e,()=>{B.start(e)})}),ue=D(e=>{p&&e.key===` `&&H&&!e.defaultPrevented&&B.stop(e,()=>{B.pulsate(e)})}),{getButtonProps:de,rootRef:G}=ae({nativeButton:z,nativeButtonProp:x,internalNativeButton:le,allowInferredHostMismatch:L||typeof R==`string`,disabled:u,type:F,hasFormAction:ce,tabIndex:N,onBeforeKeyDown:W,onBeforeKeyUp:ue}),{onClick:K,onKeyDown:q,onKeyUp:J,...Y}=de({onClick:ee,onKeyDown:E,onKeyUp:ne});Q.useImperativeHandle(r,()=>({focusVisible:()=>{U(!0),G.current.focus()}}),[G]);let X=B.shouldMount&&!d&&!u;Q.useEffect(()=>{H&&p&&!d&&B.pulsate()},[d,p,H,B]);let fe=Z(B,`start`,k,f),pe=Z(B,`stop`,C,f),me=Z(B,`stop`,w,f),he=Z(B,`stop`,A,f),ge=Z(B,`stop`,e=>{H&&e.preventDefault(),re&&re(e)},f),ve=Z(B,`start`,M,f),Se=Z(B,`stop`,j,f),Ce=Z(B,`stop`,ie,f),we=Z(B,`stop`,e=>{O(e.target)||U(!1),S&&S(e)},!1),Te=D(e=>{G.current||=e.currentTarget,!g&&O(e.target)&&(U(!0),te&&te(e)),T&&T(e)}),$={};L&&($.tabIndex=u?-1:N,u&&($[`aria-disabled`]=u),$.type=F);let Ee=b(t,G),De={...n,centerRipple:i,component:l,disabled:u,disableRipple:d,disableTouchRipple:f,focusRipple:p,suppressFocusVisible:g,tabIndex:N,focusVisible:H,internalDisabledThemeFocusVisible:v},Oe=be(De);return(0,ye.jsxs)(xe,{as:R,className:o(Oe.root,s),ownerState:De,onBlur:we,onClick:K,onContextMenu:pe,onFocus:Te,onKeyDown:q,onKeyUp:J,onMouseDown:fe,onMouseLeave:ge,onMouseUp:he,onDragLeave:me,onTouchEnd:Se,onTouchMove:Ce,onTouchStart:ve,ref:Ee,...L?$:Y,...I,children:[a,X?(0,ye.jsx)(_e,{ref:V,center:i,...P}):null]})})})))()}export{j as i,Ce as n,A as r,Se as t};