import {useEffect,useRef} from 'react'

const clamp=(x,a=0,b=1)=>Math.min(b,Math.max(a,x))
const tau=2*Math.PI

// Two wing joints per side. The tips trail the leading edge on the upstroke.
function shearwater(ctx,x,y,span,time,bank,light){
  ctx.save()
  ctx.translate(x,y)
  ctx.scale(span/100,span/100)
  ctx.rotate(bank)
  const beat=time*4.1
  const effort=clamp(1.8*Math.sin(time*.92))
  const elbow=-6+Math.sin(beat)*11*effort
  const tip=elbow+6+Math.sin(beat-.9)*16*effort
  for(const sign of [-1,1]){
    ctx.save()
    ctx.scale(sign,1)
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.quadraticCurveTo(12,elbow-3,24,elbow)
    ctx.quadraticCurveTo(36,elbow+1,50,tip)
    ctx.quadraticCurveTo(39,tip+1,24,elbow+5)
    ctx.quadraticCurveTo(11,elbow+4,0,5)
    ctx.closePath()
    ctx.fillStyle=light?'#dbe3ea':'#112339'
    ctx.fill()
    ctx.strokeStyle=light?'#fff7e0':'#ffdfbb'
    ctx.lineWidth=.65
    ctx.beginPath()
    ctx.moveTo(0,0)
    ctx.quadraticCurveTo(12,elbow-3,24,elbow)
    ctx.stroke()
    ctx.restore()
  }
  ctx.fillStyle=light?'#fff9e9':'#07182e'
  ctx.beginPath()
  ctx.ellipse(0,2.4,5,3.6,0,0,tau)
  ctx.fill()
  ctx.restore()
}

// Cache the individual florets so the canvas only transforms one sprite per head.
function bloom(rand,pink){
  const sprite=document.createElement('canvas')
  sprite.width=sprite.height=80
  const c=sprite.getContext('2d')
  for(let j=0;j<45;j++){
    const a=rand()*tau,r=Math.sqrt(rand())*28
    c.fillStyle=(pink?['#9c4869','#df7799','#ec9db0','#ffc8c4']:['#aa7446','#dfaa61','#fbd191','#fff0c3'])[Math.floor(rand()*4)]
    c.beginPath()
    c.arc(40+r*Math.sin(a),40+.8*r*Math.cos(a),3+rand()*5,0,tau)
    c.fill()
  }
  return sprite
}

export default function Coast({paused}){
  const canvas=useRef(null)
  useEffect(()=>{
    const el=canvas.current,ctx=el.getContext('2d')
    const scene=el.parentElement,hero=scene.parentElement
    const reduced=matchMedia('(prefers-reduced-motion: reduce)')
    let w,h,plants,frame=0,last=0,t=0,visible=true,progress=0,top=0
    const petals=[]
    let pointer=null,wind=0,seed=907
    const rand=()=> (seed=seed*16807%2147483647)/2147483647
    const blooms=[bloom(rand,true),bloom(rand,false)]
    const still=()=>paused||reduced.matches
    function resize(){
      w=scene.clientWidth
      h=scene.clientHeight
      const scale=Math.min(devicePixelRatio,1.6)
      el.width=w*scale
      el.height=h*scale
      ctx.setTransform(scale,0,0,scale,0,0)
      seed=243
      petals.length=0
      plants=[]
      for(const side of [-1,1]){
        const count=Math.min(500,Math.round(w*.37))
        for(let i=0;i<count;i++){
          const edge=rand(),depth=i/count
          const x=(side<0?0:w)-side*edge*w*.185
          const length=Math.min(h*.38,w*.31)*(1-edge**1.5)*(.18+rand()*.83)*(.8+depth*.35)
          plants.push({x,length,lean:(rand()-.5)*1.1-side*.14,phase:rand()*tau,
            shade:Math.round(21+rand()*41+depth*13),width:.65+depth*2.4,
            flower:rand()<.087?blooms[rand()<.78?0:1]:null,
            bend:0,speed:0,depth})
        }
      }
      scroll()
    }
    function scroll(){
      const box=hero.getBoundingClientRect()
      top=scene.getBoundingClientRect().top
      progress=reduced.matches?0:clamp(-box.top/Math.max(1,box.height-h))
      const p=progress*progress*(3-2*progress)
      scene.style.setProperty('--p',p)
      scene.style.setProperty('--fade',clamp(1-p*2.3))
      scene.style.setProperty('--label',clamp((p-.7)/.3))
      request()
    }
    function move(e){
      if(still()||!visible)return
      const dy=e.clientY-top
      wind=clamp(wind+(e.movementX||0)*.012,-1,1)
      pointer={x:e.clientX,y:dy,t}
    }
    function request(){
      if(!frame&&visible&&!document.hidden)frame=requestAnimationFrame(draw)
    }
    function draw(now){
      frame=0
      const dt=clamp((now-last)/1000,0,.045)
      last=now
      if(!still())t+=dt
      ctx.clearRect(0,0,w,h)
      const size=clamp(w/1400,.46,1.35)
      // Bank across the outer sky, keeping the middle clear for the title.
      for(let i=0;i<7;i++){
        const side=i<4?1:-1
        const cycle=(t/(side===1?21:26)+.23+i*.067+progress*.3)%1
        const x=(side===1?0:w)+side*w*(cycle*.41-.06)
        const y=w<950
          ? h*(.579+.046*Math.sin(cycle*5+i*.52)+progress*.18)
          : h*(.39+.11*Math.sin(cycle*5+i*.52)-progress*.17)
        const alpha=clamp((cycle-.12)*10)*clamp((.92-cycle)*8)
        ctx.globalAlpha=alpha*clamp(1.15-progress*1.4)
        shearwater(ctx,x,y,(26+13*(i%4))*size,t*1.65+i*2,.24*side*Math.cos(cycle*6+i*.52),true)
      }
      ctx.globalAlpha=1
      const sway=wind
      wind*=Math.exp(-dt*5)
      for(const b of plants){
        const {x,length:l,phase,shade,depth}=b
        const root=h+5+progress*depth*h*.23
        const air=Math.sin(x*.012+t*1.7)*.093+Math.sin(t*2.2+phase)*.037
        const angle=b.lean+air+b.bend
        const tx=x+Math.sin(angle)*l,ty=root-Math.cos(angle)*l
        let force=0
        if(pointer&&t-pointer.t<.32){
          const dx=tx-pointer.x,dy=ty-pointer.y
          const distance=Math.hypot(dx,dy*.74)
          force=clamp(1-distance/(170*size+38))**2*(Math.tanh(dx/20)*1.55+sway)
        }
        b.speed+=((force-b.bend)*103-b.speed*10)*dt
        b.bend=clamp(b.bend+b.speed*dt,-1.15,1.15)
        if(ty>h)continue
        const mid=x+(tx-x)*.26
        ctx.fillStyle=b.flower?'#365544':'rgb('+Math.round(shade*.75)+','+shade+','+Math.round(16+shade*.32)+')'
        ctx.beginPath()
        ctx.moveTo(x-b.width,root)
        ctx.quadraticCurveTo(mid-b.width,root-l*.54,tx,ty)
        ctx.quadraticCurveTo(mid+b.width,root-l*.54,x+b.width,root)
        ctx.fill()
        if(b.flower){
          if(Math.abs(force)>.32&&petals.length<26&&t>(b.release||0)){
            b.release=t+1.6
            petals.push({x:tx,y:ty,vx:force*105,vy:-100-rand()*90,age:0,spin:rand()*tau})
          }
          const d=(8+depth*15)*size
          ctx.drawImage(b.flower,tx-d/2,ty-d/2,d,d)
        }
      }
      for(let i=petals.length-1;i>=0;i--){
        const f=petals[i]
        f.age+=dt
        if(f.age>2){petals.splice(i,1);continue}
        f.vy+=dt*143
        f.y+=f.vy*dt
        f.x+=dt*(f.vx+28*Math.cos(f.age*5+f.spin))
        ctx.fillStyle='#ffbdc0'
        ctx.globalAlpha=clamp(2-f.age)
        ctx.beginPath()
        ctx.ellipse(f.x,f.y,4*size,(1.5+Math.sin(f.age*12))*size,f.spin+f.age*5,0,tau)
        ctx.fill()
      }
      ctx.globalAlpha=1
      if(!still())request()
    }
    const observer=new IntersectionObserver(([entry])=>{
      visible=entry.isIntersecting
      if(visible)scroll()
    })
    observer.observe(scene)
    const ro=new ResizeObserver(resize)
    ro.observe(scene)
    resize()
    window.addEventListener('scroll',scroll,{passive:true})
    scene.addEventListener('pointermove',move,{passive:true})
    reduced.addEventListener('change',resize)
    document.addEventListener('visibilitychange',request)
    return ()=>{
      cancelAnimationFrame(frame)
      observer.disconnect()
      ro.disconnect()
      window.removeEventListener('scroll',scroll)
      scene.removeEventListener('pointermove',move)
      reduced.removeEventListener('change',resize)
      document.removeEventListener('visibilitychange',request)
    }
  },[paused])
  return <canvas ref={canvas} className="wild" aria-hidden="true"/>
}
