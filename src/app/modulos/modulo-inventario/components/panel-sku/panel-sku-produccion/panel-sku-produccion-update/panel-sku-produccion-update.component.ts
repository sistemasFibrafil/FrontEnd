import { ActivatedRoute, Params, Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { GlobalsConstantsForm } from 'src/app/constants/globals-constants-form';
import { LayoutComponent } from 'src/app/layout/layout.component';
import { UtilService } from 'src/app/services/util.service';
import { LanguageService } from 'src/app/services/language.service';
import { SwaCustomService } from 'src/app/services/swa-custom.service';
import { UserContextService } from 'src/app/services/user-context.service';

import { IOSKP, ISKP1, ISKP2 } from 'src/app/modulos/modulo-inventario/interfaces/sap/oskp.interface';
import { OSKPUpdateModel } from 'src/app/modulos/modulo-inventario/models/sap/oskp.model';
import { OSKPService } from 'src/app/modulos/modulo-inventario/services/sap/oskp.service';


@Component({
  selector: 'app-inv-panel-sku-produccion-update',
  templateUrl: './panel-sku-produccion-update.component.html',
  styleUrls: ['./panel-sku-produccion-update.component.css']
})
export class PanelSkuProduccionUpdateComponent implements OnInit {
  // Titulo del componente
  titulo                        = 'SKU producción';

  modeloFormDatCom              : FormGroup;
  modeloFormDatPrd              : FormGroup;
  modeloFormFacPrd              : FormGroup;
  modeloFormFacCal              : FormGroup;
  modeloFormCostDet             : FormGroup;
  globalConstants               : GlobalsConstantsForm = new GlobalsConstantsForm();

  // MODAL: Progreso
  isSaving                      : boolean = false;
  isDisplay                     : boolean = false;
  // MODAL: CLiente
  docEntry                      : number = 0;
  number                        : string = '';
  rollWeight                    : number = 0;

  // DETALLE
  columnas1                     : any[];
  columnas2                     : any[];
  opciones1                     : any[];
  opciones2                     : any[];

  // MODAL: Artículo
  indexArticulo                 : number = 0;
  indexProceso                  : number = 0;
  isVisualizarArticulo          : boolean = false;
  isVisualizarProceso           : boolean = false;

  modelo                        : IOSKP;
  detalle1                      : ISKP1[] = [];
  detalle2                      : ISKP2[] = [];
  detalleSelected1              : ISKP1;
  detalleSelected2              : ISKP2;
  modeloSave                    : OSKPUpdateModel = new OSKPUpdateModel();

  constructor
  (
    private router: Router,
    private fb: FormBuilder,
    public app: LayoutComponent,
    private readonly route: ActivatedRoute,
    public lenguageService: LanguageService,
    private userContextService: UserContextService,
    public readonly utilService: UtilService,
    private readonly swaCustomService: SwaCustomService,
    private oSKPService: OSKPService,
  ) {}

  ngOnInit() {
    this.onBuildForm();
    this.onBuildColumn();
    this.opcionesTabla();
    //this.isHabiliarControl();
    this.route.params.subscribe((params: Params) => {
      this.docEntry = params["id"];
      setTimeout(() => {
        this.getByDocEntry(this.docEntry);
      }, 10);
    });
  }

  onBuildForm() {
    this.modeloFormDatCom = this.fb.group(
    {
      'u_Number'        : new FormControl({ value: '', disabled: true  }),
      'u_ItemCode'      : new FormControl({ value: '', disabled: true  }),
      'u_ItemName'      : new FormControl({ value: '', disabled: true  }),
      'u_CardCode'      : new FormControl({ value: '', disabled: true  }),
      'u_CardName'      : new FormControl({ value: '', disabled: true  }),
    });
    this.modeloFormDatPrd = this.fb.group(
    {
      'u_PrdStrDate'    : new FormControl<Date | null>(null, { validators: [Validators.required], nonNullable: false }),
      'u_PrdEndDate'    : new FormControl<Date | null>(null, { validators: [Validators.required], nonNullable: false }),
      'u_PrdEndHour'    : new FormControl<Date | null>(null, { validators: [Validators.required], nonNullable: false }),
      'u_RollWeight'    : new FormControl('0'),
      'u_PrdForDetail'  : new FormControl({ value: '', disabled: false }),
      'u_PrdPresBale'   : new FormControl({ value: '', disabled: false }),
    });
    this.modeloFormFacPrd = this.fb.group(
    {
      'u_PrdFeaYes'     : new FormControl({ value: '', disabled: false }),
      'u_PrdFeaNo'      : new FormControl({ value: '', disabled: false }),
      'u_PrdFeaObs'     : new FormControl({ value: '', disabled: false }),
    });
    this.modeloFormFacCal = this.fb.group(
    {
      'u_FeaQuaInd'     : new FormControl({ value: '', disabled: false }),
      'u_FeaQuaJus'     : new FormControl({ value: '', disabled: false }),
    });
    this.modeloFormCostDet = this.fb.group(
    {
      'u_CosStrDate'    : new FormControl(null),
      'u_CosEndDate'    : new FormControl(null),
      'u_CosEndHour'    : new FormControl(null),
      'u_CosDetail'     : new FormControl({ value: '', disabled: false }),
    });

    this.addLine1();
    this.addLine2();
  }

  isHabiliarControl()
  {
    this.modeloFormDatCom.controls['u_ItemCode'].disable();
  }

  onBuildColumn() {
    this.columnas1 =
    [
      { field: 'u_processName',     header: 'PROCESO' },
      { field: 'u_DiscScrap',       header: '% DE SCRAP' },
    ];
    this.columnas2 =
    [
      { field: 'u_ItemCode',        header: 'CÓDIGO' },
      { field: 'u_ItemName',        header: 'DESCRIPCIÓN' },
      { field: 'u_Porcentaje',      header: 'PORCENTAJE' },
    ];
  }

  opcionesTabla() {
    this.opciones1 = [
      { label: 'Añadir línea',      icon: 'pi pi-pencil',      command: () => { this.onClickAddLine1() } },
      { label: 'Borrar línea',      icon: 'pi pi-times',       command: () => { this.onClickDelete1() } },
    ];

    this.opciones2 = [
      { label: 'Añadir línea',      icon: 'pi pi-pencil',      command: () => { this.onClickAddLine2() } },
      { label: 'Borrar línea',      icon: 'pi pi-times',       command: () => { this.onClickDelete2() } },
    ];
  }

  onSelectedItem1(modelo: ISKP1) {
    this.detalleSelected1 = modelo;
    if(this.detalle1.filter(x => x.u_ProcessCode === '').length === 0){
      this.opciones1.find(x => x.label == "Añadir línea").visible = true;
    } else {
      this.opciones1.find(x => x.label == "Añadir línea").visible = false;
    }
    if(this.detalle1.length > 0){
      this.opciones1.find(x => x.label == "Borrar línea").visible = true;
    } else {
      this.opciones1.find(x => x.label == "Borrar línea").visible = false;
    }
  }

  onSelectedItem2(modelo: ISKP2) {
    this.detalleSelected2 = modelo;
    if(this.detalle2.filter(x => x.u_ItemCode === '').length === 0){
      this.opciones2.find(x => x.label == "Añadir línea").visible = true;
    } else {
      this.opciones2.find(x => x.label == "Añadir línea").visible = false;
    }
    if(this.detalle2.length > 0){
      this.opciones2.find(x => x.label == "Borrar línea").visible = true;
    } else {
      this.opciones2.find(x => x.label == "Borrar línea").visible = false;
    }
  }

  onSelectedSKC(value: any) {
    this.number = value.u_Number;
    this.modeloFormDatCom.patchValue({ 'u_Number': value.u_Number, 'u_ItemName': value.u_ItemName, 'u_CardCode': value.u_CardCode, 'u_CardName': value.u_CardName });
  }

  blurRollWeight(){
    var rollWeight = this.utilService.onRedondearDecimalConCero(this.rollWeight,3);
    this.modeloFormDatPrd.patchValue({ 'u_RollWeight': rollWeight });
  }

  //#region <<< DETALLE >>>
  onOpenProceso(index: number) {
    this.indexProceso = index;
    this.isVisualizarProceso = !this.isVisualizarProceso;
  }

  onSelectedProceso(value: any) {
    this.detalle1[this.indexProceso].u_ProcessCode = value.code;
    this.detalle1[this.indexProceso].u_ProcessName = value.name;
    this.isVisualizarProceso = !this.isVisualizarProceso;
  }

  onClickCloseProceso()
  {
    this.isVisualizarProceso = !this.isVisualizarProceso;
  }

  onOpenArticulo(index: number) {
    this.indexArticulo = index;
    this.isVisualizarArticulo = !this.isVisualizarArticulo;
  }

  onSelectedArticulo(value: any) {
    this.detalle2[this.indexArticulo].u_ItemCode = value.itemCode;
    this.detalle2[this.indexArticulo].u_ItemName = value.itemName;
    this.isVisualizarArticulo = !this.isVisualizarArticulo;
  }

  onClickCloseArticulo()
  {
    this.isVisualizarArticulo = !this.isVisualizarArticulo;
  }

  addLine1()
  {
    this.detalle1.push({lineId: 0, u_ProcessCode: '', u_ProcessName: '', u_Percentage: 0 });
  }

  addLine2()
  {
    this.detalle2.push({lineId: 0, u_ItemCode: '', u_ItemName: '', u_Percentage: 0 });
  }

  onClickAddLine1()
  {
    this.addLine1();
  }

  onClickAddLine2()
  {
    this.addLine2();
  }

  onClickDelete1()
  {
    let index = this.detalle1.indexOf(this.detalleSelected1);
    this.detalle1.splice(+index, 1);
    if(this.detalle1.length === 0) this.addLine1();
  }

  onClickDelete2()
  {
    let index = this.detalle2.indexOf(this.detalleSelected2);
    this.detalle2.splice(+index, 1);

    if(this.detalle2.length === 0) this.addLine2();
  }
  //#endregion


  set(value: IOSKP)
  {
    this.number = value.u_Number;

    this.modeloFormDatCom.controls['u_Number'].setValue( value.u_Number );
    this.modeloFormDatCom.controls['u_ItemCode'].setValue( value.u_ItemCode );
    this.modeloFormDatCom.controls['u_ItemName'].setValue( value.u_ItemName );
    this.modeloFormDatCom.controls['u_CardCode'].setValue( value.u_CardCode );
    this.modeloFormDatCom.controls['u_CardName'].setValue( value.u_CardName );

    this.modeloFormDatPrd.controls['u_PrdStrDate'].setValue( value.u_PrdStrDate == null ?  null : new Date(value.u_PrdStrDate) );
    this.modeloFormDatPrd.controls['u_PrdEndDate'].setValue( value.u_PrdEndDate == null ?  null : new Date(value.u_PrdEndDate) );
    this.modeloFormDatPrd.controls['u_PrdEndHour'].setValue( value.u_PrdEndHour == null ?  null : new Date(value.u_PrdEndHour) );
    this.modeloFormDatPrd.controls['u_RollWeight'].setValue( this.utilService.onRedondearDecimalConCero(value.u_RollWeight,3) );
    this.modeloFormDatPrd.controls['u_PrdForDetail'].setValue( value.u_PrdForDetail );
    this.modeloFormDatPrd.controls['u_PrdPresBale'].setValue( value.u_PrdPresBale );

    this.modeloFormFacPrd.controls['u_PrdFeaYes'].setValue( value.u_PrdFeaYes );
    this.modeloFormFacPrd.controls['u_PrdFeaNo'].setValue( value.u_PrdFeaNo );
    this.modeloFormFacPrd.controls['u_PrdFeaObs'].setValue( value.u_PrdFeaObs );

    this.modeloFormFacCal.controls['u_FeaQuaInd'].setValue( value.u_FeaQuaInd );
    this.modeloFormFacCal.controls['u_FeaQuaJus'].setValue( value.u_FeaQuaJus );

    this.modeloFormCostDet.controls['u_CosStrDate'].setValue( value.u_CosStrDate == null ?  null : new Date(value.u_CosStrDate) );
    this.modeloFormCostDet.controls['u_CosEndDate'].setValue( value.u_CosEndDate == null ?  null : new Date(value.u_CosEndDate) );
    this.modeloFormCostDet.controls['u_CosEndHour'].setValue( value.u_CosEndHour == null ?  null : new Date(value.u_CosEndHour) );
    this.modeloFormCostDet.controls['u_CosDetail'].setValue( value.u_CosDetail );

    this.detalle1 = value.line1;
    this.detalle2 = value.line2;
  }

  getByDocEntry(docEntry: number) {
    this.isDisplay = true;
    this.oSKPService.getByDocEntry(docEntry)
    .subscribe({next:(data: IOSKP) => {
      this.isDisplay = false;
      this.modelo = data;
      this.set(this.modelo);
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  //#region <<< SAVE >>>
  onValidatedSave(){
    const number = this.modeloFormDatCom.controls['u_Number'].value;
    const itemCode = this.modeloFormDatCom.controls['u_ItemCode'].value;

    if(number ==="")
    {
      this.isSaving = false;
      this.swaCustomService.swaMsgInfo('El SKU prodcción no tiene el N° Correlativo.');
      return false;
    }

    if(itemCode ==="")
    {
      this.isSaving = false;
      this.swaCustomService.swaMsgInfo('El código de artículo está vacío.');
      return false;
    }

    for (let index = 0; index < this.detalle1.length; index++) {
      if(this.detalle1[index].u_ProcessCode == "")
      {
        this.isSaving = false;
        this.swaCustomService.swaMsgInfo('Seleccione el <b>proceso</b> en la pestaña <b>Datos de producción</b>. Línea: ' + (index + 1).toString());
        return false;
      }
      if(this.detalle1[index].u_Percentage == 0)
      {
        this.isSaving = false;
        this.swaCustomService.swaMsgInfo('Ingrese el <b>porcentaje</b> de proceso en la pestaña <b>Datos de producción</b>. Línea: ' + (index + 1).toString());
        return false;
      }
    }

    for (let index = 0; index < this.detalle2.length; index++) {
      if(this.detalle2[index].u_ItemCode == "")
      {
        this.isSaving = false;
        this.swaCustomService.swaMsgInfo('Seleccione la <b>materia prima</b> en la pestaña <b>Datos de producción</b>. Línea: ' + (index + 1).toString());
        return false;
      }
      if(this.detalle2[index].u_Percentage == 0)
      {
        this.isSaving = false;
        this.swaCustomService.swaMsgInfo('Ingrese el <b>porcentaje</b> de marteria prima en la pestaña <b>Datos de producción</b>. Línea: ' + (index + 1).toString());
        return false;
      }
    }

    return true;
  }

  save() {
    debugger
    this.isSaving = true;
    if(!this.onValidatedSave()) return;

    this.modeloSave.docEntry          = this.docEntry;
    this.modeloSave.u_Number          = this.modeloFormDatCom.controls['u_Number'].value;
    this.modeloSave.u_ItemCode        = this.modeloFormDatCom.controls['u_ItemCode'].value;

    this.modeloSave.u_PrdStrDate      = new Date(this.modeloFormDatPrd.controls['u_PrdStrDate'].value);
    this.modeloSave.u_PrdEndDate      = new Date(this.modeloFormDatPrd.controls['u_PrdEndDate'].value);
    this.modeloSave.u_PrdEndHour      = new Date(this.modeloFormDatPrd.controls['u_PrdEndHour'].value);
    this.modeloSave.u_RollWeight      = this.modeloFormDatPrd.controls['u_RollWeight'].value;
    this.modeloSave.u_PrdForDetail    = this.modeloFormDatPrd.controls['u_PrdForDetail'].value;
    this.modeloSave.u_PrdPresBale     = this.modeloFormDatPrd.controls['u_PrdPresBale'].value;

    this.modeloSave.u_PrdFeaYes       = this.modeloFormFacPrd.controls['u_PrdFeaYes'].value;
    this.modeloSave.u_PrdFeaNo        = this.modeloFormFacPrd.controls['u_PrdFeaNo'].value;
    this.modeloSave.u_PrdFeaObs       = this.modeloFormFacPrd.controls['u_PrdFeaObs'].value;

    this.modeloSave.u_FeaQuaInd       = this.modeloFormFacCal.controls['u_FeaQuaInd'].value;
    this.modeloSave.u_FeaQuaJus       = this.modeloFormFacCal.controls['u_FeaQuaJus'].value;

    this.modeloSave.u_CosStrDate      = this.modeloFormCostDet.controls['u_CosStrDate'].value === null ? null : new Date(this.modeloFormCostDet.controls['u_CosStrDate'].value);
    this.modeloSave.u_CosEndDate      = this.modeloFormCostDet.controls['u_CosEndDate'].value === null ? null : new Date(this.modeloFormCostDet.controls['u_CosEndDate'].value);
    this.modeloSave.u_CosEndHour      = this.modeloFormCostDet.controls['u_CosEndHour'].value === null ? null : new Date(this.modeloFormCostDet.controls['u_CosEndHour'].value);
    this.modeloSave.u_CosDetail       = this.modeloFormCostDet.controls['u_CosDetail'].value;

    this.modeloSave.line1 = [];
    this.modeloSave.line2 = [];

    for (let index = 0; index < this.detalle1.length; index++) {
      this.modeloSave.line1.push
      ({
        lineId              : this.detalle1[index].lineId,
        u_ProcessCode       : this.detalle1[index].u_ProcessCode,
        u_Percentage        : this.detalle1[index].u_Percentage
      });
    }

    for (let index = 0; index < this.detalle2.length; index++) {
      this.modeloSave.line2.push
      ({
        lineId              : this.detalle1[index].lineId,
        u_ItemCode          : this.detalle2[index].u_ItemCode,
        u_Percentage        : this.detalle2[index].u_Percentage
      });
    }

    this.oSKPService.setUpdate(this.modeloSave)
    .subscribe({ next: (data:any)=>{
        this.isSaving = false;
        this.swaCustomService.swaMsgExito(null);
        this.onClickBack();
      },
      error:(e)=>{
        this.isSaving = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  onClickSave() {
    this.swaCustomService.swaConfirmation(
      this.globalConstants.titleGrabar,
      this.globalConstants.subTitleGrabar,
      this.globalConstants.icoSwalQuestion
    ).then((result) => {
      if (result.isConfirmed) {
        this.save();
      }
    });
  }
  //#endregion


  onClickBack() {
    this.router.navigate(['/main/modulo-inv/panel-sku-produccion-list']);
  }
}
