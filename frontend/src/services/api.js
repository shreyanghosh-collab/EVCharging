import axios from 'axios';
const api=axios.create({baseURL:import.meta.env.VITE_API_URL||'/api',timeout:15000});
api.interceptors.request.use(c=>{const t=localStorage.getItem('ev_token');if(t)c.headers.Authorization=`Bearer ${t}`;return c;});
api.interceptors.response.use(r=>r,e=>{if(e.response?.status===401){localStorage.removeItem('ev_token');localStorage.removeItem('ev_user');if(location.pathname!=='/login')location.assign('/login');}return Promise.reject(e);});
export default api;
