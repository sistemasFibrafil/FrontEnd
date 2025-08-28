import { Injectable } from '@angular/core';
import { DatePipe } from '@angular/common';
import { HttpClient, HttpParams } from '@angular/common/http';
import { environment } from 'src/environments/environment.prod';

import { ITipoCambioSap } from '../../interfaces/sap/tipo-cambio-sap.interface';
import { TipoCambioFindModel } from '../../models/sap/tipo-cambio-sap.model';


@Injectable({providedIn: 'root'})
export class TipoCambioSapService {
  constructor
  (
    private http: HttpClient,
    private datePipe: DatePipe
  ) { }

  getByFechaCode(value: TipoCambioFindModel) {
    debugger
    let params = new HttpParams();
    params = params.append('rateDate', this.datePipe.transform(value.rateDate, 'yyyy-MM-dd'));
    params = params.append('currency', value.currency);
    return this.http.get<ITipoCambioSap>(`${environment.url_api_fib}TipoCambioSap/GetByFechaCode/`, { params: params });
  }
}
