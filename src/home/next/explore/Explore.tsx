import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useSearchParams } from 'react-router-dom';
import { records, passages } from './records';
import { archive, connections, readings } from './readings';
import { Revision } from './Revision';
import { Spread } from './Spread';
import { encounters } from './catalogue';
import { Encounter } from './Science';
import { Perspective } from './Perspective';
import './explore.css';

function lastRead() {
  try {
    const last = localStorage.getItem('toni.last');
    if (last && Object.hasOwn(records, last)) return last;
  } catch { /* Storage is optional. */ }
}
function stamp(date: string) {
  return date === 'Round 001' ? '2026-09-11~' : date;
}
function Archive() {
  const [params, set] = useSearchParams();
  const { search } = useLocation();
  const query = params.get('q') || '';
  const ascending = params.has('oldest');
  const last = lastRead();
  const items = Object.entries(records)
    .filter(([, data]) => data.join(' ').toLowerCase().includes(query.trim().toLowerCase()))
    .sort(([,a],[,b]) => stamp(b[0]).localeCompare(stamp(a[0])));
  if (ascending) items.reverse();
  return <article>
    <Link to="/research">← Research</Link>
    <h1>Chronology</h1>
    {last && <Link to={'/research/'+last}>Continue reading　{records[last][3]} →</Link>}
    <div className="tools">
      <input type="search" aria-label="Search research" placeholder="Search the inquiry" value={query}
        onChange={e=>{const next=new URLSearchParams(params); next.set('q',e.target.value); set(next,{replace:true});}} />
      <button onClick={()=>{const next=new URLSearchParams(params); if(ascending) next.delete('oldest'); else next.set('oldest','1'); set(next,{replace:true});}}>
        {ascending?'Oldest first ↑':'Newest first ↓'}
      </button>
    </div>
    <small aria-live="polite">{items.length} of {Object.keys(records).length} records</small>
    {items.map(([id,[date,,source,title,lead]])=><Link className="entry" key={id} state={{from:'/research/archive'+search}} to={'/research/'+id}>
      <small>{date==='Round 001'?'September 2026 · Day unrecorded':date}　 /　 {source}</small>
      <h2>{title}</h2>{lead}
    </Link>)}
    {!items.length && <p>No results. <button onClick={()=>set({})}>Clear search</button></p>}
  </article>;
}

const lenses = [
  ['Now', 'AB · 0', 'C · 1', 'D · 2'],
  ['Forecast', 'A · 80% → 1', 'B · 80% → 2', 'CD · 100% → 0'],
  ['Next is zero?', 'AB · No', 'CD · Yes'],
];
function Experiment({cause}: {cause:boolean}) {
  const [mode, select] = useState(0);
  const options = cause ? ['Observe','Hold X at zero'] : lenses.map(row=>row[0]);
  return <section className="trial">
    <small>{cause?'Two accounts · Pairs (X, Y)':'Four states · One process'}</small>
    <div>{options.map((label,i)=><button key={label} onClick={()=>select(i)} aria-pressed={i===mode}>{label}</button>)}</div>
    <output>{cause ? <>
      <span>Y copies X<br/>{mode?'00 only':'00 or 11'}</span>
      <span>Y copies U<br/>{mode?'00 or 01':'00 or 11'}</span>
    </> : lenses[mode].slice(1).map(group=><span key={group}>{group}</span>)}</output>
    <p aria-live="polite">{cause ? 'U is a fair coin. Where two outcomes appear, they are equally likely.' :
      ['A and B look identical. Can we forget which one we saw?', 'A and B diverge. C and D have identical odds for every future sequence.', 'Both pairs can merge. A narrower question lets us carry less.'][mode]}</p>
  </section>;
}

function RecordPage({id}:{id:string}) {
  const [date,path,source,title,lead,a,b,c,other,link] = records[id];
  const {state} = useLocation();
  const navigate = useNavigate();
  const file = (path.startsWith('#') ? 'docs/drafts/v1-archive/'+path.slice(1) :
    path.startsWith('@') ? 'content/writing/'+path.slice(1) : 'fieldwork/'+path)+'.md';
  const thread = readings.find(r=>r.id===connections[id]);
  useEffect(()=>{
    try { localStorage.setItem('toni.last',id); } catch { /* optional */ }
  },[id]);
  return <article>
    <Link to={state?.from || '/research/archive'}>← All research</Link>
    {state?.previous && <button onClick={()=>navigate(-1)}>Previous reading ↶</button>}
    <small className="byline">{date==='Round 001'?'Round 001 · September 2026':date}　/　{source}</small>
    <h1>{title}</h1><p className="lead">{lead}</p>
    <p>{a}</p>
    <blockquote><small>From the record</small>“{passages[id]}”</blockquote>
    {id==='apollo' && <audio controls src="/audio/a11-1202-alarm.opus" />}
    <p>{b}</p>
    {(id==='states'||id==='cause') && <Experiment cause={id==='cause'} />}
    <p>{c}</p>
    <div className="sources">
      {path.startsWith('@') && <Link to={'/read/'+path.slice(1)}>Complete essay →</Link>}
      <a href={archive+file}>Original record ↗</a>
      {thread && <Link to={'/map/'+thread.id}>Across the map　{thread.title} →</Link>}
      {['seed','close','finite','control','error'].includes(id) && <Link to="/thesis/revisions">What we gave up →</Link>}
      {id==='close' && <Link to="/research/seed">Revisit the frozen hypothesis →</Link>}
      <Link to="/thesis">Current thesis →</Link>
    </div>
    <Link className="entry" to={'/research/'+other} state={{previous:id,from:state?.from}}>
      <small>Read together　/　Editorial connection</small><h2>{records[other][3]}</h2>{link} →
    </Link>
  </article>;
}

function Studies(){
  const [selected,select]=useState(0);
  const kind=encounters[selected][0].split('/')[2];
  return <div className="opening">
    <div><small>Three ways of seeing</small><h1>Encounters</h1>
      <Perspective key={kind} kind={kind} value={[3,100,18][selected]} caption={encounters[selected][1]} />
    </div>
    <div>{encounters.map(([path,title,desc],i)=><Link key={path} className="entry" to={path} onFocus={()=>select(i)} onPointerEnter={()=>select(i)}>
      <small>0{i+1}　/　{desc}</small><h2>{title} ↗</h2>
    </Link>)}</div>
  </div>;
}
export default function Explore(){
  const {pathname}=useLocation();
  const [room,id]=pathname.split('/').filter(Boolean);
  const reading=readings.find(r=>r.id===id);
  const encounter=encounters.find(row=>row[0]===pathname);
  const record=room==='research' && Object.hasOwn(records,id);
  const title=record?records[id][3]:room==='thesis'?'What we gave up':reading?.title || encounter?.[1] || (room==='research'?'Chronology':'Encounters');
  useEffect(()=>{
    const original=document.title;
    document.title=title+' · toni.ltd';
    return ()=>{document.title=original;};
  },[title]);
  return <div className="nx-explore">
    {room==='thesis'? <Revision/> :
     room==='map' && reading ? <Spread r={reading}/> :
     room==='encounters' && !id ? <Studies/> :
     encounter ? <Encounter id={id}/> :
     room==='research' && id==='archive' ? <Archive/> :
     record ? <RecordPage id={id}/> : <Link to="/index">Page not found. Return to the index →</Link>}
  </div>;
}
