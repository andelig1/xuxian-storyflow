const {chromium}=require('playwright')
;(async()=>{let b=await chromium.launch({channel:'chrome',headless:true,args:['--mute-audio']});try{for(let m of [false,true]){
let p=await b.newPage({viewport:m?{width:340,height:844}:{width:1366,height:866},hasTouch:m,isMobile:m})
p.on('pageerror',e=>console.error(e));await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href);await p.screenshot({path:m?'phone.png':'pc.png'});console.log(await p.evaluate(()=>{validate(db);return document.querySelectorAll('.node').length}))
const hit=async s=>p.locator(s).first()[m?'tap':'click']({timeout:2000}),fill=(s,t)=>p.fill('#'+s,t,{timeout:2000}),ok=()=>hit('#form .primary'),assert=require('assert')
p.setDefaultTimeout(2500)
const create=async type=>{if(m)await hit('.compact');await hit((m?'#cardOptions ':'.tools > ')+'[title=添加'+type+'卡片]')}
const hold=async sel=>{let a=await p.locator(sel).boundingBox(),x=a.x+a.width/2,y=a.y+a.height/2
if(!m){await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up()}
else{let c=await p.context().newCDPSession(p);await c.send('Input.dispatchTouchEvent',{type:'touchStart',touchPoints:[{x,y}]});await p.waitForTimeout(630);await c.send('Input.dispatchTouchEvent',{type:'touchEnd',touchPoints:[]})}}
assert.equal(await p.locator('.create:visible').count(),m?0:4)
const dragItem=async(from,to)=>{
 if(m)await hit('[title=目录]')
 const item=p.locator(from).first();await item.scrollIntoViewIfNeeded()
 const a=await item.boundingBox(),b=await p.locator(to).boundingBox()
 const x=a.x+a.width/2,y=a.y+a.height/2,u=b.x+b.width/2,v=b.y+b.height/2
 if(m){
 let c=await p.context().newCDPSession(p)
 let touch=(type,points)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:points})
 await touch('touchStart',[{x,y}]);await p.waitForTimeout(520)
 await touch('touchMove',[{x:u,y:v}]);await p.waitForTimeout(60)
 assert.equal(await p.locator('.dropTarget').count(),1);await touch('touchEnd',[]);await c.detach()
 }else{
 await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(520);await p.mouse.move(u,v,{steps:6});await p.mouse.up()
 }
 await p.waitForTimeout(80)
}
assert.equal((await p.innerText('#tools')).trim(),'')
if(!m){await p.locator('#n-c').click({button:'right'});assert.equal(await p.locator('#cardFloat button').count(),2);assert.equal(await p.innerText('#cardFloat'),'');await p.keyboard.press('Escape')}
await dragItem('[data-pick=board][data-item=h]','#n-d')
assert.equal(await p.locator('#n-d .jump').count(),1)
await hit('[title=撤销]')
await dragItem('[data-pick=story][data-item=c]','#n-d')
await hit('#n-d .detailBtn');await fill('detail','共享文本');await ok()
await hit('#n-c .detailBtn');assert.equal(await p.inputValue('#detail'),'共享文本');await hit('h2+button')
await hit('[title=撤销]');await hit('[title=撤销]')
if(m)await hit('[title=目录]')
await hit('[title=新建文本]');await fill('docName','草稿');await fill('detail','第一稿');await ok()
if(m)await hit('aside .brand button')
await dragItem('[data-pick=doc]','#n-d')
assert.equal(await p.locator('#n-d .detailBtn').count(),1)
await hit('#n-d .detailBtn');assert.equal(await p.inputValue('#detail'),'第一稿');await hit('#unlink')
await hit('[title=撤销]');await hit('[title=撤销]');await hit('[title=撤销]')
console.log('directory drag verified',m)


await hit('.toggle');await hit('#n-c .title');assert.equal(await p.locator('dialog[open]').count(),0);await hit('.toggle')
await hit('[title=设置]');assert(!await p.locator('#exportProject').count());await hit('button:has-text("使用教程")');await hit('h2+button')
assert.equal(await p.locator('.help:visible').count(),m?0:1)
await create('备注');assert.equal(await p.locator('#type').count(),0);await fill('name','形状测试');await ok()
await hit('.node.note .title');assert.equal(await p.locator('#type').count(),0);await fill('name','改名');await ok()
assert.equal(await p.innerText('.node.note .title'),'改名')
await hit('[title=撤销]');await hit('[title=撤销]');await hit('[title=适应画布]')
await hit('[title=设置]');await p.selectOption('#theme','dark');await hit('#grid');await hit('h2+button')
await p.reload();assert(await p.evaluate(()=>document.body.matches('.dark.plain')))
await hold('#n-e .title');await hit('#jumpAction');await fill('destinations input','相遇');await hit('button:has-text("添加跳转")');await p.locator('.destination select').last().selectOption('h');await p.locator('.destination input').last().fill('重逢');await ok()
await hit('.jump');assert.equal(await p.locator('#incoming button').count(),2);await hit('#incoming button:has-text("重逢")');assert.equal(await p.locator('#n-e.active').count(),1)
const back='[title=返回上一块白板]'
await hit(back);assert.equal(await p.innerText('#head b'),'夏澄线')
await hit(back);assert.equal(await p.innerText('#head b'),'共通线');assert.equal(await p.locator(back).count(),0)
await hit('[title=适应画布]');await hit('.jump')
for(let id of ['i','b']){
 if(m)await hit('[title=目录]')
 await hit('[data-pick=board][data-item='+id+']');assert.equal(await p.locator(back).count(),0)
}
await hit('[title=适应画布]')
await hit('[title=设置]');await p.selectOption('#theme','light');await hit('#grid');await hit('h2+button')
assert.equal(await p.locator('.mention').first().innerText(),'夏澄');await hit('.mention');assert.equal(await p.innerText('h2'),'夏澄');await hit('h2+button')
await hit('.jump');assert.equal(await p.innerText('#head b'),'夏澄线');await hit('[title=返回上一块白板]')
await hit('.edge');await fill('text','去找@林屿');await ok()
await hold('#n-d .title');await hit('#storyAction');await fill('detail','测试长文');await ok();await hit('#n-d .detailBtn');assert.equal(await p.inputValue('#detail'),'测试长文');await hit('h2+button');await hit('#n-c .detailBtn');await fill('detail','@夏澄 你好');await ok()
if(m)await hit('[title=目录]')
await hit('[title=新建文本]');await fill('docName','独立');await fill('detail','独立正文');await ok();await hit('.directory');await hit('[title=新建文件夹]');assert.equal(await p.inputValue('#parent'),'f');await fill('name','章节');await ok()
await hit('.directory:has-text("章节")')
await hit('[title=角色池]');await hit('[title=新建文件夹]');await fill('name','配角');await ok()
await hit('.directory:has-text("配角")');await hit('[title=新建角色]');assert.equal(await p.locator('#parent option:checked').innerText(),'配角');await fill('name','新角色');await fill('text','朋友 @夏澄');await ok()
await hit('[title="管理 夏澄"]');await fill('name','澄');await ok()
assert.equal(await p.evaluate(()=>B().nodes[1].detail),'@澄 你好')
await hit('[title=剧情白板]');await hit('[title=新建白板]');assert.equal(await p.locator('#parent option:checked').innerText(),'潮汐来信 / 章节');await fill('name','测试');await ok()
for(let t of ['A','B']){await create('剧情');await fill('name',t);await fill('text','@新角色 '+String.fromCharCode(92)+'@澄');await ok()}
await hit('[title=适应画布]');await hit('[title=连接卡片]');await hit('.node .title');await p.locator('.node .title').last()[m?'tap':'click']();await fill('text','test');await ok();await p.reload();assert.equal(await p.innerText('.edge'),'test');assert.equal(await p.locator('.mention').count(),2)
await p.evaluate(()=>validate(db));console.log('passed',m)
if(m){
let c=await p.context().newCDPSession(p)
let touch=(type,pts)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:pts.map(([x,y],id)=>({x,y,id}))})
let z=await p.evaluate(()=>view.z)
await touch('touchStart',[[170,300],[220,300]]);await touch('touchMove',[[120,300],[270,300]]);await touch('touchEnd',[]);await p.waitForTimeout(180);assert((await p.evaluate(()=>view.z))>z)
await hit('[title=目录]')
}else{
let a=await p.locator('.node').first().boundingBox(),x=a.x+80,y=a.y+30
await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+50,y+80,{steps:8});await p.mouse.up();assert(Math.abs((await p.locator('.node').first().boundingBox()).x-a.x-50)<1);await hit('[title=撤销]');assert(Math.abs((await p.locator('.node').first().boundingBox()).x-a.x)<1)
}
p.on('dialog',d=>d.accept())
await hit('footer button');let dl=p.waitForEvent('download');await hit('#exportProject');let f=await (await dl).path();await hit('#blank');await fill('name','独立项目');await ok();assert.equal(await p.locator('.node').count(),0)
if(m)await hit('[title=目录]')
await hit('footer button');await p.setInputFiles('#file',f);await p.waitForSelector('.edge');assert.equal(await p.innerText('.edge'),'test');assert.equal(await p.evaluate(()=>library.projects.length),3)
assert.equal(await p.evaluate(()=>project().name),'潮汐来信 (2)')
const switcher=async()=>{if(m)await hit('[title=目录]');await hit('#projectSwitch')}
await switcher();let exportWait=p.waitForEvent('download');await hit('#exportProject');let exported=JSON.parse(require('fs').readFileSync(await (await exportWait).path(),'utf8'))
assert.equal(exported.projectName,'潮汐来信 (2)');assert(!exported.projects);assert.equal(exported.roles.length,3);assert.equal(exported.texts[0].text,'独立正文')
await hit('.projectItem:has-text("独立项目")');assert.equal(await p.locator('.node').count(),0);assert(await p.isDisabled('[title=撤销]'))
await switcher();await hit('#rename');await fill('name','第二项目');await ok();await hit('.projectItem')
assert.equal(await p.innerText('.edge'),'test');await p.reload();assert.equal(await p.evaluate(()=>library.projects[1].name),'第二项目')
console.log('backup restored',m)
assert.equal(await p.evaluate(()=>[1,2].map(k=>rich(String.fromCharCode(92).repeat(k)+'@澄')).join(' ')),'@澄 @澄')
await hit('.node .title');await fill('name','更改');await hit('#connect');assert.equal(await p.evaluate(()=>B().nodes[0].title),'更改');console.log('escape + connect OK')
await p.evaluate(()=>localStorage.setItem(key,JSON.stringify(db)));await p.reload()
assert.equal(await p.evaluate(()=>project().name),'我的项目');assert.equal(await p.innerText('.edge'),'test')
console.log('legacy OK',m)
}}finally{await b.close()}})()



