import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup } from '@angular/forms';
import { ButtonAcces } from 'src/app/models/acceso-button.model';
import { GlobalsConstantsForm } from 'src/app/constants/globals-constants-form';
import { LanguageService } from 'src/app/services/language.service';
import { SwaCustomService } from 'src/app/services/swa-custom.service';
import { UserContextService } from 'src/app/services/user-context.service';
import { AccesoOpcionesService } from 'src/app/services/acceso-opciones.service';

import { OSKPService } from 'src/app/modulos/modulo-inventario/services/sap/oskp.service';
import { FilterRequestModel } from 'src/app/models/filter-request.model';
import { IOSKP } from 'src/app/modulos/modulo-inventario/interfaces/sap/oskp.interface';
import { OSKPFindByFiltroModel } from 'src/app/modulos/modulo-inventario/models/sap/oskp.model';


@Component({
  selector: 'app-inv-panel-sku-produccion-list',
  templateUrl: './panel-sku-produccion-list.component.html',
  styleUrls: ['./panel-sku-produccion-list.component.css']
})
export class PanelSkuProduccionListComponent implements OnInit {
  modeloForm: FormGroup;
  // Titulo del componente
  titulo                  = 'SKU producción';
  // Acceso de botones
  buttonAcces             : ButtonAcces = new ButtonAcces();
  // Name de los botones de accion
  globalConstants         : GlobalsConstantsForm = new GlobalsConstantsForm();
  isDataBlob              : Blob;
  isDisplay               : boolean = false;
  isDeleting              : boolean = false;
  isDisplayVisor          : boolean = false;
  isDisplayGenerandoVisor : boolean = false;

  columnas                : any[];
  opciones                : any[];

  modeloDelete            : IOSKP;
  modeloSelected          : IOSKP;
  list                    : IOSKP[] = [];
  params                  : OSKPFindByFiltroModel = new OSKPFindByFiltroModel();


  constructor
  (
    private router: Router,
    private fb: FormBuilder,
    public lenguageService: LanguageService,
    private userContextService: UserContextService,
    private readonly swaCustomService: SwaCustomService,
    private readonly accesoOpcionesService: AccesoOpcionesService,
    private oSKPService: OSKPService,
  ) {}


  ngOnInit() {
    this.onBuildForm();
    this.onBuildColumn();
    this.opcionesTabla();
    this.getList();
  }

  onBuildForm() {
    this.modeloForm = this.fb.group(
    {
      'filtro'        : new FormControl(''),
    });

    this.buttonAcces = this.accesoOpcionesService.getObtieneOpciones('app-inv-panel-sku-produccion-list');
  }


  onBuildColumn() {
    this.columnas = [
      { field: 'u_Number',          header: 'Número' },
      { field: 'u_ItemCode',        header: 'Código de artículo' },
      { field: 'u_ItemName',        header: 'Descripción de artículo' },
      { field: 'u_CardCode',        header: 'Código del cleinte' },
      { field: 'u_CardName',        header: 'Nombre del cleinte' },

    ];
  }

  opcionesTabla() {
    this.opciones = [
      { label: 'Editar',      icon: 'pi pi-pencil',                   command: () => { this.onClickEditar() } },
      { label: 'Eliminar',    icon: 'pi pi-trash',                    command: () => { this.onClickEliminar() } },
    ];
  }

  onSelectedItem(modelo: IOSKP) {
    this.modeloSelected = modelo;
  }

  onSetParametro()
  {
    this.params = this.modeloForm.getRawValue();
  }

  getList() {
    this.isDisplay = true;
    this.onSetParametro();
    this.oSKPService.getListByFiltro(this.params)
    .subscribe({next:(data: IOSKP[]) =>
    {
      this.isDisplay = false;
      this.list = data;
    },error:(e)=>{
      this.isDisplay = false;
      this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
    }
    });
  }

  onClickBuscar() {
    this.getList();
  }

  onClickCreate() {
    this.router.navigate(['/main/modulo-inv/panel-sku-produccion-create']);
  }

  onClickEditar(){
    this.router.navigate(['/main/modulo-inv/panel-sku-produccion-update', this.modeloSelected.docEntry]);
  }

  eliminar() {
    this.isDeleting = true;
    const params: any = { docEntry: this.modeloSelected.docEntry };
    this.oSKPService.setDelete(params)
    .subscribe({ next: (resp:any)=>{
      this.getList();
        this.isDeleting = false;
        this.swaCustomService.swaMsgExito(null);
      },
      error:(e)=>{
        this.isDeleting = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  onClickEliminar()
  {
    this.swaCustomService.swaConfirmation(
      this.globalConstants.titleEliminar,
      this.globalConstants.subTitleEliminar,
      this.globalConstants.icoSwalQuestion
    ).then((result) => {
      if (result.isConfirmed) {
        this.eliminar();
      }
    });
  }
}
