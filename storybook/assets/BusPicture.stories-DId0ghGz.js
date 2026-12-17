import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DWZGtNDy.js";import{n,t as r}from"./Box-ixbS9rVx.js";import{i,o as a,t as o}from"./bus-picture-B7SMKBM1.js";var s,c,l,u,d,f,p,m,h,g,_,v,y,b;function x(){return(x=e((()=>{n(),o(),s=t(),c=360,l={title:`components/BusPicture`,component:a,render:e=>(0,s.jsx)(r,{sx:{width:c},children:(0,s.jsx)(i,{...e})}),args:{paint:`vehicleType`},argTypes:{paint:{control:`inline-radio`,options:[`vehicleType`,`vehicle`]},lowFloor:{control:`boolean`},doubleDecker:{control:`inline-radio`,options:[void 0,!1,!0]}},parameters:{docs:{description:{component:"In `BusPictureFrame`: a card's picture area, 16:10, the `<img>` filling it."}}}},u={args:{dims:{length:13.2,width:2.55,height:3.3}}},d={args:{dims:{}}},f={args:{dims:{length:18,width:2.55}}},p={args:{dims:{length:74,width:2.9,height:4.2}}},m={args:{dims:{length:13.5,width:2.55,height:3.3}}},h={args:{dims:{length:24,width:2.55,height:3.3}}},g={args:{dims:{length:11,width:2.55,height:4.3}}},_={args:{lowFloor:!0,dims:{length:12,width:2.55,height:3.2}}},v={args:{paint:`vehicle`,dims:{length:12,width:2.55,height:3.2}}},y={args:{mode:`RAIL`,dims:{length:74,width:2.9,height:4.2}}},b=[`FullDims`,`NoDims`,`NoHeight`,`OutOfRange`,`Rigid3Axle`,`BiArticulated`,`DoubleDecker`,`LowFloor`,`Vehicle`,`Unsupported`],u.parameters={...u.parameters,docs:{...u.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {
      length: 13.2,
      width: 2.55,
      height: 3.3
    }
  }
}`,...u.parameters?.docs?.source},description:{story:`All three outer dims: drawn as given, no note; the shape follows the length.`,...u.parameters?.docs?.description}}},d.parameters={...d.parameters,docs:{...d.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {}
  }
}`,...d.parameters?.docs?.source},description:{story:`No dims at all: the 12 m bus, and a note naming all three.`,...d.parameters?.docs?.description}}},f.parameters={...f.parameters,docs:{...f.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {
      length: 18,
      width: 2.55
    }
  }
}`,...f.parameters?.docs?.source},description:{story:`One dim missing: only that one is the default (18 m: articulated).`,...f.parameters?.docs?.description}}},p.parameters={...p.parameters,docs:{...p.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {
      length: 74,
      width: 2.9,
      height: 4.2
    }
  }
}`,...p.parameters?.docs?.source},description:{story:`A 74 m train can't be drawn as a bus: the default length, said so.`,...p.parameters?.docs?.description}}},m.parameters={...m.parameters,docs:{...m.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {
      length: 13.5,
      width: 2.55,
      height: 3.3
    }
  }
}`,...m.parameters?.docs?.source},description:{story:`13.5 m: a rigid bus with three axles.`,...m.parameters?.docs?.description}}},h.parameters={...h.parameters,docs:{...h.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {
      length: 24,
      width: 2.55,
      height: 3.3
    }
  }
}`,...h.parameters?.docs?.source},description:{story:`Above 20 m: three sections, four axles, doors 2+2+2+2.`,...h.parameters?.docs?.description}}},g.parameters={...g.parameters,docs:{...g.parameters?.docs,source:{originalSource:`{
  args: {
    dims: {
      length: 11,
      width: 2.55,
      height: 4.3
    }
  }
}`,...g.parameters?.docs?.source},description:{story:`From 4.0 m tall: two decks.`,...g.parameters?.docs?.description}}},_.parameters={..._.parameters,docs:{..._.parameters?.docs,source:{originalSource:`{
  args: {
    lowFloor: true,
    dims: {
      length: 12,
      width: 2.55,
      height: 3.2
    }
  }
}`,..._.parameters?.docs?.source},description:{story:`Low floor: a wider window band.`,..._.parameters?.docs?.description}}},v.parameters={...v.parameters,docs:{...v.parameters?.docs,source:{originalSource:`{
  args: {
    paint: 'vehicle',
    dims: {
      length: 12,
      width: 2.55,
      height: 3.2
    }
  }
}`,...v.parameters?.docs?.source},description:{story:`A vehicle is red.`,...v.parameters?.docs?.description}}},y.parameters={...y.parameters,docs:{...y.parameters?.docs,source:{originalSource:`{
  args: {
    mode: 'RAIL',
    dims: {
      length: 74,
      width: 2.9,
      height: 4.2
    }
  }
}`,...y.parameters?.docs?.source},description:{story:`Not a bus or coach: a line of text, and the area shrinks to it.`,...y.parameters?.docs?.description}}}})))()}x();export{h as BiArticulated,g as DoubleDecker,u as FullDims,_ as LowFloor,d as NoDims,f as NoHeight,p as OutOfRange,m as Rigid3Axle,y as Unsupported,v as Vehicle,b as __namedExportsOrder,l as default};