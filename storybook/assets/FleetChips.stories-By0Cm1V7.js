import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DWZGtNDy.js";import{n,t as r}from"./Box-ixbS9rVx.js";import{n as i,t as a}from"./Stack-B8Z0b4Qa.js";import{n as o,t as s}from"./registerStyle-iKInicDe.js";import{n as c,t as l}from"./FleetBadge-DYIkarvV.js";import{n as u,t as d}from"./FleetChips-Cp8e24Hu.js";var f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),i(),u(),c(),o(),f=t(),p={name:`Kristiansand bybuss`,contract:`Avtale AVT-2025-114`,detail:`Avtale AVT-2025-114 · koblet til kontraktsflåten Bybuss Kristiansand`},m={name:`Reserve Agder`,detail:`Lokal flåte – ingen avtale`},h={title:`prototypes/Register landing (v7)/Vehicles, fleets and contracts/comps/FleetChips`,component:d,parameters:{docs:{description:{component:`Built for the prototype. The first fleet as a badge (sketch "Flåtemerke v5"), the rest folded into "+N". "+N" opens the sketch's white box on hover, keyboard focus and click, and closes on Escape (WCAG 1.4.13); its name lists every fleet.`}}},decorators:[e=>(0,f.jsx)(r,{sx:{width:256,height:44,px:`12px`,bgcolor:s.surface,display:`flex`},children:(0,f.jsx)(e,{})})]},g={args:{registrationNumber:`EB 12341`,fleets:[p]}},_={args:{registrationNumber:`EB 12347`,fleets:[p,m]}},v={args:{registrationNumber:`EL 10490`,fleets:[]}},y={render:()=>(0,f.jsxs)(a,{sx:{gap:1},children:[(0,f.jsx)(l,{name:`Kristiansand bybuss`}),(0,f.jsx)(r,{sx:{width:90,display:`flex`},children:(0,f.jsx)(l,{name:`Kristiansand bybuss`})})]}),decorators:[e=>(0,f.jsx)(e,{})]},b=[`OneFleet`,`TwoFleets`,`NoFleet`,`Badge`],g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    registrationNumber: 'EB 12341',
    fleets: [KRS]
  }
}`,...g.parameters?.docs?.source},description:{story:`In one fleet: one badge.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    registrationNumber: 'EB 12347',
    fleets: [KRS, RESERVE]
  }
}`,..._.parameters?.docs?.source},description:{story:`In two fleets: a badge and "+1". Hover or tab to "+1" to open the box.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    registrationNumber: 'EL 10490',
    fleets: []
  }
}`,...v.parameters?.docs?.source},description:{story:`In no fleet.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  render: () => <Stack sx={{
    gap: 1
  }}>
      <FleetBadge name="Kristiansand bybuss" />
      <Box sx={{
      width: 90,
      display: 'flex'
    }}>
        <FleetBadge name="Kristiansand bybuss" />
      </Box>
    </Stack>,
  decorators: [Story => <Story />]
}`,...y.parameters?.docs?.source},description:{story:`The badge alone, full and in a narrow cell (ellipsis).`,...y.parameters?.docs?.description}}}})))()}x();export{y as Badge,v as NoFleet,g as OneFleet,_ as TwoFleets,b as __namedExportsOrder,h as default};