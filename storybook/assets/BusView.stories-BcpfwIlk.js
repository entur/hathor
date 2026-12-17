import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DWZGtNDy.js";import{n,t as r}from"./Box-ixbS9rVx.js";import{n as i,t as a}from"./bus-picture-B7SMKBM1.js";var o,s,c,l,u,d,f,p,m,h,g,_,v,y,b,x,S,C;function w(){return(w=e((()=>{n(),a(),o=t(),s=480,c={length:12,width:2.55,height:3.2},l={control:{type:`number`,step:.05}},u={title:`components/BusView`,render:({length:e,width:t,height:n,shotW:a,shotH:c,...l})=>(0,o.jsx)(r,{sx:{height:s},children:(0,o.jsx)(i,{...l,dims:{length:e,width:t,height:n},shotSize:a&&c?{w:a,h:c}:void 0})}),args:{paint:`vehicleType`,shotW:720,shotH:432},argTypes:{paint:{control:`inline-radio`,options:[`vehicleType`,`vehicle`]},mode:{control:`select`,options:[void 0,`BUS`,`COACH`,`RAIL`]},placeholder:{control:`text`},length:l,width:l,height:l,lowFloor:{control:`boolean`},doubleDecker:{control:`inline-radio`,options:[void 0,!1,!0]},scenery:{control:`boolean`},shotW:{control:{type:`number`,step:10}},shotH:{control:{type:`number`,step:10}}},parameters:{docs:{description:{component:`The form page's picture with a Bitmap | 3D switch. 3D flies one short ∞, then orbits.`}}}},d={args:{length:13.2,width:2.55,height:3.3}},f={},p={args:{length:18,width:2.55}},m={args:{length:74,width:2.9,height:4.2}},h={args:{...c,length:18,paint:`vehicle`}},g={args:{...c,length:18,lowFloor:!0}},_={args:{...c,length:24}},v={args:{length:14.95,width:2.55,height:3.7}},y={args:{length:13,width:2.55,height:4.2}},b={args:{length:13,width:2.55,height:4.2,doubleDecker:!1}},x={args:{...c,mode:`RAIL`}},S={args:{...c,placeholder:`Select type`}},C=[`FullDims`,`NoDims`,`NoHeight`,`OutOfRange`,`Vehicle`,`Articulated`,`BiArticulated`,`ThreeAxles`,`DoubleDecker`,`TallSingleDeck`,`Unsupported`,`Placeholder`],d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    length: 13.2,
    width: 2.55,
    height: 3.3
  }
}`,...d.parameters?.docs?.source},description:{story:`All three outer dims: the shape follows the length (13.2 m: rigid, three axles).`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{}`,...f.parameters?.docs?.source},description:{story:`No dims at all: the 12 m bus, and a note naming all three.`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    length: 18,
    width: 2.55
  }
}`,...p.parameters?.docs?.source},description:{story:`One dim missing: only that one is the default.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    length: 74,
    width: 2.9,
    height: 4.2
  }
}`,...m.parameters?.docs?.source},description:{story:`A 74 m train can't be drawn as a bus: the default length, said so.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    length: 18,
    paint: 'vehicle'
  }
}`,...h.parameters?.docs?.source},description:{story:`A vehicle is red.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    length: 18,
    lowFloor: true
  }
}`,...g.parameters?.docs?.source},description:{story:`18 m: articulated, two sections behind bellows, three axles, doors 2+2+2.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    length: 24
  }
}`,..._.parameters?.docs?.source},description:{story:`Above 20 m: three sections, four axles, doors 2+2+2+2.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    length: 14.95,
    width: 2.55,
    height: 3.7
  }
}`,...v.parameters?.docs?.source},description:{story:`A rigid three-axle coach.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    length: 13,
    width: 2.55,
    height: 4.2
  }
}`,...y.parameters?.docs?.source},description:{story:`From 4.0 m tall: two decks, an upper window band.`,...y.parameters?.docs?.description}}},b.parameters={...b.parameters,docs:{...b.parameters?.docs,source:{originalSource:`{
  args: {
    length: 13,
    width: 2.55,
    height: 4.2,
    doubleDecker: false
  }
}`,...b.parameters?.docs?.source},description:{story:`A tall coach, told it has one deck.`,...b.parameters?.docs?.description}}},x.parameters={...x.parameters,docs:{...x.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    mode: 'RAIL'
  }
}`,...x.parameters?.docs?.source},description:{story:`Not a bus or coach: a line of text, no switch.`,...x.parameters?.docs?.description}}},S.parameters={...S.parameters,docs:{...S.parameters?.docs,source:{originalSource:`{
  args: {
    ...STD,
    placeholder: 'Select type'
  }
}`,...S.parameters?.docs?.source},description:{story:`Nothing to draw yet: the placeholder, no switch.`,...S.parameters?.docs?.description}}}})))()}w();export{g as Articulated,_ as BiArticulated,y as DoubleDecker,d as FullDims,f as NoDims,p as NoHeight,m as OutOfRange,S as Placeholder,b as TallSingleDeck,v as ThreeAxles,x as Unsupported,h as Vehicle,C as __namedExportsOrder,u as default};