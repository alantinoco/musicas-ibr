import React from 'react';
import { BrowserRouter, Navigate, Route, Routes } from 'react-router-dom';
import { AdminAuthGuardContainer } from './containers/admin/AdminAuthGuardContainer';
import { AdminLoginContainer } from './containers/admin/AdminLoginContainer';
import { AdminMembersContainer } from './containers/admin/AdminMembersContainer';
import { AdminServicesContainer } from './containers/admin/AdminServicesContainer';
import { AdminSongsContainer } from './containers/admin/AdminSongsContainer';
import { HomeContainer } from './containers/HomeContainer';
import { SongDetailContainer } from './containers/SongDetailContainer';

export function App(): React.JSX.Element {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/" element={<HomeContainer />} />
        <Route path="/louvor/:id" element={<SongDetailContainer />} />
        <Route path="/admin/login" element={<AdminLoginContainer />} />
        <Route path="/admin" element={<AdminAuthGuardContainer />}>
          <Route index element={<Navigate to="louvores" replace />} />
          <Route path="louvores" element={<AdminSongsContainer />} />
          <Route path="cultos" element={<AdminServicesContainer />} />
          <Route path="membros" element={<AdminMembersContainer />} />
        </Route>
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </BrowserRouter>
  );
}
