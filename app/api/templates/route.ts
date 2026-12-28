import {NextResponse} from 'next/server';
import {createTaskTemplate,ensureDailyTasks,taskTemplates} from '@/lib/tasks';

function validTemplate(body:Record<string,unknown>):body is Record<string,unknown>&{name:string;description:string;category:string;shift:'Morning'|'Evening';store:string;due:string;priority:'High'|'Medium'|'Low'}{
  return typeof body.name==='string'&&body.name.trim().length>0&&body.name.trim().length<=100&&typeof body.description==='string'&&body.description.length<=500&&typeof body.category==='string'&&body.category.trim().length>0&&body.category.trim().length<=60&&(body.shift==='Morning'||body.shift==='Evening')&&typeof body.store==='string'&&['Market Street','Riverside Cafe','Northside Market'].includes(body.store)&&typeof body.due==='string'&&/^([01]\d|2[0-3]):[0-5]\d$/.test(body.due)&&(body.priority==='Low'||body.priority==='Medium'||body.priority==='High');
}

export async function GET(){ensureDailyTasks();return NextResponse.json({templates:taskTemplates})}

export async function POST(request:Request){
  const body=await request.json().catch(()=>null);
  if(!body||typeof body!=='object'||!validTemplate(body as Record<string,unknown>))return NextResponse.json({error:'Provide a name, description, category, shift, store, valid due time, and priority.'},{status:400});
  const template=createTaskTemplate({name:body.name.trim(),description:body.description.trim(),category:body.category.trim(),shift:body.shift,store:body.store,due:body.due,priority:body.priority});
  ensureDailyTasks();
  return NextResponse.json({template,templates:taskTemplates},{status:201});
}

export async function PATCH(request:Request){
  const body=await request.json().catch(()=>null);
  if(!body||typeof body.id!=='string'||typeof body.active!=='boolean')return NextResponse.json({error:'A template id and active boolean are required.'},{status:400});
  const template=taskTemplates.find(item=>item.id===body.id);
  if(!template)return NextResponse.json({error:'Template not found.'},{status:404});
  template.active=body.active;
  ensureDailyTasks();
  return NextResponse.json({template,templates:taskTemplates});
}

export async function DELETE(request:Request){
  const body=await request.json().catch(()=>null);
  if(!body||typeof body.id!=='string')return NextResponse.json({error:'A template id is required.'},{status:400});
  const index=taskTemplates.findIndex(item=>item.id===body.id);
  if(index<0)return NextResponse.json({error:'Template not found.'},{status:404});
  const [template]=taskTemplates.splice(index,1);
  return NextResponse.json({deleted:template.id,templates:taskTemplates});
}
