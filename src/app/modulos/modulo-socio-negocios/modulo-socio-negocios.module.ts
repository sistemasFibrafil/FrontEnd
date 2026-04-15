import { NgModule } from '@angular/core';
import { CommonModule } from '@angular/common';
import { ReactiveFormsModule, FormsModule } from '@angular/forms';

import { SocioNegociosRoutingNgModule } from './modulo-socio-negocios-routing.module';
import { SocioNegociosPrimeNgModule } from './modulo-socio-negocios-primeng.module';

import { CompartidoModule } from '../modulo-compartido/modulo-compartido.module';

import { PanelClienteBySectorEstadoComponent } from './components/panel-reportes/panel-cliente-by-sector-estado/panel-cliente-by-sector-estado.component';

import { PanelSocioNegocioComponent } from './components/panel-socio-negocio/panel-socio-negocio.component';
import { SocioNegocioCreateComponent } from './components/socio-negocio-create/socio-negocio-create.component';
import { SocioNegocioUpdateComponent } from './components/socio-negocio-update/socio-negocio-update.component';
import { SocioNegocioVerComponent } from './components/socio-negocio-ver/socio-negocio-ver.component';

@NgModule({
    declarations:
    [
      PanelClienteBySectorEstadoComponent,
      PanelSocioNegocioComponent,
      SocioNegocioCreateComponent,
      SocioNegocioUpdateComponent,
      SocioNegocioVerComponent
    ],
    imports:
    [
      CommonModule,
      SocioNegociosPrimeNgModule,
      SocioNegociosRoutingNgModule,
      FormsModule,
      ReactiveFormsModule,
      CompartidoModule
    ],
    exports: [],
    providers: [],
})
export class SocioNegociosModule {}
