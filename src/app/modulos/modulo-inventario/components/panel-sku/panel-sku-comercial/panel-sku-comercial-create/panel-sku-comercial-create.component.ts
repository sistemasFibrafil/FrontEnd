import { SelectItem } from 'primeng/api';
import { Router } from '@angular/router';
import { Component, OnInit } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { GlobalsConstantsForm } from 'src/app/constants/globals-constants-form';
import { LayoutComponent } from 'src/app/layout/layout.component';
import { UtilService } from 'src/app/services/util.service';
import { LanguageService } from 'src/app/services/language.service';
import { SwaCustomService } from 'src/app/services/swa-custom.service';
import { UserContextService } from 'src/app/services/user-context.service';

import { OSKCService } from 'src/app/modulos/modulo-inventario/services/sap/oskc.service';
import { TiempoVidaService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/tiempo-vida.service';
import { TipoLaminadoService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/tipo-unidad.service';
import { ColorImpresionService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/color-impresion.service';
import { SalesEmployeeSapService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/general/empleado-venta-sap.service';
import { SubGrupoArticuloService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/sub-grupo-articulo-sap.service';
import { CamposDefinidoUsuarioService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/general/campo-defnido-usuario.service';
import { OSKCCreateModel } from 'src/app/modulos/modulo-inventario/models/sap/oskc.model';
import { ITiempoVida } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/tiempo-vida.interface';
import { ITipoLaminado } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/tipo-laminado.interface';
import { IColorImpresion } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/color-impresion.interface';
import { IGrupoArticulo, ISubGrupoArticulo } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/grupo-articulo-sap.interface';
import { IEmpleadoVentaSap } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/general/empleado-venta.interface';
import { ICampoDefnidoUsuario } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/general/campo-definido-usuario.interface';
import { UnidadMedidaService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/unidad-medida.service';
import { IUnidadMedida } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/unidad-medidad.interface';
import { GrupoArticuloService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/grupo-articulo-sap.service';
import { ILongitudAncho } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/longitud-ancho.interface';
import { LongitudAnchoService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/longitud-ancho.service';

interface Valor {
  code  : string,
  name  : string
}

@Component({
  selector: 'app-inv-panel-sku-comercial-create',
  templateUrl: './panel-sku-comercial-create.component.html',
  styleUrls: ['./panel-sku-comercial-create.component.css']
})
export class PanelSkuComercialCreateComponent implements OnInit {
  // Titulo del componente
  titulo                        = 'SKU comercial';

  modeloForm                    : FormGroup;
  globalConstants               : GlobalsConstantsForm = new GlobalsConstantsForm();

  // MODAL: Progreso
  isSaving                      : boolean = false;
  isDisplay                     : boolean = false;

  // MODAL: Articulo
  itemCode                      : string = '';
  // MODAL: CLiente
  cardCode                      : string = '';

  valor                         : Valor[];
  valorList                     : SelectItem[];
  oSlpList                      : SelectItem[];
  statusList                    : SelectItem[];
  grupoList                     : SelectItem[];
  subGrupoList                  : SelectItem[];
  unidadMedidaList              : SelectItem[];
  largoAnchoList                : SelectItem[];
  colorList                     : SelectItem[];
  tipoLaminadoList              : SelectItem[];
  tipoImpresionList             : SelectItem[];
  colorImpresionList            : SelectItem[];
  tiempoVidaList                : SelectItem[];
  modeloSave                    : OSKCCreateModel = new OSKCCreateModel();

  constructor
  (
    private router: Router,
    private fb: FormBuilder,
    public app: LayoutComponent,
    public lenguageService: LanguageService,
    private userContextService: UserContextService,
    public readonly utilService: UtilService,
    private readonly swaCustomService: SwaCustomService,
    private oSKCService: OSKCService,
    private tiempoVidaService: TiempoVidaService,
    private tipoLaminadoService: TipoLaminadoService,
    private unidadMedidaService: UnidadMedidaService,
    private grupoArticuloService: GrupoArticuloService,
    private longitudAnchoService: LongitudAnchoService,
    private colorImpresionService: ColorImpresionService,
    private SalesEmployeeSapService: SalesEmployeeSapService,
    private subGrupoArticuloService: SubGrupoArticuloService,
    private camposDefinidoUsuarioService: CamposDefinidoUsuarioService,
  ) {}

  ngOnInit() {
    this.onBuildForm();
    this.getListValor();
    this.getListOslp();
    this.getListStatus();
    this.getListGrupoArticulo();
    this.getListSubgrupoArticulo();
    this.getListUnidadMedida();
    this.getListLongitudAncho();
    this.getListColor();
    this.getListTipoLaminado();
    this.getListColorImpresion();
    this.getListTiempoVida();
    setTimeout(() => {
      this.inicializar();
    }, 500);
  }

  onBuildForm() {
    this.modeloForm = this.fb.group(
    {
      'u_Number'        : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required, Validators.maxLength(15), Validators.minLength(15)])),
      'u_SlpCode'       : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_Status'        : new FormControl({ value: '',  disabled: true  }, Validators.compose([Validators.required])),
      'u_DocDate'       : new FormControl<Date | null>({ value: new Date(),  disabled: true }, { validators: [Validators.required], nonNullable: false }),
      'u_CardCode'      : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_CardName'      : new FormControl({ value: '',  disabled: true  }, Validators.compose([Validators.required])),
      'u_ItemCodeBase'  : new FormControl({ value: '',  disabled: true  }),
      'u_ItemNameBase'  : new FormControl({ value: '',  disabled: true  }),
      'u_ItmsGrpCod'    : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_ItmsSGrpCod'   : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_ItemName'      : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_Quantity'      : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_UnitMsrCode'   : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_Wide'          : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_UnitCode'      : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_Long'          : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_GrMtSq'        : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_ItemWeight'    : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_ColorCode'     : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_Laminate'      : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_LamTypCode'    : new FormControl({ value: '',  disabled: true  }),
      'u_Linner'        : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_LinnWeight'    : new FormControl({ value: '0', disabled: true  }),
      'u_Print'         : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_PrintColCode'  : new FormControl({ value: '',  disabled: true  }),
      'u_Fuelle'        : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_UvByMonCode'   : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_PrjMonVol'     : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_Price'         : new FormControl({ value: '0', disabled: false }, Validators.compose([Validators.required])),
      'u_Observations'  : new FormControl({ value: '',  disabled: false }),
    });
  }

  inicializar() {
    this.blurQuantity();
    this.blurWide();
    this.blurLong();
    this.blurGrMtSq();
    this.blurItemWeight();
    this.blurLinnWeight();
    this.blurPrjMonVol();
    this.blurPrice();
  }

  getListValor() {
    this.valor =
    [
      { code  : 'Y', name: 'SI'},
      { code  : 'N', name: 'NO'},
    ];

    this.valorList = [];
    for (let item of this.valor) {
      this.valorList.push({ label: item.name, value: item.code });
    }

    const item: any = this.valorList.find(x=>x.value === 'N');
    this.modeloForm.controls['u_Laminate'].setValue({ label: item.label, value: item.value });
    this.modeloForm.controls['u_Linner'].setValue({ label: item.label, value: item.value });
    this.modeloForm.controls['u_Print'].setValue({ label: item.label, value: item.value });
    this.modeloForm.controls['u_Fuelle'].setValue({ label: item.label, value: item.value });
  }

  getListOslp() {
    this.isDisplay = true;
    this.SalesEmployeeSapService.getList()
    .subscribe({next:(data: IEmpleadoVentaSap[]) =>{
        this.oSlpList = [];
        for (let item of data) {
          this.oSlpList.push({ label: item.slpName, value: item.slpCode });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListStatus() {
    this.isDisplay = true;
    var params = { tableID : '@FIB_OSKC', aliasID: 'Status' };
    this.camposDefinidoUsuarioService.getListByFiltro(params)
    .subscribe({next:(data: ICampoDefnidoUsuario[]) =>{
        this.statusList = [];
        for (let item of data) {
          this.statusList.push({ label: item.descr, value: item.fldValue });
        }

        const item: any = this.statusList.find(x=>x.value === '01');
        this.modeloForm.controls['u_Status'].setValue({ label: item.label, value: item.value });
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListGrupoArticulo() {
    this.isDisplay = true;
    this.grupoArticuloService.getList()
    .subscribe({next:(data: IGrupoArticulo[]) =>{
        this.grupoList = [];
        for (let item of data) {
          this.grupoList.push({ label: item.itmsGrpNam, value: item.itmsGrpCod });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListSubgrupoArticulo() {
    this.isDisplay = true;
    this.subGrupoArticuloService.getList()
    .subscribe({next:(data: ISubGrupoArticulo[]) =>{
        this.subGrupoList = [];
        for (let item of data) {
          this.subGrupoList.push({ label: item.name, value: item.code });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListUnidadMedida() {
    this.isDisplay = true;
    this.unidadMedidaService.getList()
    .subscribe({next:(data: IUnidadMedida[]) =>{
        this.unidadMedidaList = [];
        for (let item of data) {
          this.unidadMedidaList.push({ label: item.name, value: item.code });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListLongitudAncho() {
    this.isDisplay = true;
    this.longitudAnchoService.getList()
    .subscribe({next:(data: ILongitudAncho[]) =>{
        this.largoAnchoList = [];
        for (let item of data) {
          this.largoAnchoList.push({ label: item.unitName, value: item.unitCode });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  blurQuantity(){
    var val  =  Number(this.modeloForm.get('u_Quantity').value) || 0;
    var quantity = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_Quantity': quantity });
  }

  blurWide(){
    var val  =  Number(this.modeloForm.get('u_Wide').value) || 0;
    var wide = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_Wide': wide });
  }

  blurLong(){
    var val  =  Number(this.modeloForm.get('u_Long').value) || 0;
    var long = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_Long': long });
  }

  blurGrMtSq(){
    var val  =  Number(this.modeloForm.get('u_GrMtSq').value) || 0;
    var grMtSq = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_GrMtSq': grMtSq });
  }

  blurItemWeight(){
    var val  =  Number(this.modeloForm.get('u_ItemWeight').value) || 0;
    var itemWeight = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_ItemWeight': itemWeight });
  }

  getListColor() {
    this.isDisplay = true;
    var params = { tableID : 'OITM', aliasID: 'FIB_COLOR' };
    this.camposDefinidoUsuarioService.getListByFiltro(params)
    .subscribe({next:(data: ICampoDefnidoUsuario[]) =>{
        this.colorList = [];
        for (let item of data) {
          this.colorList.push({ label: item.descr, value: item.fldValue });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  onChangeLaminado(value) {
    if(value === 'N')
    {
      this.modeloForm.controls['u_LamTypCode'].disable();
      this.modeloForm.controls['u_LamTypCode'].setValue({ label: '', value: '' });
    }
    else
    {
      this.modeloForm.controls['u_LamTypCode'].enable();
    }
  }

  getListTipoLaminado() {
    this.isDisplay = true;
    this.tipoLaminadoService.getList()
    .subscribe({next:(data: ITipoLaminado[]) =>{
        this.tipoLaminadoList = [];
        for (let item of data) {
          this.tipoLaminadoList.push({ label: item.name, value: item.code });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  onChangeLinner(value) {
    if(value === 'N')
    {
      var linnWeight = this.utilService.onRedondearDecimalConCero(0,3);
      this.modeloForm.patchValue({ 'u_LinnWeight': linnWeight });
      this.modeloForm.controls['u_LinnWeight'].disable();
    }
    else
    {
      this.modeloForm.controls['u_LinnWeight'].enable();
    }
  }

  blurLinnWeight(){
    var val  =  Number(this.modeloForm.get('u_LinnWeight').value) || 0;
    var linnWeight = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_LinnWeight': linnWeight });
  }

  onChangeImpresion(value) {
    if(value === 'N')
    {
      this.modeloForm.controls['u_PrintColCode'].setValue({ label: '', value: '' });
      this.modeloForm.controls['u_PrintColCode'].disable();
    }
    else
    {
      this.modeloForm.controls['u_PrintColCode'].enable();
    }
  }

  getListColorImpresion() {
    this.isDisplay = true;
    this.colorImpresionService.getList()
    .subscribe({next:(data: IColorImpresion[]) =>{
        this.colorImpresionList = [];
        for (let item of data) {
          this.colorImpresionList.push({ label: item.name, value: item.code });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  getListTiempoVida() {
    this.isDisplay = true;
    this.tiempoVidaService.getList()
    .subscribe({next:(data: ITiempoVida[]) =>{
        this.tiempoVidaList = [];
        for (let item of data) {
          this.tiempoVidaList.push({ label: item.name, value: item.code });
        }
        this.isDisplay = false;
      },error:(e)=>{
        this.isDisplay = false;
        this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
      }
    });
  }

  blurPrjMonVol(){
    var val  =  Number(this.modeloForm.get('u_PrjMonVol').value) || 0;
    var prjMonVol = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_PrjMonVol': prjMonVol });
  }

  blurPrice(){
    var val  =  Number(this.modeloForm.get('u_Price').value) || 0;
    var price = this.utilService.onRedondearDecimalConCero(val,3);
    this.modeloForm.patchValue({ 'u_Price': price });
  }

  //#region <<< MODAL: Cliente >>>
  onSelectedSocioNegocio(value: any) {
    this.cardCode = value.cardCode;
    this.modeloForm.patchValue({ 'u_CardCode': value.cardCode, 'u_CardName': value.cardName });
  }
  //#endregion

  //#region <<< MODAL: Articulo >>>
  onSelectedArticulo(value: any) {
    this.itemCode = value.itemCode;
    this.modeloForm.patchValue({ 'u_ItemCodeBase': value.itemCode, 'u_ItemNameBase': value.itemName, 'u_ItemName': value.itemName });
  }
  //#endregion


  //#region <<< SAVE >>>
  onValidatedSave(){
    let laminate      = '';
    let lamTypCode    = '';
    let linner        = '';
    let linnWeight    = 0;
    let print         = '';
    let printColCode  = '';

    const laminateControl = this.modeloForm.get('u_Laminate');
    if (laminateControl?.value) {
      laminate = laminateControl.value.value;
    }
    const lamTypCodeControl = this.modeloForm.get('u_LamTypCode');
    if (lamTypCodeControl?.value) {
      lamTypCode = lamTypCodeControl.value.value;
    }

    if(laminate === 'Y' && lamTypCode == '')
    {
      this.isSaving = false;
      this.swaCustomService.swaMsgInfo('Seleccione el tipo laminado.');
      return false;
    }

    const linnerControl = this.modeloForm.get('u_Linner');
    if (linnerControl?.value) {
      laminate = linnerControl.value.value;
    }
    linnWeight  = Number(this.modeloForm.controls['u_LinnWeight'].value);

    if(linner === 'Y' && linnWeight == 0)
    {
      this.isSaving = false;
      this.swaCustomService.swaMsgInfo('Ingrese el peso linner.');
      return false;
    }

    const printControl = this.modeloForm.get('u_Print');
    if (printControl?.value) {
      print = printControl.value.value;
    }
    const printColCodeControl = this.modeloForm.get('u_PrintColCode');
    if (printColCodeControl?.value) {
      printColCode = printColCodeControl.value.value;
    }

    if(print === 'Y' && printColCode == '')
    {
      this.isSaving = false;
      this.swaCustomService.swaMsgInfo('Seleccione el color de impresión.');
      return false;
    }

    return true;
  }

  save() {
    this.isSaving = true;
    if(!this.onValidatedSave()) return;

    this.modeloSave = this.modeloForm.getRawValue();

    const slpCodeControl = this.modeloForm.get('u_SlpCode');
    if (slpCodeControl?.value) {
      this.modeloSave.u_SlpCode = slpCodeControl.value.value;
    }
    const statusControl = this.modeloForm.get('u_Status');
    if (statusControl?.value) {
      this.modeloSave.u_Status = statusControl.value.value;
    }
    const itmsGrpCodControl = this.modeloForm.get('u_ItmsGrpCod');
    if (itmsGrpCodControl?.value) {
      this.modeloSave.u_ItmsGrpCod = itmsGrpCodControl.value.value;
    }
    const itmsSGrpCodControl = this.modeloForm.get('u_ItmsSGrpCod');
    if (itmsSGrpCodControl?.value) {
      this.modeloSave.u_ItmsSGrpCod = itmsSGrpCodControl.value.value;
    }
    const unitMsrCodControl = this.modeloForm.get('u_UnitMsrCode');
    if (unitMsrCodControl?.value) {
      this.modeloSave.u_UnitMsrCode = unitMsrCodControl.value.value;
    }
    const unitCodeControl = this.modeloForm.get('u_UnitCode');
    if (unitCodeControl?.value) {
      this.modeloSave.u_UnitCode = unitCodeControl.value.value;
    }
    const colorCodeControl = this.modeloForm.get('u_ColorCode');
    if (colorCodeControl?.value) {
      this.modeloSave.u_ColorCode = colorCodeControl.value.value;
    }
    const laminateControl = this.modeloForm.get('u_Laminate');
    if (laminateControl?.value) {
      this.modeloSave.u_Laminate = laminateControl.value.value;
    }
    const lamTypCodeControl = this.modeloForm.get('u_LamTypCode');
    if (lamTypCodeControl?.value) {
      this.modeloSave.u_LamTypCode = lamTypCodeControl.value.value;
    }
    const linnerControl = this.modeloForm.get('u_Linner');
    if (linnerControl?.value) {
      this.modeloSave.u_Linner = linnerControl.value.value;
    }
    const printControl = this.modeloForm.get('u_Print');
    if (printControl?.value) {
      this.modeloSave.u_Print = printControl.value.value;
    }
    const printColCodeControl = this.modeloForm.get('u_PrintColCode');
    if (printColCodeControl?.value) {
      this.modeloSave.u_PrintColCode = printColCodeControl.value.value;
    }
    const fuelleControl = this.modeloForm.get('u_Fuelle');
    if (fuelleControl?.value) {
      this.modeloSave.u_Fuelle = fuelleControl.value.value;
    }
    const uvByMonCodeControl = this.modeloForm.get('u_UvByMonCode');
    if (uvByMonCodeControl?.value) {
      this.modeloSave.u_UvByMonCode = uvByMonCodeControl.value.value;
    }

    this.oSKCService.setCreate(this.modeloSave)
    .subscribe({ next: () => {
        this.isSaving = false;
        this.swaCustomService.swaMsgExito(null);
        this.onClickBack();
      },
      error:(e)=>{
        this.isSaving = false;
        if (e.error && e.error.errors) {
          let allErrors = [];
          Object.values(e.error.errors).forEach(errorArray => {
            if (Array.isArray(errorArray)) {
              allErrors = allErrors.concat(errorArray);
            }
          });

          if (allErrors.length > 0) {
            this.swaCustomService.swaMsgError(allErrors.join('<br>'));
          } else if (e.error.title) {
            this.swaCustomService.swaMsgError(e.error.title);
          } else {
            this.swaCustomService.swaMsgError('Ocurrió un error de validación.');
          }
        } else if (e.error && e.error.resultadoDescripcion) {
          this.swaCustomService.swaMsgError(e.error.resultadoDescripcion);
        } else {
          this.swaCustomService.swaMsgError('Ocurrió un error inesperado.');
        }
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
    this.router.navigate(['/main/modulo-inv/panel-sku-comercial-list']);
  }
}
