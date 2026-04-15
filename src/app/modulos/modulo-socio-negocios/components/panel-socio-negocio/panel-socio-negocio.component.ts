import { Component, OnInit, OnDestroy } from '@angular/core';
import { MenuItem } from 'primeng/api';
import { SocioNegocioModel } from '../../models/socio-negocio.model';
import { SocioNegocioSapService } from '../../services/socio-negocios.service';
import { Router } from '@angular/router';
import { Subscription } from 'rxjs';
import { GlobalsConstantsForm } from '../../../../constants/globals-constants-form';
import { ButtonAcces } from 'src/app/models/acceso-button.model';
import { AccesoOpcionesService } from '../../../../services/acceso-opciones.service';
import { SwaCustomService } from '../../../../services/swa-custom.service';

@Component({
  selector: 'app-socio-negocio-panel-socio-negocio',
  templateUrl: './panel-socio-negocio.component.html',
  styleUrls: ['./panel-socio-negocio.component.css']
})
export class PanelSocioNegocioComponent implements OnInit, OnDestroy {

  titulo = 'Socio de Negocio';
  buttonAcces: ButtonAcces = new ButtonAcces();
  globalConstants: GlobalsConstantsForm = new GlobalsConstantsForm();

  filtroText = '';
  filtroRuc = '';
  filtroCardType = 'C';
  filtroTransType = '';

  listModelo: SocioNegocioModel[];
  columnas: any[];

  opciones: MenuItem[];
  modeloSelected: SocioNegocioModel;

  modeloEliminar: SocioNegocioModel;

  subscription: Subscription;

  constructor(private socioNegocioService: SocioNegocioSapService,
              private router: Router,
              private readonly accesoOpcionesService: AccesoOpcionesService,
              private readonly swaCustomService: SwaCustomService
              ) {}

  ngOnInit() {
    this.buttonAcces = this.accesoOpcionesService.getObtieneOpciones('app-socio-negocio-panel-socio-negocio');

    this.columnas = [
      { header: 'Código' },
      { header: 'RUC / Documento' },
      { header: 'Nombre / Razón Social' },
      { header: 'Tipo' },
      { header: 'Grupo' },
      { header: 'Cond. Pago' },
      { header: 'Límit. Crédito' },
    ];

    this.opciones = [
      {label: 'Ver', icon: 'pi pi-eye', command: () => {
          this.onToRowSelectView(this.modeloSelected);
      }},
      {label: 'Editar', icon: 'pi pi-pencil', command: () => {
          this.onToRowSelectEdit(this.modeloSelected);
      }},
      {label: 'Eliminar', icon: 'pi pi-trash', command: () => {
          this.onToRowSelectDelete(this.modeloSelected);
      }}
    ];

    // Forzando habilitación de botones (temporal hasta que se asigne en BD)
    if(this.buttonAcces) {
      this.buttonAcces.btnBuscar = false;
      this.buttonAcces.btnNuevo = false;
      this.buttonAcces.btnEditar = false;
      this.buttonAcces.btnEliminar = false;
    }

    if(!this.buttonAcces.btnBuscar){this.onListar();}
  }

  onToBuscar() {
    this.onListar();
  }

  onListar() {
    this.subscription = new Subscription();

    // Si tiene RUC, consultar por RUC y cargar data (espera un objeto o array)
    if (this.filtroRuc && this.filtroRuc.trim() !== '') {
      this.subscription = this.socioNegocioService.getBusinessPartnerByRUC(this.filtroRuc)
      .subscribe((resp: any) => {
        if (resp) {
          // Si el response es un objeto único, lo envolvemos en array for table
          this.listModelo = Array.isArray(resp) ? resp : [resp];
        } else {
          this.listModelo = [];
        }
      },
      (error) => {
        this.swaCustomService.swaMsgError(error?.error?.resultadoDescripcion || error?.message);
      });
      return;
    }

    this.subscription = this.socioNegocioService.getBusinessPartnersList(this.filtroText, this.filtroCardType, this.filtroTransType)
    .subscribe((resp: SocioNegocioModel[]) => {
      if (resp) {
          this.listModelo = resp;
        }
      },
      (error) => {
        this.swaCustomService.swaMsgError(error?.error?.resultadoDescripcion || error?.message);
      }
    );
  }

  onToRowSelectEdit(modelo: SocioNegocioModel) {
    this.router.navigate(['/main/modulo-socio-negocio/socio-negocio-update', modelo.cardCode]);
  }

  onToRowSelectView(modelo: SocioNegocioModel) {
      this.router.navigate(['/main/modulo-socio-negocio/socio-negocio-ver', modelo.cardCode]);
  }

  onToRowSelectDelete(modelo: SocioNegocioModel) {
    this.modeloEliminar = modelo;
    this.onConfirmDelete();
  }

  onToItemSelected(modelo: SocioNegocioModel) {
    this.modeloSelected = modelo;
  }

  onToCreate() {
    this.router.navigate(['/main/modulo-socio-negocio/socio-negocio-create']);
  }

  onConfirmDelete() {
    this.swaCustomService.swaConfirmation(
      this.globalConstants.titleEliminar,
      this.globalConstants.subTitleEliminar,
      this.globalConstants.icoSwalQuestion
    ).then((result) => {
      if (result.isConfirmed) {
        this.onToDelete();
      }
    });
  }

  onToDelete() {
    this.subscription = new Subscription();
    this.subscription = this.socioNegocioService.setDeleteBusinessPartner(this.modeloEliminar.cardCode)
    .subscribe((resp: any) => {
        this.swaCustomService.swaMsgExito('El registro ha sido eliminado exitosamente.');
        this.onListar();
      },
      (error) => {
        this.swaCustomService.swaMsgError(error?.error?.resultadoDescripcion || error?.message);
      }
    );
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }

}
