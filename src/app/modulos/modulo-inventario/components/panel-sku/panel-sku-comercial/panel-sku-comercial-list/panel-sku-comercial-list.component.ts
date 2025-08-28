import { ActivatedRoute, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { GlobalsConstantsForm } from 'src/app/constants/globals-constants-form';
import { LayoutComponent } from 'src/app/layout/layout.component';
import { UtilService } from 'src/app/services/util.service';
import { LanguageService } from 'src/app/services/language.service';
import { SwaCustomService } from 'src/app/services/swa-custom.service';
import { UserContextService } from 'src/app/services/user-context.service';
import { ButtonAcces } from 'src/app/models/acceso-button.model';

import { OSKCService } from 'src/app/modulos/modulo-inventario/services/sap/oskc.service';
import { AccesoOpcionesService } from 'src/app/services/acceso-opciones.service';
import { IOSKC } from 'src/app/modulos/modulo-inventario/interfaces/sap/oskc.interface';
import { OSKCCreateModel, OSKCFindByDateModel } from 'src/app/modulos/modulo-inventario/models/sap/oskc.model';
import { DatePipe } from '@angular/common';
import { saveAs } from 'file-saver';


@Component({
  selector: 'app-inv-panel-sku-comercial-list',
  templateUrl: './panel-sku-comercial-list.component.html',
  styleUrls: ['./panel-sku-comercial-list.component.css']
})
export class PanelSkuComercialListComponent implements OnInit {
  modeloForm: FormGroup;
  // Titulo del componente
  titulo            = 'SKU comercial';
  // Acceso de botones
  buttonAcces       : ButtonAcces = new ButtonAcces();
  // Name de los botones de accion
  globalConstants   : GlobalsConstantsForm = new GlobalsConstantsForm();
  // MODAL: Progreso
  isSaving          : boolean = false;
  isDisplay         : boolean = false;
  isDeleting        : boolean = false;

  fecha             : string = this.datePipe.transform(new Date(), 'dd-MM-yyyy');
  nombreArchivo     : string = 'SKU comercial -' + this.fecha;

  opciones          : any = [];
  oskcList          : IOSKC[] = [];
  modeloSelected    : IOSKC;
  params            : OSKCFindByDateModel = new OSKCFindByDateModel();
  modeloSave        : OSKCCreateModel = new OSKCCreateModel();


  constructor
  (
    private router: Router,
    private fb: FormBuilder,
    public app: LayoutComponent,
    private readonly route: ActivatedRoute,
    private datePipe: DatePipe,
    private readonly swaCustomService: SwaCustomService,
    private readonly accesoOpcionesService: AccesoOpcionesService,
    public lenguageService: LanguageService,
    public readonly utilService: UtilService,
    private userContextService: UserContextService,
    private oSKCService: OSKCService
  ) {}

  ngOnInit() {
    this.onBuildForm();
    this.opcionesTabla();
    this.getList();
  }

  onBuildForm() {
    this.modeloForm = this.fb.group(
    {
      'strDate'       : new FormControl(new Date(new Date()), Validators.compose([Validators.required])),
      'endDate'       : new FormControl(new Date(new Date()), Validators.compose([Validators.required])),
    });

    this.buttonAcces = this.accesoOpcionesService.getObtieneOpciones('app-inv-panel-sku-comercial-list');
  }

  opcionesTabla() {
    this.opciones = [
      { label: 'Editar',      icon: 'pi pi-pencil',                   command: () => { this.onClickEditar() } },
      { label: 'Eliminar',    icon: 'pi pi-trash',                    command: () => { this.onClickElminar() } },
      //{ label: 'Visualizar',  icon: 'pi pi-eye',                      command: () => { this.onClickVisualizar() } },
    ];
  }

  onSelectedItem(modelo: any) {
    this.modeloSelected = modelo;
  }

  onClickBuscar() {
    this.getList();
  }

  getList() {
    this.isDisplay = true;
    this.params = this.modeloForm.getRawValue();
    this.oSKCService.getListByDateRange(this.params)
    .subscribe({next:(data: IOSKC[]) =>
    {
      this.isDisplay = false;
      this.oskcList = data;
      console.log("DATA: ",this.oskcList);
    },error:(e)=>{
      this.isDisplay = false;
      this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
    }
    });
  }

  onClickCreate() {
    this.router.navigate(['/main/modulo-inv/panel-sku-comercial-create']);
  }

  onToExcel() {
      this.isDisplay = true;
      this.params = this.modeloForm.getRawValue();
      this.oSKCService.getOSKCExcel(this.params)
      .subscribe({next:(response: any) => {
          saveAs(
            new Blob([response],
            {
              type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
            }),
            this.nombreArchivo + this.fecha
          );
          this.isDisplay = false;
          this.swaCustomService.swaMsgExito(null);
        },error:(e)=>{
          this.isDisplay = false;
          this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
        }
      });
    }

  onClickEditar(){
    this.router.navigate(['/main/modulo-inv/panel-sku-comercial-update', this.modeloSelected.u_Number]);
  }

  eliminar() {
    this.isDeleting = true;
    const params: any = { code: this.modeloSelected.code };
    this.oSKCService.setDelete(params)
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

  onClickElminar() {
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

  onClickVisualizar(){
  }
}
