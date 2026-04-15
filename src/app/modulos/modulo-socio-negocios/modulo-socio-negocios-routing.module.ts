import { NgModule } from '@angular/core';
import { Routes, RouterModule } from '@angular/router';

import { PanelClienteBySectorEstadoComponent } from './components/panel-reportes/panel-cliente-by-sector-estado/panel-cliente-by-sector-estado.component';

import { PanelSocioNegocioComponent } from './components/panel-socio-negocio/panel-socio-negocio.component';
import { SocioNegocioCreateComponent } from './components/socio-negocio-create/socio-negocio-create.component';
import { SocioNegocioUpdateComponent } from './components/socio-negocio-update/socio-negocio-update.component';
import { SocioNegocioVerComponent } from './components/socio-negocio-ver/socio-negocio-ver.component';
const ROUTES: Routes = [
  { path: 'panel-cliente-by-sector-estado', data: { breadcrumb: 'Reporte - Clientes' }, component: PanelClienteBySectorEstadoComponent },
  { path: 'panel-socio-negocio', data: { breadcrumb: 'Socios de Negocio' }, component: PanelSocioNegocioComponent },
  { path: 'socio-negocio-create', data: { breadcrumb: 'Crear Socio de Negocio' }, component: SocioNegocioCreateComponent },
  { path: 'socio-negocio-update/:id', data: { breadcrumb: 'Actualizar Socio de Negocio' }, component: SocioNegocioUpdateComponent },
  { path: 'socio-negocio-ver/:id', data: { breadcrumb: 'Visualizar Socio de Negocio' }, component: SocioNegocioVerComponent }
];

@NgModule({
    imports: [RouterModule.forChild(ROUTES)],
    exports: [RouterModule]
})
export class SocioNegociosRoutingNgModule {}
