// Receipt Printer 01 by thepodcastdoctor (CC0), edited for the feed timing.
// https://freesound.org/people/thepodcastdoctor/sounds/476011/
(() => {
 const main = document.querySelector('.dashboard-scroll-area')
 const printer = document.createElement('dialog')
 if (!printer.show || !main) return
 printer.id = 'printer'
 printer.setAttribute('aria-label','Order placed')
 document.body.append(printer)
 const feedSound = new Audio('/dashboard/printer.wav')
 feedSound.volume = 0.1
 let closeTimer
 function finishReceipt(){
   if (!printer.open) return
   clearTimeout(closeTimer)
   feedSound.pause()
   printer.close()
   printer.replaceChildren()
   main.inert = false
 }
 window.addEventListener('pagehide',finishReceipt)
 document.querySelector('.bnav').addEventListener('click',finishReceipt,true)
 async function inlineImage(img){
   const response = await fetch(img.src)
   if (!response.ok) throw new Error('Receipt image unavailable')
   const blob = await response.blob()
   img.src = await new Promise((resolve,reject)=>{
     const reader = new FileReader()
     reader.onload = () => resolve(reader.result)
     reader.onerror = reject
     reader.readAsDataURL(blob)
   })
 }
function sizePaper(){
 if(!printer.open)return
 const slip=printer.querySelector('.slip')
 const parent=printer.querySelector('.machine')
 const space=printer.clientHeight-parent.offsetTop
 const scale=Math.min(1,(space * .82)/slip.offsetHeight)
 slip.style.setProperty('--center',Math.max(0,(space-scale*slip.offsetHeight-parent.offsetTop)/2)+'px')

 slip.querySelector('.paper').style.scale=scale
 slip.querySelector('.paper').style.transformOrigin='center top'
}
window.addEventListener('resize',sizePaper)
async function curlPaper(){
 const slip=printer.querySelector('.slip')
 const sheet=slip.querySelector('.paper')
 const movement=slip.getAnimations()[0]
 if(!movement)return
 await document.fonts.ready
 await Promise.all(Array.from(sheet.querySelectorAll('img'),img=>img.decode()))
 const width=sheet.offsetWidth,height=sheet.offsetHeight
 const scale=Number(sheet.style.scale)||1
 const copy=sheet.cloneNode(true)
 const original=[sheet,...sheet.querySelectorAll('*')]
 ;[copy,...copy.querySelectorAll('*')].forEach((node,i)=>{
   const style=getComputedStyle(original[i])
   for(const key of ['white-space','flex-wrap','overflow','overflow-wrap','-webkit-line-clamp','-webkit-box-orient','display','box-sizing','width','height','flex','align-items','justify-content','gap','border','border-top','border-bottom','border-radius','padding','margin','font-family','font-size','font-weight','line-height','letter-spacing','text-align','color','background','object-fit','mask']){
    node.style.setProperty(key,style.getPropertyValue(key))
   }
 })
 copy.style.cssText+=';margin:0;animation:none;transform:none;scale:none;'
 await Promise.all(Array.from(copy.querySelectorAll('img'),inlineImage))
 const markup=new XMLSerializer().serializeToString(copy)
 const svg='<svg xmlns="http://www.w3.org/2000/svg" width="'+width*2+'" height="'+height*2+'" viewBox="0 0 '+width+' '+height+'"><foreignObject width="100%" height="100%"><div xmlns="http://www.w3.org/1999/xhtml"><style>.status:before{content:"";width:7px;height:7px;border-radius:50%;background:#eab308}</style>'+markup+'</div></foreignObject></svg>'
 const texture=new Image()
 texture.src='data:image/svg+xml;charset=utf-8,'+encodeURIComponent(svg)
 await texture.decode()
 if(!printer.open || !sheet.isConnected)return
 const source=document.createElement('canvas')
 source.width=width*2
 source.height=height*2
 source.getContext('2d').drawImage(texture,0,0)
 const canvas=document.createElement('canvas')
 canvas.width=source.width+120
 canvas.height=source.height+90
 canvas.style.cssText='position:absolute;top:0;left:-30px;transform-origin:center top;width:'+canvas.width/2+'px;height:'+canvas.height/2+'px;scale:'+scale
 const ctx=canvas.getContext('2d',{willReadFrequently:true})
 slip.append(canvas)

 // Integrate the changing tangent down the sheet. Inside the rollers the sheet stays flat.
 function draw(ms){
   const t=ms/1000
   const advance=new DOMMatrix(getComputedStyle(slip).transform).m42
   const release=Math.min(1,Math.max(0,advance/75))
   const bend=Math.min(1,Math.max(0,(height+advance)/180))
   ctx.clearRect(0,0,canvas.width,canvas.height)
   const light=ctx.createLinearGradient(0,0,0,source.height)
   let y=0,z=0
   for(let j=0;j<source.height;j++){
     const u=j/source.height
     const free=Math.max(0,Math.min(1,(j/2+advance)/105))
     const weight=free*bend
     const phase=6.8*u-4.35*t
     const end=Math.pow(u,5)
     const angle=weight*(.27*Math.sin(phase)+.12*Math.sin(phase*1.8+.4)+end*(.53+.28*Math.sin(5*t))-.15*(1-release))
     const perspective=1+z/1270
     const span=source.width*perspective
     const x=(canvas.width-span)/2+weight*(7*Math.sin(phase+.3)+4*Math.sin(t*3.1+u*2))
     const tilt=weight*(.023*Math.sin(phase*.83)+.028*end*Math.cos(t*4))
     const rise=Math.cos(angle)
     ctx.setTransform(1,tilt,0,1,x,y-tilt*span/2)
     ctx.drawImage(source,0,j,source.width,1,0,0,span,1.55)
     const shade=weight*(.051+.143*Math.sin(angle)+.032*Math.cos(phase))
     if(j%16===0)light.addColorStop(y/source.height,'rgba(16,38,58,'+Math.max(0,shade)+')')
     y+=rise
     z+=Math.sin(angle)
   }
   ctx.resetTransform()
   ctx.globalCompositeOperation='source-atop'
   ctx.fillStyle=light
   ctx.fillRect(0,0,canvas.width,canvas.height)
   ctx.globalCompositeOperation='source-over'
 }

 function tick(){
  if(!printer.open||!slip.isConnected||movement.playState==='paused')return
  draw(movement.currentTime||0)
  if(movement.playState!=='finished')requestAnimationFrame(tick)
 }
 draw(movement.currentTime||0)
 sheet.style.opacity='0'
 requestAnimationFrame(tick)
}


 window.printOrderReceipt = function(){
   if (printer.open) return true
   printer.innerHTML = `<div class="veil"></div><div class="machine"><div class="mouth"></div>
     <div class="feed"><div class="slip"><article class="paper">
       <img class="logo" src="/assets/getxh-logo-nav.webp" alt="GETXH">
       <h2>Order placed</h2><p class="serial"></p>
       <div class="product"><b></b></div>
       <div class="row">Quantity <b class="quantity"></b></div>
       <div class="row">Status <b class="status">Processing</b></div>
       <div class="row sum">Amount charged <b></b></div>
       <div class="barcode" aria-hidden="true"></div><footer></footer>
     </article></div></div></div>`
   const field = id => document.getElementById(id).textContent
   const set = (selector,value) => { printer.querySelector(selector).textContent = value }
   set('.serial',field('smOrderId'))
   set('footer',field('smOrderId').replace(/^#/,''))
   set('.product b',field('smService'))
   set('.quantity',field('smQty'))
   set('.sum b',field('smAmount'))
   const icon = document.querySelector('#catBtn img')
   if(icon && icon.offsetWidth && icon.src.startsWith(location.origin+'/')) printer.querySelector('.product').prepend(icon.cloneNode())
   printer.show()
   main.inert = true
   const reduced = matchMedia('(prefers-reduced-motion: reduce)').matches
   closeTimer = setTimeout(finishReceipt,reduced ? 3500 : 6200)
   sizePaper()
   if (!reduced) {
     printer.querySelector('.slip').addEventListener('animationend',event=>{
       if(event.animationName==='discharge') finishReceipt()
     })
     // Keep the animated HTML visible if canvas rendering or audio is unavailable.
     curlPaper().catch(()=>{})
     feedSound.currentTime=0
     feedSound.play().catch(()=>{})
   }
   return true
 }
})()
