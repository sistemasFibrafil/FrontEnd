import { DatePipe } from '@angular/common';
import { Injectable } from '@angular/core';
import { environment } from 'src/environments/environment.prod';
import { HttpClient, HttpParams } from '@angular/common/http';

import { ICobranzaCarteraVencidaSapByFilter } from '../interfaces/pago-recibido.interface';
import { FilterRequestModel } from 'src/app/models/filter-request.model';
import { PagoRecibidoByFilterFindModel } from '../models/pago-recibido.model';



@Injectable({providedIn: 'root'})
export class PagoRecibidoSapService {
  constructor(
    private http: HttpClient,
    private datePipe: DatePipe) { }

  getListCobranzaCarteraVencidaByFilter(value: PagoRecibidoByFilterFindModel) {
    let params = new HttpParams();
    params = params.append('courtDate', this.datePipe.transform(value.courtDate, 'yyyy-MM-dd'));
    params = params.append('businessPartnerGroup', value.businessPartnerGroup);
    params = params.append('customer', value.customer || '');

    return this.http.get<ICobranzaCarteraVencidaSapByFilter[]>(`${environment.url_api_fib}PagoRecibidoSap/GetListCobranzaCarteraVencidaByFilter/`,{params: params});
  }

  getCobranzaCarteraVencidaByFilterExcel(value: PagoRecibidoByFilterFindModel){
    let params = new HttpParams();
    params = params.append('courtDate', this.datePipe.transform(value.courtDate, 'yyyy-MM-dd'));
    params = params.append('businessPartnerGroup', value.businessPartnerGroup);
    params = params.append('customer', value.customer || '');

    return this.http.get(`${environment.url_api_fib}PagoRecibidoSap/GetCobranzaCarteraVencidaByFilterExcel/`,{params: params, responseType: 'arraybuffer'});
  }
}
