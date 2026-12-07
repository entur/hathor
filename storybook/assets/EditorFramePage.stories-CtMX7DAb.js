import{n as e}from"./rolldown-runtime-DUjHZjTj.js";import{$t as t}from"./iframe-DGDtU8xY.js";import{i as n,r,t as i}from"./useFormState-B5tI_jUw.js";import{n as a,t as o}from"./mockOrganisations-3jQkOILS.js";import{r as s,t as c}from"./mockSobek-CfDdCpea.js";import{i as l,r as u}from"./EntityDetailsShell-CYfPUR3r.js";import{n as d,t as f}from"./formPageStory-BYH9HX-3.js";import{n as p,r as m,t as h}from"./VehicleTypeSections-LKyrQ8dZ.js";function g({failWith:e,...t}){let n=l({...t,fetchById:async e=>T.get(e)??null,formState:E,write:t=>new Promise(n=>setTimeout(()=>{if(e)return n({error:e,newId:null});let r=t.id||S;T.set(r,{...t,id:r}),n({error:null,newId:r})},900)),withNewId:(e,t)=>({...e,id:t,version:1}),deactivateRequest:async()=>{}}),{form:i}=n;return(0,_.jsx)(r,{editor:n,entity:i,testId:`vehicle-type`,copy:{title:`vehicleType.detailsTitle`,notFound:`vehicleType.notFound`,saved:`vehicleType.saveSuccess`,deactivateTitle:`vehicleType.deactivateConfirmTitle`,deactivateMessage:`vehicleType.deactivateConfirmMessage`},skeleton:(0,_.jsx)(p,{}),children:(0,_.jsx)(h,{value:i,onChange:n.setForm,mode:n.actions.mode,euroClasses:[],isCreate:n.isCreate})})}var _,v,y,b,x,S,C,w,T,E,D,O,k,A,j,M,N;function P(){return(P=e((()=>{n(),d(),o(),c(),u(),m(),_=t(),{expect:v,screen:y,userEvent:b,within:x}=__STORYBOOK_MODULE_TEST__,S=`NMR:VehicleType:2`,C={title:`components/editorFrame/fullpage/vehicle-types`,parameters:{layout:`fullscreen`,docs:{description:{component:"`EditorFrame` on a form page (#280): `PageShell` → `EntityDetailsShell` (`EditorHostContext` = page) → the frame around the real `VehicleTypeSections`. The record read and save hit an in-memory store, not Sobek. Vehicles: `…/fullpage/vehicles`; the sidebar version is `components/editorFrame/modal`."}}},decorators:[s(),a()]},w={id:`NMR:VehicleType:1`,version:3,name:{value:`Solaris Urbino 18 electric articulated, Ruter 2024 series`},shortName:{value:`Urbino 12e`},transportMode:`BUS`,length:12,width:2.55,height:3.3,lowFloor:!0,propulsionTypes:[`ELECTRIC`],fuelTypes:[`BATTERY`],passengerCapacity:{totalCapacity:90,seatingCapacity:30,standingCapacity:60}},T=new Map([[w.id,w]]),E=i({blank:{id:``,version:0},formFromSource:e=>e??{id:``,version:0}}),D=e=>(0,_.jsx)(g,{...e}),O={render:()=>(0,_.jsx)(f,{entity:`vehicle-types`,id:w.id,renderEditor:D})},k={render:()=>(0,_.jsx)(f,{entity:`vehicle-types`,id:w.id,renderEditor:e=>(0,_.jsx)(g,{...e,failWith:`Sobek refused the save: 403 Forbidden`})}),play:async({canvasElement:e})=>{let t=x(e);await b.type(await t.findByLabelText(/^Name/),` (edited)`),await b.click(t.getByRole(`button`,{name:`Save`})),await v(await t.findByRole(`alert`)).toHaveTextContent(`403 Forbidden`)}},A={render:()=>(0,_.jsx)(f,{entity:`vehicle-types`,id:w.id,renderEditor:D}),play:async({canvasElement:e})=>{let t=x(e);await b.type(await t.findByLabelText(/^Name/),` (edited)`),await b.click(t.getByRole(`button`,{name:`Save`})),await v(await t.findByRole(`alert`)).toBeVisible()}},j={render:()=>(0,_.jsx)(f,{entity:`vehicle-types`,id:w.id,renderEditor:D}),play:async({canvasElement:e})=>{let t=x(e);await b.click(await t.findByTestId(`editor-page-deactivate`));let n=x(await y.findByRole(`dialog`));await b.click(n.getByRole(`button`,{name:`Deactivate`})),await v(await t.findByTestId(`editor-page-deactivated`)).toBeVisible()}},M={render:()=>(0,_.jsx)(f,{entity:`vehicle-types`,id:`new`,renderEditor:D})},N=[`Edit`,`SaveError`,`SaveSuccess`,`Deactivated`,`Create`],O.parameters={...O.parameters,docs:{...O.parameters?.docs,source:{originalSource:`{
  render: () => <FormPage entity="vehicle-types" id={VT.id} renderEditor={vtEditor} />
}`,...O.parameters?.docs?.source},description:{story:`A record opens ready to edit: Back / Deactivate in the title row; at the form's end Cancel inert and
 Save with nothing to save until a field changes; Save settles after a beat and keeps editing.`,...O.parameters?.docs?.description}}},k.parameters={...k.parameters,docs:{...k.parameters?.docs,source:{originalSource:`{
  render: () => <FormPage entity="vehicle-types" id={VT.id} renderEditor={host => <StoryVehicleTypeDetails {...host} failWith="Sobek refused the save: 403 Forbidden" />} />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText(/^Name/), ' (edited)');
    await userEvent.click(canvas.getByRole('button', {
      name: 'Save'
    }));
    await expect(await canvas.findByRole('alert')).toHaveTextContent('403 Forbidden');
  }
}`,...k.parameters?.docs?.source},description:{story:`A failed save: every save fails, so the save-error feedback shows (#435 E1).`,...k.parameters?.docs?.description}}},A.parameters={...A.parameters,docs:{...A.parameters?.docs,source:{originalSource:`{
  render: () => <FormPage entity="vehicle-types" id={VT.id} renderEditor={vtEditor} />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.type(await canvas.findByLabelText(/^Name/), ' (edited)');
    await userEvent.click(canvas.getByRole('button', {
      name: 'Save'
    }));
    await expect(await canvas.findByRole('alert')).toBeVisible();
  }
}`,...A.parameters?.docs?.source},description:{story:`A save that lands: the footer says "All changes saved" and the success toast shows for
 6 s, paused while hovered or focused (#435 E1).`,...A.parameters?.docs?.description}}},j.parameters={...j.parameters,docs:{...j.parameters?.docs,source:{originalSource:`{
  render: () => <FormPage entity="vehicle-types" id={VT.id} renderEditor={vtEditor} />,
  play: async ({
    canvasElement
  }) => {
    const canvas = within(canvasElement);
    await userEvent.click(await canvas.findByTestId('editor-page-deactivate'));
    const dialog = within(await screen.findByRole('dialog'));
    await userEvent.click(dialog.getByRole('button', {
      name: 'Deactivate'
    }));
    await expect(await canvas.findByTestId('editor-page-deactivated')).toBeVisible();
  }
}`,...j.parameters?.docs?.source},description:{story:`After a confirmed Deactivate: red "Deactivated" in the title row, fields frozen, no footer.`,...j.parameters?.docs?.description}}},M.parameters={...M.parameters,docs:{...M.parameters?.docs,source:{originalSource:`{
  render: () => <FormPage entity="vehicle-types" id="new" renderEditor={vtEditor} />
}`,...M.parameters?.docs?.source},description:{story:"A create at `/new`: blank form, no Vehicles section, no NetexId; Save redirects to the new id.",...M.parameters?.docs?.description}}}})))()}P();export{M as Create,j as Deactivated,O as Edit,k as SaveError,A as SaveSuccess,N as __namedExportsOrder,C as default};