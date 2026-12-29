import {useEffect,useRef,useState} from 'react'

const scenes=[
  ['One small','question.','Where do shearwaters call home? You open a field guide to find out. Along with the story, the page asks for a photograph and an ad.'],
  ['Two paths','diverge.','On your device, Skomer checks both requests. The photo can load. The third-party ad matches a rule and stops here.'],
  ['Just you','and the bird.','A Manx shearwater skims the Atlantic. There’s no ad beside the picture. Now, back to your question.'],
  ['Finding the','way home.','Every year, Manx shearwaters cross oceans to return to Skomer, an island off the coast of Wales. They inspired our name and a simple idea. You should be free to explore without losing sight of what brought you online.']
]

export default function Passage({paused}){
  const root=useRef(null)
  const [index,select]=useState(0)
  useEffect(()=>{
    const node=root.current
    const staticMode=matchMedia('(prefers-reduced-motion:reduce), (max-height:650px)')
    let frame=0
    function draw(){
      frame=0
      if(paused||staticMode.matches){
        node.style.removeProperty('--open')
        node.style.removeProperty('--copy')
        return
      }
      const box=node.getBoundingClientRect()
      const range=box.height-node.firstElementChild.offsetHeight
      if(range<=0)return
      const progress=Math.max(0,Math.min(1,-box.top/range))
      node.style.setProperty('--progress',progress)
      const open=Math.min(1,Math.max(0,(progress-.68)/.24))
      node.style.setProperty('--open',open*open*(3-2*open))
      node.style.setProperty('--copy',Math.min(1,Math.abs(open-.5)*4))
      select(progress>=.8?3:progress>.49?2:progress>.17?1:0)
    }
    function schedule(){if(!frame)frame=requestAnimationFrame(draw)}
    function anchor(){
      if(location.hash==='#story'&&(staticMode.matches||paused))select(3)
      schedule()
    }
    anchor()
    window.addEventListener('hashchange',anchor)
    window.addEventListener('scroll',schedule,{passive:true})
    window.addEventListener('resize',schedule)
    staticMode.addEventListener('change',schedule)
    return ()=>{
      window.removeEventListener('scroll',schedule)
      window.removeEventListener('resize',schedule)
      staticMode.removeEventListener('change',schedule)
      cancelAnimationFrame(frame)
      window.removeEventListener('hashchange',anchor)
    }
  },[paused])
  function jump(i){
    const node=root.current
    const range=node.offsetHeight-node.firstElementChild.offsetHeight
    if(range>1&&!paused){
      window.scrollTo({top:scrollY+node.getBoundingClientRect().top+range*i/3,behavior:'smooth'})
    }else select(i)
  }
  const [title,accent,text]=scenes[index]
  return <section ref={root} className="passage" data-step={index} aria-label="How filtering works">
    <div className="pin">
      <div className="ocean" aria-hidden="true"/>
      <div className="lens" aria-hidden="true">
        <svg viewBox="0 0 400 400">
          <circle cx="200" cy="200" r="191" strokeDasharray="1 9" />
          <circle cx="200" cy="200" r="174" />
          <path d="M8 200H392 M200 8V392" strokeDasharray="2 8"/>
          <path className="route" pathLength="1" d="M-30 310 Q80 290 123 170 T290 151 Q335 228 443 85"/>
        </svg>
        <div className="request first">{index===1?'✓  Photo allowed':'Photograph'}</div>
        <div className="request second">{index===1?'×  Ad blocked':'Third-party ad'}</div>
      </div>
      <div className="sequence">
        <div className="steps">{scenes.map(([a,b],i)=>
          <button key={a} aria-label={a+' '+b} aria-pressed={index===i} onClick={()=>jump(i)}>0{i+1}</button>)}</div>
        <div key={index} className="line" aria-live="polite">
          <h2>{title}<br/><em>{accent}</em></h2><p>{text}</p>
        </div>
      </div>
      {index<3&&<small>Illustrated example · Early mobile builds block selected ads and domains only.</small>}
    </div>
    <div id="story" aria-hidden="true"/>
  </section>
}
