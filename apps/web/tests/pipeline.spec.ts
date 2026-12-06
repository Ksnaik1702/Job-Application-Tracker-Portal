import {test,expect} from '@playwright/test';

test('a user can create an account, move a role, and complete a follow-up task',async({page})=>{
 let application:any=null;let task:any=null;let authenticated=false;
 await page.route('**/api/**',async route=>{
  const req=route.request(),url=new URL(req.url()),path=url.pathname,method=req.method();
  const json=(body:any,status=200)=>route.fulfill({status,contentType:'application/json',body:JSON.stringify(body)});
  if(path==='/api/auth/register'||path==='/api/auth/login'){authenticated=true;return json({user:{id:'user-test',email:'test@example.test',name:'Pipeline Test'}})};
  if(path==='/api/auth/logout')return json({ok:true});
  if(path==='/api/applications'&&method==='GET'){if(!authenticated)return json({message:'Unauthorized'},401);return json(application?[application]:[])};
  if(path==='/api/applications'&&method==='POST'){const d=req.postDataJSON();application={id:'app-test',...d,stage:d.stage||'SAVED',company:{name:d.companyName},tasks:[],notes:[],documents:[],tags:[],createdAt:new Date().toISOString()};return json(application,201)}
  if(path==='/api/tasks'&&method==='GET')return json(task?[task]:[]);
  if(path==='/api/tasks'&&method==='POST'){const d=req.postDataJSON();task={id:'task-test',...d,done:false};if(application)application.tasks=[task];return json(task,201)}
  if(path==='/api/reports/summary')return json({total:application?1:0,funnel:{SAVED:application?.stage==='SAVED'?1:0,APPLIED:application?.stage==='APPLIED'?1:0},responseRate:0,offerRate:0,averageDaysToResponse:null,weekly:[]});
  if(path==='/api/contacts')return json([]);
  if(application&&path===`/api/applications/${application.id}`&&method==='GET')return json({...application,tasks:task?[task]:[]});
  if(application&&path===`/api/applications/${application.id}/stage`&&method==='PATCH'){application.stage=req.postDataJSON().stage;return json(application)}
  if(task&&path===`/api/tasks/${task.id}`&&method==='PATCH'){task={...task,...req.postDataJSON()};if(application)application.tasks=[task];return json(task)}
  return json({message:`Unhandled test request: ${method} ${path}`},404);
 });
 await page.goto('/');
 await page.getByLabel('Your name').fill('Pipeline Test');
 await page.getByLabel('Email address').fill(`playwright-${Date.now()}@example.test`);
 await page.getByLabel('Password').fill('Long-playwright-password-2026');
 await page.getByRole('button',{name:'Create your free account'}).click();
 await expect(page.getByRole('heading',{name:'Application pipeline'})).toBeVisible();
 await page.getByRole('button',{name:'Add application'}).click();
 await page.getByPlaceholder('e.g. Product Designer').fill('Software Engineer');
 await page.getByPlaceholder('Company name').fill('Example Labs');
 await page.getByRole('button',{name:'Save application'}).click();
 await expect(page.getByText('Software Engineer')).toBeVisible();
 await page.getByText('Software Engineer').click();
 await page.locator('.stageSelect select').selectOption('APPLIED');
 await page.locator('.inlineform input[placeholder="Add a follow-up task"]').fill('Follow up after interview');
 await page.locator('.inlineform input[type="datetime-local"]').fill('2027-01-15T12:00');
 await page.locator('.inlineform button').click();
 await expect(page.getByText('Follow up after interview')).toBeVisible();
 await page.locator('.taskrow .checkbox').click();
 await expect(page.locator('.taskrow .checkbox.checked')).toBeVisible();
});


