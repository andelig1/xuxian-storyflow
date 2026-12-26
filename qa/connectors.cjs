const {chromium}=require('playwright')
const assert=require('node:assert/strict')
;(async()=>{
const browser=await chromium.launch({channel:'chrome',headless:true})
try{
for(const dpr of [1,1.25,2.375,2.625,3]){
 const page=await browser.newPage({viewport:{width:376,height:768},isMobile:true,hasTouch:true,deviceScaleFactor:dpr})
 page.setDefaultTimeout(3000)
 await page.goto(require('url').pathToFileURL(process.cwd()+'/index.html').href)
 await page.evaluate(()=>{
  const b=B()
  for(const n of b.nodes){n.x+=6000;n.y-=3000;if(n.y>-2800)n.y+=130}
  b.nodes.push(node('middle',6021,-2690,'剧情01'))
  b.edges[1].b='middle';b.edges.push({id:'extra',a:'middle',b:'d',text:''})
  refresh()
 })
 async function check(){
  const error=await page.evaluate(async()=>{
   await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)))
   const rect=$('edges').getBoundingClientRect()
   let worst=0,count=0
   for(const hit of wireHits){
    const edge=B().edges.find(e=>e.id===hit.id)
    const a=$('n-'+edge.a).getBoundingClientRect(),b=$('n-'+edge.b).getBoundingClientRect()
    const label=$('label-'+edge.id)?.getBoundingClientRect()
    worst=Math.max(worst,Math.abs(hit.y+rect.top-a.bottom),Math.abs(hit.w+rect.top+2*view.z-b.top),Math.abs(hit.x+rect.left-a.left-a.width/2),Math.abs(hit.u+rect.left-b.left-b.width/2))
    if(label)worst=Math.max(worst,Math.abs((label.left+label.right-hit.x-hit.u)/2-rect.left),Math.abs((label.top+label.bottom-hit.y-hit.w)/2-rect.top))
    count++
   }
   if(!count)throw Error('No visible connectors')
   return worst
  })
  assert(error<.12,'Endpoint or label drift: '+error)
 }
 for(const z of [.36,.83,1.15,.53]){
  await page.evaluate(z=>applyView({z,x:184-z*6000,y:130+z*3000}),z)
  await check()
 }
 if(dpr===2.375)await page.screenshot({path:'build/test53.png'})
 const point=await page.evaluate(()=>{
  const {x,y,u,w}=wireHits[0],r=stage.getBoundingClientRect()
  return [r.left+(x+u)/2,r.top+(y+w)/2]
 })
 await page.touchscreen.tap(...point);await page.waitForSelector('dialog[open] #text')
 await page.tap('#closeDialog')
 await page.evaluate(()=>{$('n-middle').style.width='276px';$('n-middle').querySelector('.title').style.paddingBottom='22px'})
 await check()
 await page.evaluate(()=>applyView({...view,x:view.x-22,y:view.y+14}));await check()
 await page.setViewportSize({width:768,height:376});await check()
 console.log('Connectors OK',dpr)
 await page.close()
}
}finally{await browser.close()}
})()
