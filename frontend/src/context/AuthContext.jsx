import {createContext,useContext,useState} from 'react'; import api from '../services/api';
const C=createContext(null);
export function AuthProvider({children}){const [user,setUser]=useState(()=>JSON.parse(localStorage.getItem('ev_user')||'null'));
 const login=async(form)=>{const {data}=await api.post('/auth/login',form);localStorage.setItem('ev_token',data.token);localStorage.setItem('ev_user',JSON.stringify(data.user));setUser(data.user);};
 const register=async(form)=>api.post('/auth/register',form);
 const logout=()=>{localStorage.removeItem('ev_token');localStorage.removeItem('ev_user');setUser(null);};
 return <C.Provider value={{user,login,register,logout}}>{children}</C.Provider>;}
export const useAuth=()=>useContext(C);
