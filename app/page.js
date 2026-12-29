'use client'
import Passage from './Passage'
import Coast from './Coast'
import {faqs} from './content'
import {useEffect,useRef,useState} from 'react'

const platforms=['macOS','iOS','iPadOS']
const previews=['Mac','iPhone','iPad']
const arrow=<span aria-hidden="true">↗</span>
function Platform({name,index}){
  const w=[24,12,18][index]
  return <label className="choice">
    <input type="checkbox" name="platform" value={name}/>
    <svg aria-hidden="true" width="32" height="32" viewBox="0 0 32 32" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round">
      <rect x={16-w/2} y={index?4:6} width={w} height={index?24:16} rx={index?3:2}/>
      <path d={index?'M14 25h4':'M16 22v4m-5 0h10'}/>
    </svg>{name}
  </label>
}
function Desktop({demo=false}){
  return <div className="desktop" role="img" aria-label={demo?"Mac concept showing a search about shearwaters":"Mac design concept showing Pure with a single tab and an empty search field"}>
    <div className="tabs"><i/><i/><i/><div><img src="/assets/favicon.svg" alt=""/>New Tab <span>×</span></div>＋</div>
    <div className="tools"><span>‹　›　⟳</span><div>Search or enter an address</div><span>⇧　⋯</span></div>
    <div className="pure"><img src="/assets/ink.svg" alt=""/>What would you like to do?
    <div className="search">⌕　{demo?<span className="query">Where do shearwaters call home?</span>:"Search or enter an address"}</div>
    <div className="shortcuts">Mail　　 Calendar　　 Notes</div></div>
  </div>
}
export default function Home(){
  const [paused,pause]=useState(false)
  const header=useRef(null)
  useEffect(()=>{
    const bar=header.current
    function update(){
      bar.classList.toggle('compact',window.scrollY>32)
    }
    update()
    window.addEventListener('scroll',update,{passive:true})
    return ()=>window.removeEventListener('scroll',update)
  },[])
  const dialog=useRef(null)
  const [device,setDevice]=useState(0)
  const [state,setState]=useState('')
  useEffect(()=>{
    const field=document.querySelector('.model .search')
    const reveal=new IntersectionObserver(([entry])=>{
      field.classList.toggle('typing',entry.isIntersecting)
    },{threshold:.8})
    reveal.observe(field)
    return ()=>reveal.disconnect()
  },[])
  function invite(){
    if(state==='done')setState('')
    dialog.current.showModal()
  }
  async function submit(e){
    e.preventDefault()
    const form=new FormData(e.currentTarget)
    const platforms=form.getAll('platform')
    if(!platforms.length)return setState('Choose at least one platform.')
    setState('saving')
    try{
      const response=await fetch('/api/beta',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({email:form.get('email'),platforms,consent:form.has('consent'),company:form.get('company')})})
      setState(response.ok?'done':response.status===422?'Check your email and platform selection.':response.status===429?'Too many requests. Please wait and retry.':'Couldn’t save your request. Please retry.')
    }catch{setState('Connection lost. Please retry.')}
  }
  return <>
    <header ref={header}>
        <nav><a href="#home"><img src="/assets/white.svg" alt="Skomer"/></a>
        <div><a href="#look">The browser</a><a href="#story">Our story</a><a href="#faq">FAQ</a></div>
        <button onClick={invite}>Join the beta {arrow}</button></nav>
    </header>
    <main id="content" className={paused?'paused':''}>
      <section className="hero" id="home">
        <div className="scene">
        <Coast paused={paused}/>
        <button className="pause" onClick={()=>pause(!paused)} aria-label={paused?'Play scenery':'Pause scenery'}>{paused?'▶':'Ⅱ'}</button>

        <div className="title">
        <h1>Explore freely.<br/><em>Safe by design.</em></h1>
        <p>A native browser for a quieter, safer web.<br/>Coming soon to macOS, iOS and iPadOS.</p>
        <button onClick={invite}>Request beta access {arrow}</button>
        </div>
        <a href="#look" className="fleet" aria-label="Explore the device previews">
          <Desktop/><img className="phone" src="/assets/iPhone.png" alt="Skomer iPhone simulator preview"/>
        </a>
        <div className="chapter">Pure <span> / </span> Mac concept &amp; iPhone preview</div>
        </div>
      </section>
      <section className="look" id="look">
        <h2>One question.<br/><em>Room to think.</em></h2>
        <p>Pure opens with a search field and three shortcuts. <br/>No feed. No sponsored links. Just where you want to go.</p>
        <div className="switch" style={{"--device":device}}>{previews.map((name,i)=><button key={name} aria-pressed={device===i} onClick={()=>setDevice(i)}>{name}</button>)}</div>
        <figure>
          <div className="stage">
            {previews.map((name,i)=><div className="model" key={name} aria-hidden={device!==i} data-side={Math.sign(i-device)}>
              {i===0?<Desktop demo/>:<img className="screen" loading="lazy" src={'/assets/'+name+'.png'} alt={name+' showing Skomer’s Pure start page'}/>}
            </div>)}
          </div>
          <figcaption aria-live="polite">{device===0?'Mac design concept':previews[device]+' simulator · Development build'}</figcaption></figure>
      </section>
      <Passage paused={paused}/>
      <section id="faq"><h2>Before <em>takeoff.</em></h2>
        {faqs.map(([q,a])=><details key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>
      <section className="return">
        <img src="/assets/white.svg" alt="Skomer"/>
        <h2>Where will you<br/><em>go first?</em></h2>
        <button onClick={invite}>Join the free beta {arrow}</button>
        <p>Coming soon to macOS, iOS and iPadOS</p>
      </section>
    </main>
    <footer><a href="#home"><img src="/assets/on-light.svg" alt="Skomer home"/></a><a href="#home">Back to top ↑</a></footer>
    <dialog ref={dialog} onClose={()=>{if(state!=='saving')setState('')}} aria-labelledby="beta" onClick={e=>{if(e.target===dialog.current)dialog.current.close()}}>
      <div className="form"><button className="close" aria-label="Close" onClick={()=>dialog.current.close()}>×</button>
      <div className="coast"><img src="/assets/white.svg" alt="Skomer"/></div>
      {state==='done'?<><h2 id="beta">You’re on the list.</h2><p>Your request is saved. Check your inbox for a confirmation. If a spot opens for your device, we’ll email your invitation. No payment is required.</p><button onClick={()=>dialog.current.close()}>Done</button></>:<>
      <h2 id="beta">Join the <em>beta.</em></h2><p>Choose your devices for a free invitation.</p>
      <form onSubmit={submit}>
      <fieldset><legend>Devices · Select one or more</legend>
      {platforms.map((name,index)=><Platform key={name} name={name} index={index}/>)}
      </fieldset>
      <label>Email address<input type="email" name="email" required autoComplete="email" maxLength="254" placeholder="you@example.com"/></label>
      <label className="hp" aria-hidden="true">Company<input type="text" name="company" tabIndex={-1} autoComplete="off" aria-hidden="true"/></label>
      <label className="consent"><input type="checkbox" name="consent" required/>Skomer can save my choices and email me about the beta only.</label>
      <div role="status">{state!=='saving'&&state}</div><button disabled={state==='saving'}>{state==='saving'?'Saving…':'Join the free beta'} {arrow}</button>
      </form></>}</div>
    </dialog>
  </>
}
