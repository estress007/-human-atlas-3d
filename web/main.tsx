import {Component,type ReactNode} from 'react';
import {createRoot} from 'react-dom/client';
import Home from '../app/page';
import '../app/globals.css';

class AtlasErrorBoundary extends Component<{children:ReactNode},{error:string|null}>{
 state:{error:string|null}={error:null};
 static getDerivedStateFromError(e:unknown){return{error:e instanceof Error?e.message:'The 3D viewer encountered an unexpected error.'};}
 render(){
  if(this.state.error){
   return <div className="loading glass error" role="alert"><p>{this.state.error}</p><button type="button" onClick={()=>location.reload()}>Reload viewer</button></div>;
  }
  return this.props.children;
 }
}

createRoot(document.getElementById('root')!).render(<AtlasErrorBoundary><Home/></AtlasErrorBoundary>);
