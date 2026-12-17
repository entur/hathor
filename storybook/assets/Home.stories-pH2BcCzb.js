import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DWZGtNDy.js";import{n,t as r}from"./mockOrganisations-CF4D-wT8.js";import{a as i,i as a,n as o,r as s,t as c}from"./appStory-CsbjXNFN.js";import{M as l,j as u}from"./ActionPanel-DAm82IeI.js";import{n as d,u as f}from"./chunk-Z7SQORRT-Cf-OVrFH.js";var p,m,h,g,_,v,y;function b(){return(b=e((()=>{f(),i(),r(),u(),s(),p=t(),m={title:`pages/Home`,component:a,parameters:{layout:`fullscreen`,docs:{description:{component:`Flat, left-aligned registry dashboard: hero band + overview metric strip + browse/create tile grids; no elevated or bordered cards. Domain glyphs reuse the nav rail's MenuIcon sprite, so the home view and side menu render the same iconset.`}}},decorators:[l(),n()]},h=e=>(0,p.jsx)(d,{children:(0,p.jsx)(e,{})}),g={decorators:h},_={decorators:h,globals:{viewport:{value:`mobile1`,isRotated:!1}}},v={...c,render:()=>(0,p.jsx)(o,{path:`/`})},y=[`Default`,`Mobile`,`Complete`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  decorators: inMemoryRouter
}`,...g.parameters?.docs?.source},description:{story:`Default dashboard at full width.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  decorators: inMemoryRouter,
  globals: {
    viewport: {
      value: 'mobile1',
      isRotated: false
    }
  }
}`,..._.parameters?.docs?.source},description:{story:"Mobile layout: the `mobile1` viewport narrows the canvas below the `sm`\nbreakpoint, so the metric strip and browse/create grids collapse to a single\ncolumn.",..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  ...APP_STORY_META,
  render: () => <AppAt path="/" />
}`,...v.parameters?.docs?.source},description:{story:"The whole app on `/`: Header and Menu around Home. Its links work — a card opens\nthe collection, Edit its form page — on the e2e fixtures.",...v.parameters?.docs?.description}}}})))()}b();export{v as Complete,g as Default,_ as Mobile,y as __namedExportsOrder,m as default};