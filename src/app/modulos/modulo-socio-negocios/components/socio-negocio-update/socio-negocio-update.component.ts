import { Component, OnInit, OnDestroy } from '@angular/core';
import { FormGroup, FormBuilder, FormControl, Validators } from '@angular/forms';
import { SocioNegocioModel } from '../../models/socio-negocio.model';
import { SocioNegocioSapService } from '../../services/socio-negocios.service';
import { Router, ActivatedRoute } from '@angular/router';
import { Subscription } from 'rxjs';
import { GlobalsConstantsForm } from '../../../../constants/globals-constants-form';
import { UtilService } from '../../../../services/util.service';
import { SwaCustomService } from '../../../../services/swa-custom.service';
import { SelectItem, MenuItem } from 'primeng/api';

@Component({
  selector: 'app-socio-negocio-update',
  templateUrl: './socio-negocio-update.component.html',
  styleUrls: ['./socio-negocio-update.component.css']
})
export class SocioNegocioUpdateComponent implements OnInit, OnDestroy {

  titulo = 'Socio de Negocio';
  globalConstants: GlobalsConstantsForm = new GlobalsConstantsForm();
  modeloForm: FormGroup;
  modelo: SocioNegocioModel = new SocioNegocioModel();
  subscription: Subscription;
  idCardCode: string;
  isloading: boolean = false;

  listTiposSocio: SelectItem[] = [
    { label: 'Cliente', value: 'C' },
    { label: 'Proveedor', value: 'S' },
    { label: 'Lead', value: 'L' }
  ];

  listMonedas: SelectItem[] = [
    { label: 'Todas', value: '##' },
    { label: 'Soles', value: 'SOL' },
    { label: 'Dolares americanos', value: 'USD' },
    { label: 'Euro', value: 'EUR' }
  ];

  listTiposDireccion: SelectItem[] = [
    { label: 'Factura (B)', value: 'B' },
    { label: 'Guía (S)', value: 'S' }
  ];

  listTiposPersona: SelectItem[] = [
    { label: 'Jurídica', value: 'TPJ' },
    { label: 'Natural', value: 'TPN' },
    { label: 'Sujeto no domiciliado', value: 'SND' },
    { label: 'Adquirente - ticket', value: 'AC' },
    { label: 'Jurídica Extranjera', value: 'TPJE' },
    { label: 'Natural Extranjera', value: 'TPNE' }
  ];

  listTiposDocumento: SelectItem[] = [
    { label: '0 - DOC.TRIB.NO.DOM.SIN.RUC', value: '0' },
    { label: '1 - Documento Nacional de Identidad', value: '1' },
    { label: '4 - Carnet de extranjería', value: '4' },
    { label: '6 - Registro Unico de Contribuyentes', value: '6' },
    { label: '7 - Pasaporte', value: '7' },
    { label: 'A - Cédula Diplomática de identidad', value: 'A' },
    { label: 'B - DOC.IDENT.PAIS.RESIDENCIA-NO.D', value: 'B' },
    { label: 'C - Tax Identification Number (TIN)', value: 'C' },
    { label: 'D - Identification Number (IN)', value: 'D' },
    { label: 'E - TAM- Tarjeta Andina de Migración', value: 'E' }
  ];

  listGruposSocio: SelectItem[] = [];
  listCondicionesPago: SelectItem[] = [];
  listVendedores: SelectItem[] = [];

  opcionesDirecciones: MenuItem[];
  opcionesContactos: MenuItem[];
  direccionSelected: any;
  contactoSelected: any;
  listPaises: SelectItem[] = [];
  mapEstados: { [key: string]: SelectItem[] } = {};
  mapProvincias: { [key: string]: SelectItem[] } = {};
  mapDistritos: { [key: string]: SelectItem[] } = {};

  constructor(
    private fb: FormBuilder,
    private router: Router,
    private route: ActivatedRoute,
    private utilService: UtilService,
    private socioNegocioService: SocioNegocioSapService,
    private readonly swaCustomService: SwaCustomService
  ) {}

  ngOnInit() {
    this.onBuildForm();
    this.opcionesTabla();
    this.route.params.subscribe(params => {
      this.idCardCode = params['id'];
      this.getSocioNegocio();
      this.cargarCondicionesPago();
      this.cargarVendedores();
      this.cargarPaises();
    });
  }

  opcionesTabla() {
    this.opcionesDirecciones = [
        { label: 'Añadir línea', icon: 'pi pi-plus', command: () => this.onAddDireccion() },
        { label: 'Borrar línea', icon: 'pi pi-trash', command: () => this.onDeleteDireccion(this.direccionSelected) }
    ];
    this.opcionesContactos = [
        { label: 'Añadir línea', icon: 'pi pi-plus', command: () => this.onAddContacto() },
        { label: 'Borrar línea', icon: 'pi pi-trash', command: () => this.onDeleteContacto(this.contactoSelected) }
    ];
  }

  onBuildForm() {
    this.modeloForm = this.fb.group({
      'cardCode': new FormControl({value: '', disabled: true}, Validators.compose([Validators.required])),
      'cardName': new FormControl('', Validators.compose([Validators.required, Validators.maxLength(100)])),
      'cardType': new FormControl('C', Validators.compose([Validators.required])),
      'groupCode': new FormControl('', Validators.compose([Validators.required])),
      'licTradNum': new FormControl('', Validators.compose([Validators.required, Validators.maxLength(20)])),
      'phone1': new FormControl(''),
      'emailAddress': new FormControl('', Validators.compose([Validators.email])),
      'currency': new FormControl('##', Validators.compose([Validators.required])),
      'u_BPP_BPAT': new FormControl('N', Validators.compose([Validators.required])),
      'u_BPP_BPTD': new FormControl('6', Validators.compose([Validators.required])),
      'u_BPP_BPTP': new FormControl('TPJ', Validators.compose([Validators.required])),
      'u_FIB_Divi': new FormControl('01', Validators.compose([Validators.required])),
      'u_FIB_Sector': new FormControl('01', Validators.compose([Validators.required])),
      'groupNum': new FormControl(null),
      'creditLine': new FormControl(0),
      'slpCode': new FormControl(null),
      'cellular': new FormControl(''),
      'notes': new FormControl('')
    });

    this.modeloForm.get('cardType').valueChanges.subscribe(value => {
      if(value) {
        this.cargarGruposSocio(value);
      }
    });
  }

  getSocioNegocio() {
    this.isloading = true;
    this.subscription = new Subscription();
    this.subscription = this.socioNegocioService.getBusinessPartnerByCode(this.idCardCode)
    .subscribe((data: SocioNegocioModel) => {
      this.isloading = false;
      if (data) {
        this.modelo = data;
        this.modeloForm.patchValue({
          cardCode: data.cardCode,
          cardName: data.cardName,
          cardType: data.cardType,
          groupCode: data.groupCode,
          licTradNum: data.licTradNum,
          phone1: data.phone1,
          emailAddress: data.emailAddress,
          currency: data.currency,
          u_BPP_BPAT: data.u_BPP_BPAT,
          u_BPP_BPTD: data.u_BPP_BPTD,
          u_BPP_BPTP: data.u_BPP_BPTP,
          u_FIB_Divi: data.u_FIB_Divi,
          u_FIB_Sector: data.u_FIB_Sector,
          groupNum: data.groupNum,
          creditLine: data.creditLine,
          slpCode: data.slpCode,
          cellular: data.cellular,
          notes: data.notes
        });

        // Mapeo manual si el API devuelve campos en minúscula o distintos para direcciones
        if (this.modelo.payAddressList || this.modelo.shipAddressList) {
          this.modelo.addresses = [];
          
          if (this.modelo.payAddressList) {
            this.modelo.payAddressList.forEach(addr => {
              addr.addressName = addr.address;
              addr.addressType = 'B';
              this.modelo.addresses.push(addr);
            });
          }

          if (this.modelo.shipAddressList) {
            this.modelo.shipAddressList.forEach(addr => {
              addr.addressName = addr.address;
              addr.addressType = 'S';
              this.modelo.addresses.push(addr);
            });
          }
        } else if (this.modelo.addresses) {
          this.modelo.addresses.forEach(addr => {
             if (addr.address && !addr.addressName) addr.addressName = addr.address;
             if (addr.adresType && !addr.addressType) addr.addressType = addr.adresType;
          });
        }

        // Cargar estados, provincias y distritos para las direcciones existentes
        if (this.modelo.addresses) {
          this.modelo.addresses.forEach(addr => {
            if (addr.country) this.cargarEstados(addr.country);
            if (addr.state && addr.country) {
                // Para carga inicial, necesitamos resolver el nombre basándonos en el código guardado
                this.socioNegocioService.getStates(addr.country).subscribe((res: any) => {
                    const data = Array.isArray(res) ? res : (res?.dataList || res?.data || res?.result || []);
                    const item = data.find(x => (x.code || x.Code) === addr.state);
                    if (item) {
                        const nombreDpto = this.utilService.eliminarTildes(item.name || item.Name);
                        this.cargarProvincias(nombreDpto, addr.state);
                        if (addr.county) {
                            this.cargarDistritos(nombreDpto, addr.county, addr.state);
                        }
                    }
                });
            }
          });
        }

        if (this.modelo.contactList) {
          this.modelo.contactEmployees = this.modelo.contactList.map(contact => {
            return {
              ...contact,
              e_Mail: contact.e_Mail || contact.e_MailL
            };
          });
        }

        this.cargarGruposSocio(data.cardType);
      }
    },
    (error) => {
      this.isloading = false;
      this.swaCustomService.swaMsgError(error?.error?.resultadoDescripcion || error?.message);
    });
  }

  cargarGruposSocio(groupType: string) {
    this.socioNegocioService.getBusinessPartnerGroups(groupType).subscribe(
      (res: any[]) => {
        this.listGruposSocio = (res || []).map(g => ({ label: g.groupName, value: g.groupCode }));
      },
      (error) => {
        console.error('Error al cargar grupos:', error);
      }
    );
  }

  cargarCondicionesPago() {
    this.socioNegocioService.getPaymentTermsTypes().subscribe(
      (res: any[]) => {
        this.listCondicionesPago = (res || []).map(cp => ({ label: cp.pymntGroup, value: cp.groupNum }));
      },
      (error) => {
        console.error('Error al cargar condiciones de pago:', error);
      }
    );
  }

  cargarVendedores() {
    this.socioNegocioService.getSalesPersonsList().subscribe(
      (res: any[]) => {
        this.listVendedores = (res || []).map(v => ({ label: v.slpName, value: v.slpCode }));
      },
      (error) => {
        console.error('Error al cargar vendedores:', error);
      }
    );
  }

  cargarPaises() {
    this.socioNegocioService.getCountries().subscribe(
      (res: any) => {
        const data = Array.isArray(res) ? res : (res?.dataList || res?.data || res?.result || []);
        this.listPaises = data.map(p => ({ label: p.name || p.Name, value: p.code || p.Code }));
      },
      (error) => {
        console.error('Error al cargar países:', error);
      }
    );
  }

  cargarEstados(countryCode: string) {
    if (!countryCode || this.mapEstados[countryCode]) return;
    this.socioNegocioService.getStates(countryCode).subscribe(
      (res: any) => {
        const data = Array.isArray(res) ? res : (res?.dataList || res?.data || res?.result || []);
        this.mapEstados[countryCode] = data.map(s => ({ 
          label: s.name || s.Name, 
          value: s.code || s.Code 
        }));
      },
      (error) => {
        console.error('Error al cargar estados:', error);
      }
    );
  }

  onCountryChange(addr: any) {
    addr.state = null;
    addr.county = null;
    addr.city = null;
    addr.glbLocNum = '';
    if (addr.country) {
      this.cargarEstados(addr.country);
    }
  }

  onStateChange(addr: any) {
    addr.county = null;
    addr.city = null;
    addr.glbLocNum = '';
    if (addr.state && addr.country) {
      const estados = this.mapEstados[addr.country];
      const item = estados.find(x => x.value === addr.state);
      if (item) {
        const nombreDpto = this.utilService.eliminarTildes(item.label);
        this.cargarProvincias(nombreDpto, addr.state);
      }
    }
  }

  cargarProvincias(dptoNombre: string, dptoCodigo: string) {
    if (!dptoNombre || this.mapProvincias[dptoCodigo]) return;
    this.socioNegocioService.getProvincias(dptoNombre).subscribe(
      (res: any) => {
        const data = Array.isArray(res) ? res : (res?.dataList || res?.data || res?.result || []);
        this.mapProvincias[dptoCodigo] = data.map(p => {
          const name = typeof p === 'string' ? p : (p.name || p.Name || p.provincia || '');
          return { label: name, value: name };
        });
      },
      (error) => {
        console.error('Error al cargar provincias:', error);
      }
    );
  }

  onProvinciaChange(addr: any) {
    addr.city = null;
    addr.glbLocNum = '';
    if (addr.state && addr.county && addr.country) {
      const estados = this.mapEstados[addr.country];
      const item = estados.find(x => x.value === addr.state);
      if (item) {
        const nombreDpto = this.utilService.eliminarTildes(item.label);
        this.cargarDistritos(nombreDpto, addr.county, addr.state);
      }
    }
  }

  cargarDistritos(dptoNombre: string, provNombre: string, dptoCodigo: string) {
    const key = `${dptoCodigo}_${provNombre}`;
    if (this.mapDistritos[key]) return;
    this.socioNegocioService.getDistritos(dptoNombre, provNombre).subscribe(
      (res: any) => {
        const data = Array.isArray(res) ? res : (res?.dataList || res?.data || res?.result || []);
        this.mapDistritos[key] = data.map(d => ({ 
          label: d.distrito || d.name || d.Name || '', 
          value: d.code || d.Code || '' 
        }));
      },
      (error) => {
        console.error('Error al cargar distritos:', error);
      }
    );
  }

  onDistritoChange(addr: any) {
    if (addr.state && addr.county && addr.city) {
      const key = `${addr.state}_${addr.county}`;
      const distritos = this.mapDistritos[key];
      if (distritos) {
        const item = distritos.find(x => x.value === addr.city || x.label === addr.city);
        if (item) {
          addr.glbLocNum = item.value;
          addr.city = item.label;
        }
      }
    }
  }

  onClickSave() {
    const rawForm = this.modeloForm.getRawValue();

    this.modelo.cardCode = this.utilService.convertirMayuscula(rawForm.cardCode);
    this.modelo.cardName = this.utilService.convertirMayuscula(rawForm.cardName);
    this.modelo.cardType = rawForm.cardType;
    this.modelo.groupCode = Number(rawForm.groupCode);
    this.modelo.licTradNum = rawForm.licTradNum;
    this.modelo.phone1 = rawForm.phone1;
    this.modelo.emailAddress = rawForm.emailAddress;
    this.modelo.currency = rawForm.currency;
    this.modelo.u_BPP_BPAT = rawForm.u_BPP_BPAT;
    this.modelo.u_BPP_BPTD = rawForm.u_BPP_BPTD;
    this.modelo.u_BPP_BPTP = rawForm.u_BPP_BPTP;
    this.modelo.u_FIB_Divi = rawForm.u_FIB_Divi;
    this.modelo.u_FIB_Sector = rawForm.u_FIB_Sector;

    // Corrección para valores numéricos - Evitar falsos negativos para el 0 o nulos
    this.modelo.groupNum = (rawForm.groupNum !== null && rawForm.groupNum !== undefined) ? Number(rawForm.groupNum) : null;
    this.modelo.creditLine = (rawForm.creditLine !== null && rawForm.creditLine !== undefined) ? Number(rawForm.creditLine) : 0;
    this.modelo.slpCode = (rawForm.slpCode !== null && rawForm.slpCode !== undefined) ? Number(rawForm.slpCode) : -1;

    this.modelo.cellular = rawForm.cellular;
    this.modelo.notes = rawForm.notes;

    // Persona de contacto automática (SAP requiere cntctPrsn si se envían contactos)
    if (this.modelo.contactEmployees && this.modelo.contactEmployees.length > 0) {
      const mainContact = this.modelo.contactEmployees[0];
      this.modelo.cntctPrsn = mainContact.name || mainContact.firstName;
    }

    // Limpieza de campos temporales o de solo lectura del API antes de enviar el PUT
    const payload = { ...this.modelo };
    delete payload.payAddressList;
    delete payload.shipAddressList;
    delete payload.contactList;
    delete payload.groupName;

    this.isloading = true;
    this.subscription = new Subscription();
    this.subscription = this.socioNegocioService.setUpdateBusinessPartner(payload)
    .subscribe(
      () =>  {
      this.isloading = false;
      this.swaCustomService.swaMsgExito(null);
      this.back(); },
      (error) => {
        this.isloading = false;
        this.swaCustomService.swaMsgError(error?.error?.resultadoDescripcion || error?.message);
    });
  }

  back() {
    this.router.navigate(['/main/modulo-socio-negocio/panel-socio-negocio']);
  }

  // --- MÉTODOS PARA DIRECCIONES ---
  onAddDireccion() {
    if(!this.modelo.addresses) this.modelo.addresses = [];
    this.modelo.addresses.push({
      addressName: '',
      addressType: 'B',
      street: '',
      city: '',
      country: 'PE'
    });
  }

  onDeleteDireccion(value: any) {
    if(!value) return;
    let index = this.modelo.addresses?.indexOf(value);
    if(index !== -1 && index !== undefined) {
      this.modelo.addresses?.splice(index, 1);
    }
  }

  onSelectDireccion(modelo: any) {
    this.direccionSelected = modelo;
  }

  // --- MÉTODOS PARA CONTACTOS ---
  onAddContacto() {
    if(!this.modelo.contactEmployees) this.modelo.contactEmployees = [];
    this.modelo.contactEmployees.push({
      name: '',
      firstName: '',
      lastName: '',
      e_Mail: ''
    });
  }

  onDeleteContacto(value: any) {
    if(!value) return;
    let index = this.modelo.contactEmployees?.indexOf(value);
    if(index !== -1 && index !== undefined) {
      this.modelo.contactEmployees?.splice(index, 1);
    }
  }

  onSelectContacto(modelo: any) {
    this.contactoSelected = modelo;
  }

  ngOnDestroy() {
    if (this.subscription) {
      this.subscription.unsubscribe();
    }
  }
}
