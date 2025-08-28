export class OrdenVentaSeguimientoFindModel {
  startDate             : Date;
  endDate               : Date;
  businessPartnerGroup  : string;
  salesEmployee         : string;
  documentType          : string;
  status                : string;
  customer              : string;

  constructor(){
      this.startDate                =  null;
      this.endDate                  = null;
      this.businessPartnerGroup     = '';
      this.salesEmployee            = '';
      this.documentType             = '';
      this.status                   = '';
      this.customer                 = '';
  }
}
