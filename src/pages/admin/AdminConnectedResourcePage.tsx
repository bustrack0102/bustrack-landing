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
      return <AdminResourcePage key={resourceKey} config={empresasResource} />;
    case 'medios-transporte':
      return <AdminResourcePage key={resourceKey} config={mediosResource} />;
    case 'rutas':
      return <AdminResourcePage key={resourceKey} config={rutasResource} />;
    case 'paradas':
      return <AdminResourcePage key={resourceKey} config={paradasResource} />;
    case 'destinos':
      return <AdminResourcePage key={resourceKey} config={destinosResource} />;
    case 'horarios':
      return <AdminResourcePage key={resourceKey} config={horariosResource} />;
    case 'tarifas':
      return <AdminResourcePage key={resourceKey} config={tarifasResource} />;
    case 'valoraciones':
      return <AdminResourcePage key={resourceKey} config={valoracionesResource} />;
    case 'importaciones':
      return <AdminResourcePage key={resourceKey} config={fuentesDatosResource} />;
    default:
      return null;
  }
};
