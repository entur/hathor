import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DGDtU8xY.js";import{n,t as r}from"./Box-DL6-ZFwJ.js";import{n as i,t as a}from"./Stack-D1nKJln8.js";import{n as o,t as s}from"./registerStyle-B7RbZbPY.js";import{n as c,r as l,t as u}from"./FleetChips-CZez2eFB.js";var d,f,p,m,h,g,_,v,y;function b(){return(b=e((()=>{n(),i(),l(),o(),d=t(),f={name:`Kristiansand bybuss`,contract:`Avtale AVT-2025-114`,detail:`Avtale AVT-2025-114 · koblet til kontraktsflåten Bybuss Kristiansand`},p={name:`Reserve Agder`,detail:`Lokal flåte – ingen avtale`},m={title:`prototypes/Register landing (v7)/Vehicles, fleets and contracts/comps/FleetChips`,component:c,parameters:{docs:{description:{component:`Built for the prototype. The first fleet as a badge (sketch "Flåtemerke v5"), the rest folded into "+N". "+N" opens the sketch's white box on hover, keyboard focus and click, and closes on Escape (WCAG 1.4.13); its name lists every fleet.`}}},decorators:[e=>(0,d.jsx)(r,{sx:{width:256,height:44,px:`12px`,bgcolor:s.surface,display:`flex`},children:(0,d.jsx)(e,{})})]},h={args:{registrationNumber:`EB 12341`,fleets:[f]}},g={args:{registrationNumber:`EB 12347`,fleets:[f,p]}},_={args:{registrationNumber:`EL 10490`,fleets:[]}},v={render:()=>(0,d.jsxs)(a,{sx:{gap:1},children:[(0,d.jsx)(u,{name:`Kristiansand bybuss`}),(0,d.jsx)(r,{sx:{width:90,display:`flex`},children:(0,d.jsx)(u,{name:`Kristiansand bybuss`})})]}),decorators:[e=>(0,d.jsx)(e,{})]},y=[`OneFleet`,`TwoFleets`,`NoFleet`,`Badge`],h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    registrationNumber: 'EB 12341',
    fleets: [KRS]
  }
}`,...h.parameters?.docs?.source},description:{story:`In one fleet: one badge.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    registrationNumber: 'EB 12347',
    fleets: [KRS, RESERVE]
  }
}`,...g.parameters?.docs?.source},description:{story:`In two fleets: a badge and "+1". Hover or tab to "+1" to open the box.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    registrationNumber: 'EL 10490',
    fleets: []
  }
}`,..._.parameters?.docs?.source},description:{story:`In no fleet.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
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
}`,...v.parameters?.docs?.source},description:{story:`The badge alone, full and in a narrow cell (ellipsis).`,...v.parameters?.docs?.description}}}})))()}b();export{v as Badge,_ as NoFleet,h as OneFleet,g as TwoFleets,y as __namedExportsOrder,m as default};