import { createContext, useContext, useEffect, useState } from 'react';
import api from '../api';
const AuthContext = createContext(null);
export function AuthProvider({ children }) {
  const [user,setUser]=useState(null), [loading,setLoading]=useState(true);
  useEffect(()=>{ const token=localStorage.getItem('craftcart_token'); if(token) api.get('/auth/me').then(r=>setUser(r.data.user)).catch(()=>localStorage.removeItem('craftcart_token')).finally(()=>setLoading(false)); else setLoading(false); },[]);
  const login=async (email,password)=>{const {data}=await api.post('/auth/login',{email,password});localStorage.setItem('craftcart_token',data.token);setUser(data.user);return data.user;};
  const register=async payload=>{const {data}=await api.post('/auth/register',payload);localStorage.setItem('craftcart_token',data.token);setUser(data.user);return data.user;};
  const logout=()=>{localStorage.removeItem('craftcart_token');setUser(null);};
  const refresh=async()=>{const {data}=await api.get('/auth/me');setUser(data.user);};
  return <AuthContext.Provider value={{user,loading,login,register,logout,refresh}}>{children}</AuthContext.Provider>;
}
export const useAuth=()=>useContext(AuthContext);
