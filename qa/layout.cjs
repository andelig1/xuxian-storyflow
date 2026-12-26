const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{await Promise.all([true,false].map(async mobile=>{
 const p=await browser.newPage({viewport:mobile?{width:390,height:844}:{width:1366,height:866},hasTouch:mobile,isMobile:mobile})
 p.setDefaultTimeout(3500)
 p.on('pageerror',e=>console.error(e))
 const hit=sel=>p.locator(sel).first()[mobile?'tap':'click']()
 const blank=async()=>{await p.waitForTimeout(300);if(mobile)await p.touchscreen.tap(15,15);else await p.mouse.click(15,15)}
 await p.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 assert.equal(await p.locator('footer button').count(),1)
 assert.equal(await p.locator('[title=自动整理白板]').count(),1)
 assert.equal(await p.locator('#head [title=自动整理白板] + [title=撤销]').count(),1)
 await hit('.toggle');assert(await p.isDisabled('[title=自动整理白板]'))
 await hit('.toggle');assert(await p.isEnabled('[title=自动整理白板]'))
 if(mobile){
  await p.setViewportSize({width:320,height:740})
  await hit('.jump')
  assert(await p.evaluate(()=>{const h=document.getElementById('head');return h.scrollWidth<=h.clientWidth&&h.querySelector('b').offsetWidth>=55}))
  await hit('[title=返回上一块白板]')
  await p.setViewportSize({width:390,height:844})
 }
 await p.waitForTimeout(5500)
 assert(!await p.isVisible('#zoomBar'))
 if(mobile)await p.touchscreen.tap(28,214);else await p.mouse.move(510,410)
 await p.waitForSelector('#zoomBar',{state:'visible'})
 await hit('[title=设置]')
 assert(await p.evaluate(()=>dlg.getAnimations().length>0))
 await hit('#hideZoom');await blank();assert(!await p.isVisible('#dlg'))
 await p.reload();await hit('[title=自动整理白板]');assert(!await p.isVisible('#zoomBar'))
 await hit('[title=设置]');await hit('#hideZoom');await blank()
 await hit('[title=撤销]')
 const initial=await p.evaluate(()=>JSON.stringify({db,view}))
 await hit('[title=自动整理白板]')
 assert(await p.evaluate(()=>B().edges.every(e=>B().nodes.find(n=>n.id===e.a).y<B().nodes.find(n=>n.id===e.b).y)))
 await p.screenshot({path:'build/layout'+mobile+'.png'})
 await hit('[title=撤销]');assert.equal(await p.evaluate(()=>JSON.stringify({db,view})),initial)
 await hit('#n-c .title');await p.fill('#name','编辑测试')
 p.once('dialog',d=>d.dismiss());await blank();assert(await p.isVisible('#dlg'))
 p.once('dialog',d=>d.accept());await blank();assert(!await p.isVisible('#dlg'))
 await p.evaluate(()=>{cardActions(B().nodes[3]);$('jumpAction').click()})
 await hit('.boardSelect');await blank()
 assert(!await p.isVisible('#boardPicker'));assert(await p.isVisible('#destinations'))
 await blank();assert(!await p.isVisible('#dlg'))
 await p.evaluate(()=>{
  let b=B();for(let i=0;i<18;i++)b.nodes.push(node('t'+i,0,0,'测试'+i))
  for(let [a,c] of [['e','c'],['t0','t1'],['t1','t0'],['t2','t3'],['t4','t3'],['t2','t5']])b.edges.push({a,b:c,id:uid(),text:'测试'})
  refresh()
 })
 const original=await p.evaluate(()=>JSON.stringify(B().edges))
 await hit('[title=自动整理白板]')
 assert.equal(await p.evaluate(()=>JSON.stringify(B().edges)),original)
 assert(await p.evaluate(()=>{let boxes=[...document.querySelectorAll('.node')].map(n=>n.getBoundingClientRect());return boxes.every((a,i)=>boxes.every((b,j)=>i===j||a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right))}))
 const runChecks=await p.evaluate(()=>{
  const b=B(),results={}
  function setup(points,edges=[]){
   b.nodes=points.map(([x,y],i)=>node('q'+i,x,y,'卡片'+i,'','pill',3))
   b.edges=edges.map(([a,c],i)=>({a:'q'+a,b:'q'+c,id:'edge'+i,text:''}))
   past=[];future=[];refresh()
  }
  const positions=()=>b.nodes.map(n=>[n.x,n.y])
  setup([[-646.75,-83.5],[970,430],[15,11]])
  const v=JSON.stringify(view)
  arrangeBoard()
  results.untouched=positions()
  results.noOp=past.length===0&&JSON.stringify(view)===v
  setup([[50,100],[50,101],[50,-500],[400,100]])
  const h=$('n-q0').offsetHeight
  arrangeBoard()
  results.nearby=b.nodes[1].x===50&&b.nodes[1].y===100+h+10&&b.nodes[2].y===-500
  setup([[0,0],[-740.25,127.5],[712,921],[700,1300],[19,-377]],[[1,0],[2,3]])
  arrangeBoard()
  results.roots=positions()
  setup([[800,440],[1400,1500],[800,440],[1410,1510],[800,-906],[235,171]],[[0,1],[2,3],[4,5]])
  arrangeBoard()
  const moved=positions()
  results.groups=moved[0][0]===800&&moved[0][1]===440&&moved[4][0]===800&&moved[4][1]===-906&&
   moved[2][0]-moved[0][0]===moved[3][0]-moved[1][0]&&moved[2][1]-moved[0][1]===moved[3][1]-moved[1][1]&&
   (Math.abs(moved[2][0]-800)>=$('n-q0').offsetWidth||Math.abs(moved[2][1]-440)>=moved[1][1]-440+h)
  const count=past.length
  arrangeBoard()
  results.stable=JSON.stringify(moved)===JSON.stringify(positions())&&past.length===count
  setup([[121,360],[415,-42],[625,931],[800,400],[900,500]],[[0,1],[1,0],[2,4],[3,4]])
  arrangeBoard()
  results.cycles=b.nodes[0].x===121&&b.nodes[0].y===360&&b.nodes[2].x===625&&b.nodes[2].y===931
  setup(Array.from({length:32},()=>[100,50]))
  arrangeBoard()
  const boxes=b.nodes.map(n=>$('n-'+n.id).getBoundingClientRect())
  results.noOverlap=boxes.every((a,i)=>boxes.every((b,j)=>i===j||a.bottom<=b.top||a.top>=b.bottom||a.right<=b.left||a.left>=b.right))
  return results
 })
 assert.deepEqual(runChecks.untouched,[[-646.75,-83.5],[970,430],[15,11]])
 assert.deepEqual(runChecks.roots[1],[-740.25,127.5]);assert.deepEqual(runChecks.roots[2],[712,921]);assert.deepEqual(runChecks.roots[4],[19,-377])
 for(const key of ['noOp','nearby','groups','stable','cycles','noOverlap'])assert.equal(runChecks[key],true,key)
 console.log('1.7 verified',mobile)

}))}finally{await browser.close()}
})()
