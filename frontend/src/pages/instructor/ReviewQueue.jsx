import React,{useEffect,useState} from 'react';
import {Link} from 'react-router-dom';
import api from '../../services/api';
import {useAuth} from '../../context/AuthContext';
export default function ReviewQueue(){
 const {user}=useAuth(); const [items,setItems]=useState([]),[error,setError]=useState(''),[skip,setSkip]=useState(0),[total,setTotal]=useState(0);
 const admin=user?.role==='admin';
 useEffect(()=>{let live=true;api.get(admin?'/admin/ai-studio/reviews':'/ai-courses/review-notifications',{params:{skip}}).then(({data})=>{if(live){setItems(data.items);setTotal(data.total??(data.items.length===30?skip+31:skip+data.items.length));setError('');}}).catch(()=>{if(live)setError('Unable to load review updates.');});return()=>{live=false;};},[admin,skip]);
 return <section className="os-card"><h2>{admin?'Administrator review queue':'Review notifications'}</h2>{error&&<p role="alert">{error}</p>}{items.map(d=><p key={d.id}><Link to={'/instructor/studio/'+d.id+'/outline'}>{d.title}</Link> · {d.owner_name||''} · {d.status}{d.review_events?.[0]?.comment?' — '+d.review_events[0].comment:''}</p>)}<button disabled={!skip} onClick={()=>setSkip(Math.max(0,skip-30))}>Previous</button><button disabled={skip+30>=total} onClick={()=>setSkip(skip+30)}>Next</button></section>;
}
