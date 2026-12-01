import { Injectable, inject } from '@angular/core';
import { HttpClient, HttpRequest, HttpEvent, HttpEventType } from '@angular/common/http';
import { Observable, map } from 'rxjs';
import { environment } from '../../../environments/environment';

@Injectable({
  providedIn: 'root'
})
export class AtencionService {
  private http = inject(HttpClient);
  private apiUrl = environment.apiUrl;

  // --- AREAS ---
  obtenerAreas(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/areas?size=100`).pipe(
      map(res => res.data.content)
    );
  }

  obtenerArbolAreas(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/areas/arbol`).pipe(
      map(res => res.data)
    );
  }

  obtenerArbolAreasAdmin(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/areas/arbol/admin`).pipe(
      map(res => res.data)
    );
  }

  crearArea(area: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/areas`, area);
  }

  obtenerArea(id: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/areas/${id}`);
  }

  actualizarArea(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/areas/${id}`, data);
  }

  cambiarEstadoArea(id: number, estado: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/areas/${id}/estado?estado=${estado}`, {});
  }

  // --- USUARIOS / PERSONAL ---
  obtenerUsuarios(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/usuarios?size=100`).pipe(
      map(res => res.data.content)
    );
  }

  buscarUsuarios(params: { nombre?: string, activo?: boolean, areaId?: number }): Observable<any[]> {
    let query = `${this.apiUrl}/usuarios/buscar?size=100`;
    if (params.nombre) query += `&nombre=${encodeURIComponent(params.nombre)}`;
    if (params.activo !== undefined && params.activo !== null) query += `&activo=${params.activo}`;
    if (params.areaId) query += `&areaId=${params.areaId}`;
    return this.http.get<any>(query).pipe(
      map(res => res.data.content)
    );
  }


  actualizarUsuario(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/usuarios/${id}`, data);
  }

  crearUsuario(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/usuarios`, data);
  }

  activarUsuario(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/usuarios/${id}/activar`, {});
  }

  desactivarUsuario(id: number): Observable<any> {
    return this.http.patch(`${this.apiUrl}/usuarios/${id}/desactivar`, {});
  }

  cambiarPasswordUsuario(id: number, passwordActual: string, passwordNueva: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/usuarios/${id}/password`, { passwordActual, passwordNueva });
  }

  resetPasswordUsuario(id: number, passwordNueva: string): Observable<any> {
    return this.http.patch(`${this.apiUrl}/usuarios/${id}/reset-password`, { passwordNueva });
  }

  // --- CIUDADANOS ---
  buscarCiudadanoDni(dni: string): Observable<any> {
    return this.http.get(`${this.apiUrl}/ciudadanos/dni/${dni}`);
  }

  registrarExtranjero(data: {
    nroCarnet: string;
    nombres: string;
    apellidos: string;
    pais?: string;
    telefono?: string;
  }): Observable<any> {
    return this.http.post(`${this.apiUrl}/ciudadanos/extranjero`, data);
  }

  // --- TURNOS ---
  generarTurno(dni: string, areaId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos`, { dniCiudadano: dni, areaId });
  }

  llamarSiguiente(areaId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos/llamar?areaId=${areaId}`, {});
  }

  llamarSiguienteFuncionario(): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos/funcionario/llamar`, {});
  }

  llamarTicketEspecifico(turnoId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos/${turnoId}/llamar`, {});
  }

  finalizarAtencion(id: number, observaciones?: string): Observable<any> {
    const params = observaciones ? `?observaciones=${observaciones}` : '';
    return this.http.post(`${this.apiUrl}/turnos/${id}/finalizar${params}`, {});
  }

  obtenerCola(areaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/turnos/cola/${areaId}`);
  }

  obtenerColaFuncionario(): Observable<any> {
    return this.http.get(`${this.apiUrl}/turnos/funcionario/cola`);
  }

  obtenerStats(areaId: number): Observable<any> {
    return this.http.get(`${this.apiUrl}/turnos/stats?areaId=${areaId}`);
  }

  obtenerStatsFuncionario(): Observable<any> {
    return this.http.get(`${this.apiUrl}/turnos/funcionario/stats`);
  }

  obtenerTurnoActual(): Observable<any> {
    return this.http.get(`${this.apiUrl}/turnos/actual`);
  }

  rellamarTurno(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos/${id}/rellamar`, {});
  }

  cancelarTurno(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos/${id}/cancelar`, {});
  }

  regresarACola(id: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/turnos/${id}/regresar-a-cola`, {});
  }

  actualizarTurno(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/turnos/${id}`, data);
  }

  obtenerTurnosAdmin(page: number = 0, size: number = 150, buscar?: string, estado?: string, fechaInicio?: string, fechaFin?: string): Observable<any> {
    let params = new URLSearchParams();
    params.set('page', page.toString());
    params.set('size', size.toString());
    if (buscar) params.set('buscar', buscar);
    if (estado) params.set('estado', estado);
    if (fechaInicio) params.set('fechaInicio', fechaInicio);
    if (fechaFin) params.set('fechaFin', fechaFin);
    return this.http.get(`${this.apiUrl}/turnos/admin?${params.toString()}`);
  }

  // --- PANTALLAS ---
  obtenerPantallas(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/pantallas/publico`).pipe(
      map(res => res.data)
    );
  }

  obtenerPantallasAdmin(): Observable<any[]> {
    return this.http.get<any>(`${this.apiUrl}/pantallas`).pipe(
      map(res => res.data)
    );
  }

  crearPantalla(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/pantallas`, data);
  }

  actualizarPantalla(id: number, data: any): Observable<any> {
    return this.http.put(`${this.apiUrl}/pantallas/${id}`, data);
  }

  vincularAreasPantalla(pantallaId: number, areaIds: number[]): Observable<any> {
    return this.http.post(`${this.apiUrl}/pantallas/${pantallaId}/vincular-areas`, areaIds);
  }

  cambiarEstadoPantalla(id: number, activo: boolean): Observable<any> {
    return this.http.patch(`${this.apiUrl}/pantallas/${id}/estado?activo=${activo}`, {});
  }

  pausarCampanasPantalla(id: number, pausar: boolean): Observable<any> {
    return this.http.post(`${this.apiUrl}/pantallas/${id}/${pausar ? 'pausar-campanas' : 'reanudar-campanas'}`, {});
  }

  obtenerTurnosPantalla(id: number): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/pantallas/publico/${id}/turnos`).pipe(
      map(res => res.data)
    );
  }

  // --- REPORTES ---
  obtenerEstadisticasGlobales(): Observable<any> {
    return this.http.get<any>(`${this.apiUrl}/reportes/global`).pipe(
      map(res => res.data)
    );
  }

  // --- CAMPA\u00d1AS MULTIMEDIA ---
  obtenerCampanas(): Observable<any[]> {
    return this.http.get<any[]>(`${this.apiUrl}/campanas`);
  }

  reordenarCampanas(ordenMap: { [key: number]: number }): Observable<any> {
    return this.http.put(`${this.apiUrl}/campanas/reordenar`, ordenMap);
  }

  obtenerCampanasActivas(pantallaId?: number): Observable<any[]> {
    const params = pantallaId ? `?pantallaId=${pantallaId}` : '';
    return this.http.get<any[]>(`${this.apiUrl}/campanas/activas${params}`);
  }

  guardarCampana(data: any, pantallaIds?: number[]): Observable<any> {
    let url = `${this.apiUrl}/campanas`;
    if (pantallaIds && pantallaIds.length > 0) {
        url += `?pantallaIds=${pantallaIds.join(',')}`;
    }
    return this.http.post(url, data);
  }

  subirArchivoCampana(formData: FormData): Observable<HttpEvent<any>> {
    const req = new HttpRequest('POST', `${this.apiUrl}/campanas/upload`, formData, {
      reportProgress: true,
      responseType: 'json'
    });
    return this.http.request(req);
  }

  eliminarCampana(id: number): Observable<any> {
    return this.http.delete(`${this.apiUrl}/campanas/${id}`);
  }

  cambiarEstadoCampana(id: number, activo: boolean): Observable<any> {
    return this.http.patch(`${this.apiUrl}/campanas/${id}/estado?activo=${activo}`, {});
  }

  proyectarCampana(pantallaId: number, campanaId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pantallas/${pantallaId}/proyectar/${campanaId}`, {});
  }

  liberarPantalla(pantallaId: number): Observable<any> {
    return this.http.post(`${this.apiUrl}/pantallas/${pantallaId}/liberar`, {});
  }

  obtenerReporteAtenciones(usuarioId: number, fechaInicio?: string, fechaFin?: string): Observable<any> {
    let url = `${this.apiUrl}/reportes/mis-atenciones?usuarioId=${usuarioId}`;
    if (fechaInicio) url += `&fechaInicio=${fechaInicio}`;
    if (fechaFin) url += `&fechaFin=${fechaFin}`;
    return this.http.get(url);
  }

  // --- EMPRESA ---
  obtenerEmpresa(): Observable<any> {
    return this.http.get(`${this.apiUrl}/empresa`);
  }

  obtenerEmpresaPublico(): Observable<any> {
    return this.http.get(`${this.apiUrl}/empresa/publico`);
  }

  guardarEmpresa(data: any): Observable<any> {
    return this.http.post(`${this.apiUrl}/empresa`, data);
  }

  actualizarLogosEmpresa(formData: FormData): Observable<any> {
    return this.http.post(`${this.apiUrl}/empresa/logos`, formData);
  }
}

