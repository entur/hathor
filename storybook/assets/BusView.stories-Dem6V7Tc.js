import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DGDtU8xY.js";import{n,t as r}from"./Box-DL6-ZFwJ.js";import{n as i,t as a}from"./bus-picture-BI9bMJhd.js";var o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S;function C(){return(C=e((()=>{n(),a(),o=t(),s=480,c={length:12,width:2.55,height:3.2},l={control:{type:`number`,step:.05}},u={title:`components/BusView`,render:({length:e,width:t,height:n,axles:a,doors:c,decks:l,articulated:u,lowFloor:d,shotW:f,shotH:p,...m})=>(0,o.jsx)(r,{sx:{height:s},children:(0,o.jsx)(i,{...m,dims:{length:e,width:t,height:n},spec:{axles:a,doors:c,decks:l,articulated:u,lowFloor:d},shotSize:f&&p?{w:f,h:p}:void 0})}),args:{paint:`vehicleType`,shotW:720,shotH:432},argTypes:{paint:{control:`inline-radio`,options:[`vehicleType`,`vehicle`]},mode:{control:`select`,options:[void 0,`BUS`,`COACH`,`RAIL`]},placeholder:{control:`text`},length:l,width:l,height:l,axles:{control:`inline-radio`,options:[void 0,2,3,4,5]},doors:{control:`select`,options:[`standard`,`none`,`1`,`2`,`1+2`,`2+1`,`2+2`,`2+2+2`,`2+2+2+2`,`2+2+2+2+2`,`1+1+1+1+1+1`,`2+3`],mapping:{standard:void 0,none:``}},decks:{control:`inline-radio`,options:[void 0,`single`,`double`]},articulated:{control:`boolean`},lowFloor:{control:`boolean`},scenery:{control:`boolean`},shotW:{control:{type:`number`,step:10}},shotH:{control:{type:`number`,step:10}}},parameters:{docs:{description:{component:`The form page's picture with a Bitmap | 3D switch. 3D flies one short ∞, then orbits.`}}}},d={args:{length:13.2,width:2.55,height:3.3}},f={},p={args:{length:18,width:2.55}},m={args:{length:74,width:2.9,height:4.2}},h={args:{...c,length:18,paint:`vehicle`,articulated:!0,decks:`single`,doors:`2+2+2`,axles:3}},g={args:{...c,length:18,articulated:!0,doors:`2+2+2`,lowFloor:!0}},_={args:{length:14.95,width:2.55,height:3.7,axles:3,doors:`2+1`}},v={args:{length:13,width:2.55,height:4.2,decks:`double`,axles:3}},y={args:{...c,length:18,height:4.2,articulated:!0,decks:`double`}},b={args:{...c,mode:`RAIL`}},x={args:{...c,placeholder:`Select type`}},S=[`FullDims`,`NoDims`,`NoHeight`,`OutOfRange`,`Vehicle`,`Articulated`,`ThreeAxles`,`DoubleDecker`,`BadSpec`,`Unsupported`,`Placeholder`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    length: 13.2,
    width: 2.55,
    height: 3.3
  }
}`,...d.parameters?.docs?.source},description:{story:`All three outer dims, no facts: the standard shape at the record's size.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source},description:{story:`No dims at all: the standard bus, and a note naming all three.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    length: 18,
    width: 2.55
  }
}`,...p.parameters?.docs?.source},description:{story:`One dim missing: only that one is standard.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    length: 74,
    width: 2.9,
    height: 4.2
  }
}`,...m.parameters?.docs?.source},description:{story:`A 74 m train can't be drawn as a bus: standard length, said so.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    length: 18,
    paint: 'vehicle',
    articulated: true,
    decks: 'single',
    doors: '2+2+2',
    axles: 3
  }
}`,...h.parameters?.docs?.source},description:{story:`A vehicle is red.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    length: 18,
    articulated: true,
    doors: '2+2+2',
    lowFloor: true
  }
}`,...g.parameters?.docs?.source},description:{story:`An 18 m articulated bus: two sections behind bellows, three axles, doors 2+2+2.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    length: 14.95,
    width: 2.55,
    height: 3.7,
    axles: 3,
    doors: '2+1'
  }
}`,..._.parameters?.docs?.source},description:{story:`A rigid three-axle coach with a tag axle.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    length: 13,
    width: 2.55,
    height: 4.2,
    decks: 'double',
    axles: 3
  }
}`,...v.parameters?.docs?.source},description:{story:`Two decks: an upper window band.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    length: 18,
    height: 4.2,
    articulated: true,
    decks: 'double'
  }
}`,...y.parameters?.docs?.source},description:{story:`Facts that can't be drawn (an articulated double-decker): the standard shape, said so.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    mode: 'RAIL'
  }
}`,...b.parameters?.docs?.source},description:{story:`Not a bus or coach: a line of text, no switch.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    placeholder: 'Select type'
  }
}`,...x.parameters?.docs?.source},description:{story:`Nothing to draw yet: the placeholder, no switch.`,...x.parameters?.docs?.description}}}})))()}C();export{g as Articulated,y as BadSpec,v as DoubleDecker,d as FullDims,f as NoDims,p as NoHeight,m as OutOfRange,x as Placeholder,_ as ThreeAxles,b as Unsupported,h as Vehicle,S as __namedExportsOrder,u as default};