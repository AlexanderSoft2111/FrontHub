import { HttpClient, HttpParams } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { ApiResponsePaginada, CreatePedidoDto, ErpSearchResponse, PedidoResumen, SnapshotEdicionResponse } from '../models/retail.models';
import { environment } from '../../../../../environments/environment';

@Injectable({
  providedIn: 'root',
})
export class RetailService {
  private http = inject(HttpClient);

  // Asumiendo que tu backend responde en /api/v1/pedidos
  private baseUrl = `${environment.apiUrl}/pedidos`;

  // ==========================================
  // 1. LISTADO Y DETALLE (READ)
  // ==========================================

  obtenerPedidosPaginados(params: {
    page: number;
    limit: number;
    search?: string;
    estado?: string;
    fechaInicio?: string;
    fechaFin?: string;
  }): Observable<ApiResponsePaginada<PedidoResumen>> {

    // Construimos los HttpParams dinámicamente, ignorando nulos o vacíos
    let httpParams = new HttpParams()
      .set('page', params.page.toString())
      .set('limit', params.limit.toString());

    if (params.search) httpParams = httpParams.set('search', params.search);
    if (params.estado) httpParams = httpParams.set('estado', params.estado);
    if (params.fechaInicio) httpParams = httpParams.set('fechaInicio', params.fechaInicio);
    if (params.fechaFin) httpParams = httpParams.set('fechaFin', params.fechaFin);

    return this.http.get<ApiResponsePaginada<PedidoResumen>>(`${this.baseUrl}/comercial`, { params: httpParams });
  }

  obtenerDetallePedido(idPedido: number): Observable<any> {
    return this.http.get<any>(`${this.baseUrl}/comercial/${idPedido}`);
  }

  // ==========================================
  // 2. CREACIÓN (ERP Y POST)
  // ==========================================

  buscarOrdenErp(numeroOrden: string): Observable<ErpSearchResponse> {
    return this.http.get<ErpSearchResponse>(`${this.baseUrl}/erp/${numeroOrden}`);
  }

  crearPedido(payload: CreatePedidoDto): Observable<{ mensaje: string, pedidoReferencia: number }> {
    return this.http.post<{ mensaje: string, pedidoReferencia: number }>(`${this.baseUrl}/comercial`, payload);
  }

  // ==========================================
  // 3. EDICIÓN Y GESTIÓN DE UBICACIONES
  // ==========================================

  obtenerPedidoParaEdicion(idPedido: number): Observable<SnapshotEdicionResponse> {
    return this.http.get<SnapshotEdicionResponse>(`${this.baseUrl}/comercial/${idPedido}/edicion`);
  }

  actualizarPedido(idPedido: number, payload: CreatePedidoDto): Observable<{ mensaje: string, pedidoReferencia: number }> {
    return this.http.put<{ mensaje: string, pedidoReferencia: number }>(`${this.baseUrl}/comercial/${idPedido}`, payload);
  }

  desactivarUbicacion(idUbicacion: number): Observable<{ mensaje: string }> {
    // Nota: Deberás tener este endpoint en el baseUrl de ubicaciones si lo separaste en el backend
    return this.http.patch<{ mensaje: string }>(`${environment.apiUrl}/ubicaciones/${idUbicacion}/desactivar`, {});
  }
}
