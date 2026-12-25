import React,{useState} from 'react';
import api from '../../services/api';
import {useAuth} from '../../context/AuthContext';
export default function ReviewPanel({draft,exec,disabled}){
 const {user}=useAuth(); const [comment,setComment]=useState('');
 const owner=user?.id===draft.owner_id; const admin=user?.role==='admin'&&!owner;
 const actions=owner?({draft:['submit'],changes_requested:['resubmit']}[draft.status]||[]):admin?({submitted:['begin'],resubmitted:['begin'],under_review:['comment','request_changes','approve','reject']}[draft.status]||[]):[];
 const act=a=>{if(!window.confirm('Confirm '+a.replaceAll('_',' ')+'? This does not publish the course.'))return;exec(()=>api.post('/ai-courses/drafts/'+encodeURIComponent(draft.id)+'/review',{revision:draft.revision,action:a,comment}),'Review action saved.');};
 return <section className="os-card"><h2>Academic review</h2><p role="status">Status: {draft.status.replaceAll('_',' ')}</p><p>Submission requires an approved outline, all lessons reviewed, and at least one current reviewed assessment. Submitted content is locked. Save all local edits before submitting.</p>{actions.length>0&&<><label>Review comment<textarea maxLength={2000} value={comment} onChange={e=>setComment(e.target.value)}/></label>{actions.map(a=><button key={a} disabled={disabled||(['comment','request_changes','reject'].includes(a)&&!comment.trim())} onClick={()=>act(a)}>{a.replaceAll('_',' ')}</button>)}</>}
 <h3>Review notifications and audit history</h3>{(draft.review_events||[]).slice().reverse().map(e=><article key={e.id}><strong>{e.action.replaceAll('_',' ')} · {e.actor_name}</strong><p>{e.at} · revision {e.revision}</p><p style={{whiteSpace:'pre-wrap'}}>{e.comment}</p></article>)}</section>;
}
