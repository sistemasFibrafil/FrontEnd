import swal from 'sweetalert2';
import { saveAs } from 'file-saver';
import { SelectItem } from 'primeng/api';
import { DatePipe } from '@angular/common';
import { Component, OnInit } from '@angular/core';
import { ButtonAcces } from 'src/app/models/acceso-button.model';
import { FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';

import { GlobalsConstantsForm } from 'src/app/constants/globals-constants-form';

import { LanguageService } from 'src/app/services/language.service';
import { SwaCustomService } from 'src/app/services/swa-custom.service';
import { AccesoOpcionesService } from 'src/app/services/acceso-opciones.service';

import { IMes } from 'src/app/modulos/modulo-gestion/interfaces/web/definiciones/general/mes.interface';
import { IAnio } from 'src/app/modulos/modulo-gestion/interfaces/web/definiciones/general/anio.interface';
import { ISemana } from 'src/app/modulos/modulo-gestion/interfaces/web/definiciones/general/semana.interface';
import { IGrupoSocioNegocioSap } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/socio-negocios/grupo-socio-negocio.interface';
import { IOrdenVentaSeguimientoDetallado } from '../../../interfaces/sap/orden-venta-sap.interface';
import { FilterRequestModel } from 'src/app/models/filter-request.model';
import { TiempoService } from 'src/app/modulos/modulo-gestion/services/web/definiciones/general/tiempo.service';
import { OrdenVentaSapService } from '../../../services/sap/orden-venta-sap.service';
import { GrupoSocionegocioSapService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/socio-negocios/grupo-socio-negocio-sap.service';
import { SopCreateModel } from '../../../models/web/sop.model';
import { UserContextService } from 'src/app/services/user-context.service';
import { SopService } from '../../../services/web/sop.service';
import { IEmpleadoVentaSap } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/general/empleado-venta.interface';
import { SalesEmployeeSapService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/general/empleado-venta-sap.service';


@Component({
  selector: 'app-ven-panel-ov-preliminar-by-fecha',
  templateUrl: './panel-ov-preliminar-by-fecha.component.html',
  styleUrls: ['./panel-ov-preliminar-by-fecha.component.css']
})
export class PanelOrdenVentaPreliminarByFechaComponent implements OnInit {
  modeloForm: FormGroup;
  modeloFormSop: FormGroup;

  // Titulo del componente
  titulo = 'Reporte - Órdenes de Venta - Preliminar';
  subtitulo = 'Órdenes de Venta - Preliminar';
  // Acceso de botones
  buttonAcces: ButtonAcces = new ButtonAcces();
  // Name de los botones de accion
  globalConstants: GlobalsConstantsForm = new GlobalsConstantsForm();

  isDisplay: boolean = false;
  isSaving: boolean = false;

  opciones: any = [];
  statusList: SelectItem[];
  tipDocumentoList: SelectItem[];
  empleadoVentaList: SelectItem[];
  grupoClienteSapList: SelectItem[];

  empleadoVentaSelected: IEmpleadoVentaSap[];
  grupoClienteSelected: IGrupoSocioNegocioSap[];
  reporteList: IOrdenVentaSeguimientoDetallado[];

  modeloSave: SopCreateModel = new SopCreateModel();
  params: FilterRequestModel = new FilterRequestModel();
  paramsSop: FilterRequestModel = new FilterRequestModel();

  // Modal
  isVisualizar: boolean = false;
  listAnio: SelectItem[];
  listMes: SelectItem[];
  listSemana: SelectItem[];

  fecha: string = this.datePipe.transform(new Date(), 'dd-MM-yyyy');
  nombreArchivo: string = 'Órdenes de Venta - Preliminar - ' + this.fecha;

  constructor
  (
    private fb: FormBuilder,
    private datePipe: DatePipe,
    public lenguageService: LanguageService,
    private userContextService: UserContextService,
    private readonly swaCustomService: SwaCustomService,
    private readonly accesoOpcionesService: AccesoOpcionesService,
    private sopService: SopService,
    private tiempoService: TiempoService,
    private ordenVentaSapService: OrdenVentaSapService,
    private SalesEmployeeSapService: SalesEmployeeSapService,
    private grupoSocionegocioSapService: GrupoSocionegocioSapService
  ) {}

  ngOnInit() {
    this.onBuildForm();
    this.getListGrupoAll();
    this.getListEmpleadoVenta();
  }

  onBuildForm() {
    this.modeloForm = this.fb.group(
    {
        'dat1'                : new FormControl(new Date(new Date()), Validators.compose([Validators.required])),
        'dat2'                : new FormControl(new Date(new Date()), Validators.compose([Validators.required])),
        'msGrupoCliente'      : new FormControl('', Validators.compose([Validators.required])),
        'msEmpleadoVentaSap'  : new FormControl('', Validators.compose([Validators.required])),
        'text1'               : new FormControl(''),
    });

    this.buttonAcces = this.accesoOpcionesService.getObtieneOpciones('app-ven-panel-ov-preliminar-by-fecha');
  }

  getListGrupoAll() {
    const param: any = { cod1: 'C' };
    this.grupoSocionegocioSapService.getListByGroupType(param)
    .subscribe({next:(data: IGrupoSocioNegocioSap[]) =>{
        this.grupoClienteSapList = [];
        this.grupoClienteSelected = [];

        for (let item of data) {
          this.grupoClienteSelected.push({ groupCode: item.groupCode, groupName: item.groupName });
          this.grupoClienteSapList.push({ label: item.groupName, value: { groupCode: item.groupCode, groupName: item.groupName } });
        }
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListEmpleadoVenta() {
    this.SalesEmployeeSapService.getList()
    .subscribe({next:(data: IEmpleadoVentaSap[]) =>{
        this.empleadoVentaList = [];
        this.empleadoVentaSelected = [];

        for (let item of data) {
          this.empleadoVentaSelected.push({ slpCode: item.slpCode, slpName: item.slpName });
          this.empleadoVentaList.push({ label: item.slpName, value: { slpCode: item.slpCode, slpName: item.slpName } });
        }
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  onClickBuscar() {
    this.onListar();
  }

  onSetParametro()
  {
    this.params = this.modeloForm.getRawValue();
    this.params.cod1 = this.grupoClienteSelected.map(x=> x.groupCode).join(",");
    this.params.cod2 = this.empleadoVentaSelected.map(x=> x.slpCode).join(",");
  }

  onListar() {
    this.isDisplay = true;
    this.onSetParametro();
    this.ordenVentaSapService.getListOrdenVentaPreliminarPendienteByFecha(this.params)
    .subscribe({ next: (resp: IOrdenVentaSeguimientoDetallado[])=>{
        this.isDisplay = false;
        this.reporteList = resp;
      },
      error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  onClickExcel() {
    this.isDisplay = true;
    this.onSetParametro();
    this.ordenVentaSapService.getListOrdenVentaPreliminarPendienteExcelByFecha(this.params)
    .subscribe({next:(response: any) => {
        saveAs(
          new Blob([response],
          {
            type: 'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet',
          }),
          this.nombreArchivo
        );
        this.isDisplay = false;
        this.swaCustomService.swaMsgExito(null);
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }
}
