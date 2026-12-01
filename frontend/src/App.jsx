import {BrowserRouter,Routes,Route,Navigate} from 'react-router-dom';import {AuthProvider,useAuth} from './context/AuthContext';import Home from './pages/Home';import AuthPage from './pages/AuthPage';import Dashboard from './pages/Dashboard';
function Protected(){const {user}=useAuth();return user?<Dashboard/>:<Navigate to="/login" replace/>;}
function AppRoutes(){return <Routes><Route path="/" element={<Home/>}/><Route path="/login" element={<AuthPage/>}/><Route path="/register" element={<AuthPage register/>}/><Route path="/dashboard" element={<Protected/>}/><Route path="*" element={<Navigate to="/" replace/>}/></Routes>}
export default function App(){return <BrowserRouter><AuthProvider><AppRoutes/></AuthProvider></BrowserRouter>}
