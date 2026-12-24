import React from 'react';
import { Outlet, useLocation } from 'react-router-dom';

export const AnimatedOutlet: React.FC = () => {
  const { pathname } = useLocation();
  return <div key={pathname} className="page-enter"><Outlet /></div>;
};
