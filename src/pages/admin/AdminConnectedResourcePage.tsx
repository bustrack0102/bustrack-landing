import React from 'react';
import { AdminResourcePage } from './AdminResourcePage';
import {
  adminResourceConfigs,
  destinosResource,
  empresasResource,
  fuentesDatosResource,
  horariosResource,
  mediosResource,
  paradasResource,
  rutasResource,
  tarifasResource,
  valoracionesResource,
  type ConnectedResourceKey,
} from './adminResourceConfigs';

export function isConnectedResourceKey(key: string): key is ConnectedResourceKey {
  return Object.prototype.hasOwnProperty.call(adminResourceConfigs, key);
}

interface AdminConnectedResourcePageProps {
  resourceKey: ConnectedResourceKey;
}

export const AdminConnectedResourcePage: React.FC<AdminConnectedResourcePageProps> = ({
  resourceKey,
}) => {
  switch (resourceKey) {
    case 'empresas':
      return <AdminResourcePage config={empresasResource} />;
    case 'medios-transporte':
      return <AdminResourcePage config={mediosResource} />;
    case 'rutas':
      return <AdminResourcePage config={rutasResource} />;
    case 'paradas':
      return <AdminResourcePage config={paradasResource} />;
    case 'destinos':
      return <AdminResourcePage config={destinosResource} />;
    case 'horarios':
      return <AdminResourcePage config={horariosResource} />;
    case 'tarifas':
      return <AdminResourcePage config={tarifasResource} />;
    case 'valoraciones':
      return <AdminResourcePage config={valoracionesResource} />;
    case 'importaciones':
      return <AdminResourcePage config={fuentesDatosResource} />;
    default:
      return null;
  }
};
