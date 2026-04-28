// ==========================================================
// 1. INTERFACES GLOBALES Y DE PAGINACIÓN
// ==========================================================
export interface MetaPaginacion {
  totalItems: number;
  itemCount: number;
  itemsPerPage: number;
  totalPages: number;
  currentPage: number;
}

export interface ApiResponsePaginada<T> {
  data: T[];
  facets: Record<string, number>;
  meta: MetaPaginacion;
}

// ==========================================================
// 2. INTERFACES PARA LISTADO (TABLA PRINCIPAL)
// ==========================================================
export interface PedidoResumen {
  pedido: number;
  fecha: string;
  estado: string;
  nombreCliente: string;
  pesoTotal: string;
  bodegas: string[];
  cpqs: string[];
}

// ==========================================================
// 3. INTERFACES PARA CREACIÓN Y ERP (CARRITO)
// ==========================================================
export interface ClienteErpInfo {
  idClienteLocal: number;
  cedula: string;
  nombre: string;
  correo?: string;
  categoriaCliente?: string;
}

export interface UbicacionCat {
  idUbicacion: number | null; // Null indica que es una dirección nueva
  provincia: string;
  canton: string;
  direccion: string;
  referencia?: string;
  latitud?: number;
  longitud?: number;
}

export interface OrdenPayload {
  numeroOrden: string;
  pesoTotal: number;
  bodegaOrigen: string;
  codigoBodega: string;
  estado: string;
  solicitante?: string;
  valorOrden?: number;
  valorTransporteCliente?: number;
  // ... (Añade aquí los demás campos que extraes del ERP)
}

// Agrega esta nueva interfaz
export interface ResumenBodega {
  codigoBodega: string;
  nombreBodega: string;
  pesoTotalBodega: number;
  valorTotalBodega: number;
  tipoOperacion: string;
  articulos: any[]; // Puedes crear otra interfaz para artículos luego
}

export interface ErpSearchResponse {
  comercial: Partial<OrdenPayload>;
  cliente: ClienteErpInfo;
  ubicaciones: UbicacionCat[];
  resumenEnviosPorBodega: ResumenBodega[]; // Ajusta según tu necesidad de vista
}

// ==========================================================
// 4. INTERFACES PARA EDICIÓN Y GUARDADO
// ==========================================================
export interface SnapshotEdicionResponse {
  idPedidoLogistico: number;
  cliente: ClienteErpInfo;
  ubicacionSeleccionada: UbicacionCat;
  ubicacionesDisponibles: UbicacionCat[];
  ordenes: OrdenPayload[];
}

export interface CreatePedidoDto {
  cliente: ClienteErpInfo;
  ubicacion: UbicacionCat;
  ordenes: OrdenPayload[];
}
