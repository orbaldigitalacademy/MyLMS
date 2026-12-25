import api from './api';

export const studioAPI = {
  uploadMaterial: (id,revision,file) => {const form=new FormData();form.append('revision',String(revision));form.append('file',file);return api.post('/ai-courses/drafts/'+encodeURIComponent(id)+'/materials',form);},
  removeMaterial: (id,revision,materialId) => api.delete('/ai-courses/drafts/'+encodeURIComponent(id)+'/materials/'+encodeURIComponent(materialId),{params:{revision}}),
  dashboard: () => api.get('/instructor/dashboard'),
  courses: () => api.get('/instructor/courses'),
  drafts: (skip=0) => api.get('/ai-courses/drafts', {params:{skip,limit:50}}),
  draft: id => api.get('/ai-courses/drafts/'+encodeURIComponent(id)),
  create: data => api.post('/ai-courses/drafts',data),
  save: (id,data) => api.put('/ai-courses/drafts/'+encodeURIComponent(id),data),
  remove: (id,revision) => api.delete('/ai-courses/drafts/'+encodeURIComponent(id),{params:{revision}}),
  instructors: () => api.get('/admin/instructors'),
  invite: data => api.post('/admin/instructors',data),
  policy: (id,data) => api.put('/admin/instructors/'+encodeURIComponent(id)+'/policy',data),
  block: (id,blocked) => api.put('/admin/users/'+encodeURIComponent(id)+(blocked?'/block':'/unblock')),
  assign: (id,instructor_id) => api.put('/admin/courses/'+encodeURIComponent(id)+'/instructor',{instructor_id}),
  settings: () => api.get('/admin/ai-studio/settings'),
  usage: () => api.get('/ai-courses/usage'),
  generate: (id,revision) => api.post('/ai-courses/drafts/'+encodeURIComponent(id)+'/generate-outline',{revision}),
  cancel: (id,revision) => api.post('/ai-courses/drafts/'+encodeURIComponent(id)+'/cancel-outline',{revision}),
  outline: (id,revision,outline) => api.put('/ai-courses/drafts/'+encodeURIComponent(id)+'/outline',{revision,outline}),
  approve: (id,revision) => api.post('/ai-courses/drafts/'+encodeURIComponent(id)+'/approve-outline',{revision}),
};
export const errorText = e => {
  const detail=e.response?.data?.detail;
  return typeof detail==='string'?detail:Array.isArray(detail)?detail.map(x=>x.msg).join('; '):'Request failed. Try again.';
};
