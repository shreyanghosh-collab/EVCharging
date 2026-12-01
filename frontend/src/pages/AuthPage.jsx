import {useState} from 'react';
import {Link,useNavigate} from 'react-router-dom';
import {Zap,ArrowRight} from 'lucide-react';
import {useAuth} from '../context/AuthContext';
import Navbar from '../components/Navbar';

export default function AuthPage({register=false}) {
 const [form,setForm]=useState({name:'',email:'',phone:'',password:'',role:'CUSTOMER'});
 const [err,setErr]=useState(''); const [busy,setBusy]=useState(false);
 const {login,register:signup}=useAuth(); const nav=useNavigate();
 const change=e=>setForm({...form,[e.target.name]:e.target.value});
 const submit=async e=>{e.preventDefault();setErr('');setBusy(true);try{
  if(register){await signup(form);setErr('Account created. You can now sign in.');}
  else{await login(form);nav('/dashboard');}
 }catch(e){setErr(e.response?.data?.error||'Unable to complete request. Check the server connection.');}finally{setBusy(false);}};
 return <><Navbar/><main className="auth-shell"><section className="auth-art"><div className="art-orb"></div><div className="art-content"><span className="eyebrow light">CHARGING, REIMAGINED</span><h1>Power your journey.<br/><em>Everywhere.</em></h1><p>Find reliable EV charging, reserve your port, and get back on the road.</p><div className="art-points"><span>01 / Find a station</span><span>02 / Reserve a port</span><span>03 / Charge & go</span></div></div></section><section className="auth-form-side"><div className="auth-card"><Link to="/" className="brand"><span className="brand-icon"><Zap size={20}/></span>voltway</Link><span className="eyebrow">{register?'CREATE CUSTOMER ACCOUNT':'WELCOME BACK'}</span><h2>{register?'Join the electric movement':'Good to see you again'}</h2><p className="muted">{register?'Create your customer account.':'Sign in to manage your charging journey.'}</p><form onSubmit={submit} className="form-stack">
 {register&&<><label>Full name<input name="name" value={form.name} onChange={change} required placeholder="Alex Morgan"/></label><label>Phone<input name="phone" value={form.phone} onChange={change} required placeholder="+91 98765 43210"/></label></>}
 {!register&&<label>Login as<select name="role" value={form.role} onChange={change}><option value="CUSTOMER">Customer</option><option value="OWNER">Station owner</option><option value="ADMIN">Administrator</option></select></label>}
 <label>Email address<input type="email" name="email" value={form.email} onChange={change} required placeholder="you@example.com"/></label><label>Password<input type="password" name="password" value={form.password} onChange={change} minLength="8" required placeholder="At least 8 characters"/></label>
 {err&&<div className="notice">{err}</div>}<button className="btn btn-primary btn-wide" disabled={busy}>{busy?'Please wait…':register?'Create account':'Sign in'} <ArrowRight size={17}/></button></form>
 <p className="auth-switch">{register?'Already have an account?':'New to VoltWay?'} <Link to={register?'/login':'/register'}>{register?'Log in':'Register'}</Link></p>
 {!register&&<p className="auth-hint">Owner and administrator access is provisioned by the platform administrator. Public registration is for customers only.</p>}
 </div></section></main></>;
}
