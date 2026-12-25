import {lazy,Suspense} from 'react';
import {BrowserRouter,Routes,Route} from 'react-router-dom';
import LandingPage from './pages/LandingPage';

const WorkspacePage=lazy(()=>import('./pages/WorkspacePage'));
export default function App(){
  return <BrowserRouter><Suspense fallback={<div style={{padding:'3rem',color:'#75e4b9'}}>Opening CodeLens workspace…</div>}><Routes><Route path="/" element={<LandingPage/>}/><Route path="/workspace" element={<WorkspacePage/>}/><Route path="*" element={<LandingPage/>}/></Routes></Suspense></BrowserRouter>
}
