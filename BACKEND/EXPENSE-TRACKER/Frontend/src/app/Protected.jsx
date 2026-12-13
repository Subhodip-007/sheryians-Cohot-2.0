import React from 'react'
import { useAuth } from '../feature/Auth/hooks/useAuth';

import { Navigate, Outlet } from 'react-router-dom';

const Protected = () => {
    const {isAuthenticated , isLoading} = useAuth()
     if(isLoading){
    return <div>Loading..</div>
   }
   if(!isAuthenticated){
    return <Navigate to="/login" replace/>
   }
  return (
    <Outlet/>
  )
}

export default Protected
