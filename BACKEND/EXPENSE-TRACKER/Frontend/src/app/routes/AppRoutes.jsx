import React from 'react'
import Protected from '../Protected';
import { Route, Routes } from 'react-router-dom';

import Login from '../../feature/Auth/pages/Login';
import Register from '../../feature/Auth/pages/Register';
import VerifyOTP from '../../feature/Auth/pages/VerifyOTP';
import Dashboard from '../../feature/Expenses/pages/Dashboard';
import Profile from '../../feature/Auth/pages/Profile';
import Home from '../../feature/Auth/pages/Home';
import AppLayout from '../layout/AppLayout';
import NotFound from '../NotFound';

const AppRoutes = () => {
    
  return (
   <Routes>
    {/* PUBLIC ROUTES */}
    <Route element={<AppLayout />}>
    <Route path="/" element={<Home/>}/>
    </Route>
    
    <Route path="/login" element={<Login/>}/>
    <Route path="/register" element={<Register/>}/>
    <Route path="/verify-otp" element={<VerifyOTP/>}/>
    <Route path="*" element={<NotFound />} />
    
    

    {/* PROTECTED routes */}
    <Route element={<Protected />}>
        <Route element={<AppLayout />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
        </Route>
    </Route>
   </Routes>
  )
}

export default AppRoutes
