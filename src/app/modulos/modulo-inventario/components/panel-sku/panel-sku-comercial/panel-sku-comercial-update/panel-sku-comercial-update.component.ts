import { SelectItem } from 'primeng/api';
import { ActivatedRoute, Params, Router } from '@angular/router';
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
import { UnidadMedidaService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/unidad-medida.service';
import { ColorImpresionService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/color-impresion.service';
import { SalesEmployeeSapService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/general/empleado-venta-sap.service';
import { SubGrupoArticuloService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/sub-grupo-articulo-sap.service';
import { CamposDefinidoUsuarioService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/general/campo-defnido-usuario.service';
import { OSKCUpdateModel } from 'src/app/modulos/modulo-inventario/models/sap/oskc.model';
import { IOSKC } from 'src/app/modulos/modulo-inventario/interfaces/sap/oskc.interface';
import { ITiempoVida } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/tiempo-vida.interface';
import { ITipoLaminado } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/tipo-laminado.interface';
import { IColorImpresion } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/color-impresion.interface';
import { IGrupoArticulo, ISubGrupoArticulo } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/grupo-articulo-sap.interface';
import { IEmpleadoVentaSap } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/general/empleado-venta.interface';
import { ICampoDefnidoUsuario } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/general/campo-definido-usuario.interface';
import { IUnidadMedida } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/unidad-medidad.interface';
import { GrupoArticuloService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/grupo-articulo-sap.service';
import { FileUploadService } from 'src/app/services/file-upload.service';
import { ILongitudAncho } from 'src/app/modulos/modulo-gestion/interfaces/sap/definiciones/inventario/longitud-ancho.interface';
import { LongitudAnchoService } from 'src/app/modulos/modulo-gestion/services/sap/definiciones/inventario/longitud-ancho.service';

interface Valor {
  code  : string,
  name  : string
}

@Component({
  selector: 'app-inv-panel-sku-comercial-update',
  templateUrl: './panel-sku-comercial-update.component.html',
  styleUrls: ['./panel-sku-comercial-update.component.css']
})
export class PanelSkuComercialUpdateComponent implements OnInit {
  // Titulo del componente
  titulo                        = 'SKU comercial';

  modeloForm                    : FormGroup;
  globalConstants               : GlobalsConstantsForm = new GlobalsConstantsForm();

  // MODAL: Progreso
  isSaving                      : boolean = false;
  isDisplay                     : boolean = false;

  number                        : string = '';
  // MODAL: Articulo
  itemCodeBase                  : string = '';
  // MODAL: CLiente
  cardCode                      : string = '';
  quantity                      : number = 0;
  wide                          : number = 0;
  long                          : number = 0;
  grMtSq                        : number = 0;
  itemWeight                    : number = 0;
  linnWeight                    : number = 0;
  prjMonVol                     : number = 0;
  price                         : number = 0;

  // Control de archivos
  uploadedFiles                 : any[] = [];
  maxFileSize                   : number = 10000000; // 10MB
  acceptedFileTypes             : string = '.pdf,.doc,.docx,.xls,.xlsx,.jpg,.jpeg,.png';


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
  modelo                        : IOSKC;
  modeloSave                    : OSKCUpdateModel = new OSKCUpdateModel();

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
    private oSKCService: OSKCService,
    private tiempoVidaService: TiempoVidaService,
    private unidadMedidaService: UnidadMedidaService,
    private tipoLaminadoService: TipoLaminadoService,
    private grupoArticuloService: GrupoArticuloService,
    private longitudAnchoService: LongitudAnchoService,
    private colorImpresionService: ColorImpresionService,
    private SalesEmployeeSapService: SalesEmployeeSapService,
    private subGrupoArticuloService: SubGrupoArticuloService,
    private camposDefinidoUsuarioService: CamposDefinidoUsuarioService,
    private fileUploadService: FileUploadService,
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
    this.route.params.subscribe((params: Params) => {
      this.number = params["id"];
      setTimeout(() => {
        this.getByNumber(this.number);
      }, 10);
    });
  }

  onBuildForm() {
    this.modeloForm = this.fb.group(
    {
      'u_Number'        : new FormControl({ value: '',  disabled: true  }, Validators.compose([Validators.required, Validators.maxLength(15), Validators.minLength(15)])),
      'u_SlpCode'       : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_Status'        : new FormControl({ value: '',  disabled: false }, Validators.compose([Validators.required])),
      'u_DocDate'       : new FormControl<Date | null>({ value: null,  disabled: true }, { validators: [Validators.required], nonNullable: false }),
      'u_CardCode'      : new FormControl({ value: '',  disabled: true  }, Validators.compose([Validators.required])),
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
      'u_Observations'  : new FormControl({ value: '',  disabled: false })
    });
  }

  inicializar() {
    this.blurQuantity();
    this.blurWide();
    this.blurLong();
    this.blurGrMtSq();
    this.blurItemWeight();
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
    var quantity = this.utilService.onRedondearDecimalConCero(this.quantity,3);
    this.modeloForm.patchValue({ 'u_Quantity': quantity });
  }

  blurWide(){
    var wide = this.utilService.onRedondearDecimalConCero(this.wide,3);
    this.modeloForm.patchValue({ 'u_Wide': wide });
  }

  blurLong(){
    var long = this.utilService.onRedondearDecimalConCero(this.long,3);
    this.modeloForm.patchValue({ 'u_Long': long });
  }

  blurGrMtSq(){
    var grMtSq = this.utilService.onRedondearDecimalConCero(this.grMtSq,3);
    this.modeloForm.patchValue({ 'u_GrMtSq': grMtSq });
  }

  blurItemWeight(){
    var itemWeight = this.utilService.onRedondearDecimalConCero(this.itemWeight,3);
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
      this.modeloForm.controls['u_LinnWeight'].disable();
      var linnWeight = this.utilService.onRedondearDecimalConCero(0,3);
      this.modeloForm.patchValue({ 'u_LinnWeight': linnWeight });
    }
    else
    {
      this.modeloForm.controls['u_LinnWeight'].enable();
    }
  }

  blurLinnWeight(){
    var linnWeight = this.utilService.onRedondearDecimalConCero(this.linnWeight,3);
    this.modeloForm.patchValue({ 'u_LinnWeight': linnWeight });
  }

  onChangeImpresion(value) {
    if(value === 'N')
    {
      this.modeloForm.controls['u_PrintColCode'].disable();
      this.modeloForm.controls['u_PrintColCode'].setValue({ label: '', value: '' });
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
    var prjMonVol = this.utilService.onRedondearDecimalConCero(this.prjMonVol,3);
    this.modeloForm.patchValue({ 'u_PrjMonVol': prjMonVol });
  }

  blurPrice(){
    var price = this.utilService.onRedondearDecimalConCero(this.price,3);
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
    this.itemCodeBase = value.itemCode;
    this.modeloForm.patchValue({ 'u_ItemCodeBase': value.itemCode, 'u_ItemNameBase': value.itemName });
  }
  //#endregion

  set(value: IOSKC)
  {
    this.cardCode       = value.u_CardCode;
    this.itemCodeBase   = value.u_ItemCodeBase;

    this.modeloForm.controls['u_Number'].setValue( value.u_Number );
    if(value.u_SlpCode !== undefined && value.u_SlpCode !== null && value.u_SlpCode !== 0)
    {
      this.modeloForm.controls['u_SlpCode'].setValue({ label: value.u_SlpName, value: value.u_SlpCode });
    }
    if (value.u_Status !== undefined && value.u_Status !== null && value.u_Status !== '')
    {
      this.modeloForm.controls['u_Status'].setValue( { label: value.u_StatusName, value: value.u_Status } );
    }
    this.modeloForm.controls['u_DocDate'].setValue( value.u_DocDate == null ?  null : new Date(value.u_DocDate) );
    this.modeloForm.controls['u_CardCode'].setValue( value.u_CardCode );
    this.modeloForm.controls['u_CardName'].setValue( value.u_CardName );
    this.modeloForm.controls['u_ItemCodeBase'].setValue( value.u_ItemCodeBase );
    this.modeloForm.controls['u_ItemNameBase'].setValue( value.u_ItemNameBase );

    if (value.u_ItmsGrpCod !== undefined && value.u_ItmsGrpCod !== null && value.u_ItmsGrpCod !== 0)
    {
      this.modeloForm.controls['u_ItmsGrpCod'].setValue({ label: value.u_ItmsGrpNam, value: value.u_ItmsGrpCod });
    }
    if (value.u_ItmsSGrpCod !== undefined && value.u_ItmsSGrpCod !== null && value.u_ItmsSGrpCod !== '')
    {
      this.modeloForm.controls['u_ItmsSGrpCod'].setValue({ label: value.u_ItmsSGrpNam, value: value.u_ItmsSGrpCod });
    }
    this.modeloForm.controls['u_ItemName'].setValue( value.u_ItemName );
    if(value.u_UnitMsrCode !== undefined && value.u_UnitMsrCode !== null && value.u_UnitMsrCode !== '')
    {
      this.modeloForm.controls['u_UnitMsrCode'].setValue({ label: value.u_UnitMsrName, value: value.u_UnitMsrCode });
    }

    this.modeloForm.controls['u_Quantity'].setValue( this.utilService.onRedondearDecimalConCero(value.u_Quantity,3) );
    this.modeloForm.controls['u_Wide'].setValue( this.utilService.onRedondearDecimalConCero(value.u_Wide,3) );
    if(value.u_UnitCode !== undefined && value.u_UnitCode !== null && value.u_UnitCode !== 0)
    {
      this.modeloForm.controls['u_UnitCode'].setValue({ label: value.u_UnitName, value: value.u_UnitCode });
    }
    this.modeloForm.controls['u_Long'].setValue( this.utilService.onRedondearDecimalConCero(value.u_Long,3) );
    this.modeloForm.controls['u_GrMtSq'].setValue( this.utilService.onRedondearDecimalConCero(value.u_GrMtSq,3) );
    this.modeloForm.controls['u_ItemWeight'].setValue( this.utilService.onRedondearDecimalConCero(value.u_ItemWeight,3) );

    if(value.u_ColorCode !== undefined && value.u_ColorCode !== null && value.u_ColorCode !== '')
    {
      this.modeloForm.controls['u_ColorCode'].setValue({ label: value.u_ColorName, value: value.u_ColorCode });
    }
    if(value.u_Laminate !== undefined && value.u_Laminate !== null && value.u_Laminate !== '')
    {
      this.modeloForm.controls['u_Laminate'].setValue({ label: value.u_LaminateName, value: value.u_Laminate });
      this.onChangeLaminado(value.u_Laminate);
    }
    if(value.u_LamTypCode !== undefined && value.u_LamTypCode !== null && value.u_LamTypCode !== '')
    {
      this.modeloForm.controls['u_LamTypCode'].setValue({ label: value.u_LamTypName, value: value.u_LamTypCode });
    }
    if(value.u_Linner !== undefined && value.u_Linner !== null && value.u_Linner !== '')
    {
      this.modeloForm.controls['u_Linner'].setValue({ label: value.u_LinnerName, value: value.u_Linner });
      this.onChangeLinner(value.u_Linner);
    }
    this.modeloForm.controls['u_LinnWeight'].setValue( this.utilService.onRedondearDecimalConCero(value.u_LinnWeight,3) );
    if(value.u_Print !== undefined && value.u_Print !== null && value.u_Print !== '')
    {
      this.modeloForm.controls['u_Print'].setValue({ label: value.u_PrintName, value: value.u_Print });
      this.onChangeImpresion(value.u_Print);
    }

    if(value.u_PrintColCode !== undefined && value.u_PrintColCode !== null && value.u_PrintColCode !== '')
    {
      this.modeloForm.controls['u_PrintColCode'].setValue({ label: value.u_PrintColName, value: value.u_PrintColCode });
    }
    if(value.u_UvByMonCode !== undefined && value.u_UvByMonCode !== null && value.u_UvByMonCode !== '')
    {
      this.modeloForm.controls['u_UvByMonCode'].setValue({ label: value.u_UvByMonName, value: value.u_UvByMonCode });
    }
    this.modeloForm.controls['u_PrjMonVol'].setValue( this.utilService.onRedondearDecimalConCero(value.u_PrjMonVol,3) );
    this.modeloForm.controls['u_Price'].setValue( this.utilService.onRedondearDecimalConCero(value.u_Price,3) );
    this.modeloForm.controls['u_Observations'].setValue( value.u_Observations );
  }

  getByNumber(code: string) {
    this.isDisplay = true;
    this.oSKCService.getByCode(code)
    .subscribe({next:(data: IOSKC) => {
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

    debugger

    this.modeloSave = this.modeloForm.getRawValue();
    this.modeloSave.code = this.modeloForm.controls['u_Number'].value;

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


    this.oSKCService.setUpdate(this.modeloSave)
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
