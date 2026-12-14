import {createElement,useEffect,useRef,useState} from 'react';
import {Link} from 'react-router-dom';
import { homeWorkHighlight, homeWorkSupport, homePlay,proofLabel,type HomeListItem } from '../data';
import {playPath,workPath} from '../../lib/legacyRoutes';
import {loadVendorScript} from '../loadVendors';
import {WorkArt} from './WorkArt';
import { TSUBUYAKI_SOURCE, LANTERNS_SOURCE, FOLD_SOURCE } from '../../essaySystem/sketchSources';
import './studio.css';

const sources:Record<string,string>={tsubuyaki:TSUBUYAKI_SOURCE,lanterns:LANTERNS_SOURCE,fold:FOLD_SOURCE};
const number=(i:number)=>String(i+1).padStart(2,'0');
const name=(item:HomeListItem)=>item.title[0].toUpperCase()+item.title.slice(1);

function Projects({dark}:{dark:boolean}){
  return <>
    {homeWorkHighlight().map((item,i)=>(
      <Link className="studio-project" key={item.id} to={workPath(item.id)}>
        <div>
          <small>{number(i)}　/　{item.space}</small>
          <h2>{name(item)}</h2>
          <p>{item.problem}</p>
          <span>Explore ↗</span>
        </div>
        <WorkArt id={item.id} dark={dark}/>
      </Link>
    ))}
    <section className="studio-more">
      <h2>Supporting work</h2>
      {homeWorkSupport().map(item=><Link key={item.id} to={workPath(item.id)}>
        {name(item)} <small>{item.space} ↗</small>
      </Link>)}
      <Link to="/work/geometry">Geometry <small>This site ↗</small></Link>
    </section>
  </>;
}

function Project({item,dark}:{item:HomeListItem;dark:boolean}){
  const url=item.proof || item.href;
  return <article className="studio-case">
    <div className="studio-bar"><Link to="/work">← Work</Link><small>{item.space}　/　{item.meta}</small></div>
    <h1>{name(item)}</h1>
    <p className="studio-lead">{item.problem || item.dek}</p>
    <WorkArt id={item.id} dark={dark}/>
    {item.why && item.why!==item.problem && <p>{item.why}</p>}
    {item.principle && <section><small>Principle</small><h2>{item.principle}</h2></section>}
    {item.solution && <section><small>Mechanism</small><p>{item.solution}</p></section>}
    {!!item.spec.length && <section><small>Project notes</small>{item.spec.map((text,i)=><p key={i}>{text}</p>)}</section>}
    {item.value && <section><small>Where it stands</small><p>{item.value}</p></section>}
    <div className="studio-bar"><Link to="/work">← All work</Link>{url && <a href={url}>{proofLabel(url)} ↗</a>}</div>
  </article>;
}

function Sketch({item,paused}:{item:HomeListItem;paused:boolean}){
  const host=useRef<HTMLDivElement>(null);
  const [ready,setReady]=useState(false);
  const [failed,setFailed]=useState(false);
  const [visible,show]=useState(false);
  useEffect(()=>{
    const target=host.current;
    if(!target)return;
    let live=true,requested=false;
    const view=new IntersectionObserver(([entry])=>{
      show(entry.isIntersecting);
      if(entry.isIntersecting && !requested){
        requested=true;
        loadVendorScript('/vendor/'+item.id+'.js').then(()=>{if(live)setReady(true);})
          .catch(()=>{if(live)setFailed(true);});
      }
    });
    view.observe(target);
    return ()=>{live=false;view.disconnect();};
  },[item.id]);
  return <div ref={host} className="studio-canvas" role="img" aria-label={item.posterAlt || item.dek}>
    {failed ? 'The live sketch could not load.' : ready && createElement(item.id+'-field',{
      ground:'#000000', 'native-samples':'', paused:paused||!visible?'':undefined,
    })}
  </div>;
}

function Rule({item}:{item:HomeListItem}){
  return <details className="studio-rule">
    <summary>View source</summary>
    <small>Original p5.js sketch</small>
    <pre>{sources[item.id]}</pre>
    <a href={'/vendor/'+item.id+'.js'}>Canvas implementation ↗</a>
  </details>;
}

function Gallery({paused}:{paused:boolean}){
  const items=homePlay();
  return <>{items.map((item,i)=>(
    <article key={item.id} className="studio-piece">
      <Link to={playPath(item.id)} aria-label={'Enter '+name(item)}>
        <Sketch item={item} paused={paused}/>
        <small>{number(i)}　/　{number(items.length-1)}</small>
        <h2>{name(item)}</h2>
        <p>{item.dek}</p>
        <span>Enter sketch ↗</span>
      </Link>
      <Rule item={item}/>
    </article>
  ))}</>;
}

function Viewer({item,paused,toggle}:{item:HomeListItem;paused:boolean;toggle:()=>void}){
  const stage=useRef<HTMLDivElement>(null);
  const [full,setFull]=useState(false);
  const [fallback,expand]=useState(false);
  const [reduced,reduce]=useState(()=>matchMedia('(prefers-reduced-motion: reduce)').matches);
  const items=homePlay();
  const i=items.findIndex(p=>p.id===item.id);
  const next=items[(i+1)%items.length];
  useEffect(()=>{
    const media=matchMedia('(prefers-reduced-motion: reduce)');
    const change=()=>reduce(media.matches);
    const sync=()=>setFull(!!document.fullscreenElement);
    const escape=(e:KeyboardEvent)=>{if(e.key==='Escape')expand(false);};
    media.addEventListener('change',change);
    document.addEventListener('fullscreenchange',sync);
    window.addEventListener('keydown',escape);
    return ()=>{
      media.removeEventListener('change',change);
      document.removeEventListener('fullscreenchange',sync);
      window.removeEventListener('keydown',escape);
    };
  },[]);
  async function fullscreen(){
    if(full)await document.exitFullscreen();
    else if(fallback)expand(false);
    else try{await stage.current!.requestFullscreen();}catch{expand(true);}
  }
  return <article className="studio-viewer">
    <div ref={stage} className="studio-stage" data-expanded={fallback||undefined}>
      <div className="studio-bar">
        <Link to="/play">← Play</Link>
        {reduced ? <small>Reduced motion</small> : <button onClick={toggle}>{paused?'Resume':'Pause'}</button>}
        <button onClick={fullscreen}>{full||fallback?'Exit fullscreen':'Fullscreen'}</button>
      </div>
      <Sketch item={item} paused={paused||reduced}/>
    </div>
    <small>{number(i)}　/　{number(items.length-1)}</small>
    <h1>{name(item)}</h1>
    <p>{item.dek}</p>
    <Rule item={item}/>
    <div className="studio-bar"><Link to="/play">← All sketches</Link>
      <Link to={playPath(next.id)}>Next　/　{name(next)} →</Link></div>
  </article>;
}

type Props={work:boolean; item?:HomeListItem; dark:boolean; paused:boolean; toggle:()=>void};
export default function Studio({work,item,dark,paused,toggle}:Props){
  useEffect(()=>{
    const previous=document.title;
    document.title=(item?name(item):work?'Work':'Play')+' · toni.ltd';
    return ()=>{document.title=previous;};
  },[item,work]);
  return <div className="studio">
    {work ? item ? <Project item={item} dark={dark}/> : <Projects dark={dark}/> :
      item ? <Viewer key={item.id} item={item} paused={paused} toggle={toggle}/> : <Gallery paused={paused}/>}
  </div>;
}
