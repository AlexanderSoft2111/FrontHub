import { Component, inject, OnInit, signal, computed, ViewChild, ElementRef } from '@angular/core';
import { CommonModule, DecimalPipe } from '@angular/common';
import { ReactiveFormsModule, FormBuilder, Validators, FormControl, FormGroup } from '@angular/forms';
import { ActivatedRoute, Router, RouterLink } from '@angular/router';

import { GoogleMap, MapAdvancedMarker } from '@angular/google-maps';


// PrimeNG
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';
import { InputGroupModule } from 'primeng/inputgroup';
import { InputGroupAddonModule } from 'primeng/inputgroupaddon';
import { TableModule } from 'primeng/table';
import { DialogModule } from 'primeng/dialog';
import { ToastModule } from 'primeng/toast';
import { MessageService } from 'primeng/api';
import { AvatarModule } from 'primeng/avatar';

// Servicios y Modelos (Ajusta las rutas a tu proyecto)
import { RetailService } from '../../services/retail-service';
import { ErpSearchResponse, UbicacionCat, CreatePedidoDto, ClienteErpInfo } from '../../models/retail.models';
import { MultiSelectModule } from 'primeng/multiselect';
import { ModalUbicacion } from "../../components/google-maps/modal-ubicacion";
import { CardModule } from 'primeng/card';
import { ProgressSpinnerModule } from 'primeng/progressspinner';
import { TooltipModule } from 'primeng/tooltip';

@Component({
  selector: 'app-retail-create',
  imports: [
    CommonModule, ReactiveFormsModule, RouterLink,
    ButtonModule, InputTextModule, InputGroupModule, InputGroupAddonModule,
    TableModule, MultiSelectModule, DialogModule, ToastModule, AvatarModule,
    DecimalPipe, GoogleMap, MapAdvancedMarker, CardModule,ProgressSpinnerModule,TooltipModule,
    ModalUbicacion
],
  templateUrl: './retail-create.html',
  styleUrl: './retail-create.css',
  providers: [MessageService],
})
export class RetailCreate implements OnInit{
emitirBusqueda() {
throw new Error('Method not implemented.');
}
  private retailService = inject(RetailService);
  private route = inject(ActivatedRoute);
  private router = inject(Router);
  private fb = inject(FormBuilder);
  private messageService = inject(MessageService);

  // ==========================================
  // ESTADO GLOBAL
  // ==========================================
  isLoading = signal<boolean>(false);
  isSubmitting = signal<boolean>(false);
  modoEdicionId = signal<string | null>(null);

  // ==========================================
  // 1. BUSCADOR
  // ==========================================
  ordenControl = new FormControl('', [Validators.required, Validators.minLength(3)]);

  // ==========================================
  // 2. CARRITO DE ÓRDENES
  // ==========================================
  itemsCarrito = signal<ErpSearchResponse[]>([]);

  isCartEmpty = computed(() => this.itemsCarrito().length === 0);

  totalTransporte = computed(() => {
    return this.itemsCarrito().reduce((total, pedido) => total + (pedido.comercial.valorTransporteCliente || 0), 0);
  });

  totalBodegas = computed(() => {
    return this.itemsCarrito().reduce((total, pedido) => total + (pedido.resumenEnviosPorBodega?.length || 1), 0);
  });

  // ==========================================
  // 3. CONTACTO (FORMULARIO DERECHO)
  // ==========================================
  contactForm = this.fb.group({
    personaRecibe: ['', Validators.required],
    celular: ['', [Validators.required, Validators.pattern(/^09\d{8}$/)]],
    zona: ['', Validators.required],
    observaciones: ['']
  });

  // ==========================================
  // 4. UBICACIONES Y MAPA
  // ==========================================
  ubicacionesGuardadas = signal<UbicacionCat[]>([]);
  ubicacionSeleccionada = signal<UbicacionCat | null>(null);

  // Modal de Google Maps
  isModalOpen = signal<boolean>(false);
  zoom = signal(16);
  mapCenter = signal<google.maps.LatLngLiteral>({ lat: -2.8974, lng: -79.0045 });
  markerPosition = signal<google.maps.LatLngLiteral | null>(null);

// NUEVO: Opciones optimizadas para el Modal de creación
  mapOptions: google.maps.MapOptions = {
    mapId: 'DEMO_MAP_ID', // Requerido
    disableDefaultUI: false, // Encendemos la interfaz
    mapTypeControl: true,    // VITAL: Permite poner vista Satélite para ver techos de casas
    mapTypeControlOptions: { position: google.maps.ControlPosition.BOTTOM_LEFT }, // Satélite abajo a la izquierda
    streetViewControl: true, // VITAL: Permite lanzar al muñequito para ver la fachada
    zoomControl: true,       // Botones de acercar/alejar
    fullscreenControl: false,// APAGADO: Porque el modal ya es gigante y rompería la UX
    gestureHandling: 'auto'  // Permite arrastrar libremente
  };

  nuevaUbicacionForm = this.fb.nonNullable.group({
    Provincia: [{ value: '', disabled: true }, Validators.required],
    Ciudad: [{ value: '', disabled: true }, Validators.required],
    Direccion: ['', Validators.required],
    Referencia: ['', Validators.required]
  });

  @ViewChild('searchInput') set searchInputEl(el: ElementRef | undefined) {
    if (el && this.isModalOpen()) {
      this.initAutocomplete(el.nativeElement);
    }
  }

  // ==========================================
  // INICIALIZACIÓN
  // ==========================================
  ngOnInit() {
    const id = this.route.snapshot.paramMap.get('id');
    if (id) {
      this.modoEdicionId.set(id);
      this.cargarDatosEdicion(id);
    }
  }

  // ==========================================
  // MÉTODOS: BUSCADOR Y CARRITO
  // ==========================================
  buscarOrden() {
    if (this.ordenControl.invalid || !this.ordenControl.value) {
      this.ordenControl.markAsTouched();
      return;
    }

    const numOrden = this.ordenControl.value.trim();
    if (this.itemsCarrito().some(p => p.comercial.numeroOrden === numOrden)) {
      this.messageService.add({ severity: 'warn', summary: 'Duplicado', detail: `La orden ${numOrden} ya está en el carrito.` });
      return;
    }

    this.isLoading.set(true);
    this.retailService.buscarOrdenErp(numOrden).subscribe({
      next: (response) => {
        this.itemsCarrito.update(items => [...items, response]);

        // Si es el primer item, cargamos sus ubicaciones en el dropdown
        if (this.itemsCarrito().length === 1) {
          this.ubicacionesGuardadas.set(response.ubicaciones || []);
          if (response.ubicaciones?.length > 0) {
            this.seleccionarUbicacion(response.ubicaciones[0]);
          } else {
            this.abrirModalUbicacion();
          }
        }

        this.ordenControl.reset();
        this.isLoading.set(false);
      },
      error: (err) => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se encontró la orden en el ERP.' });
        this.isLoading.set(false);
      }
    });
  }

  removerDelCarrito(numeroOrden: string, codigoBodega: string) {
    // Lógica simplificada: remueve todo el pedido. (Ajusta según tu necesidad de remover bodegas parciales)
    this.itemsCarrito.update(items => items.filter(p => p.comercial.numeroOrden !== numeroOrden));
    if (this.isCartEmpty()) {
      this.ubicacionesGuardadas.set([]);
      this.ubicacionSeleccionada.set(null);
    }
  }

  // ==========================================
  // MÉTODOS: UBICACIONES Y MAPA
  // ==========================================
  seleccionarUbicacion(event: any) {
    const ub = event.value || event; // Soporta evento de p-dropdown o llamada directa
    this.ubicacionSeleccionada.set(ub);
    if (ub && ub.latitud && ub.longitud) {
      const pos = { lat: Number(ub.latitud), lng: Number(ub.longitud) };
      this.mapCenter.set(pos);
      this.markerPosition.set(pos);
      this.zoom.set(17);
    }
  }

  abrirModalUbicacion() {
    this.nuevaUbicacionForm.reset();
    this.markerPosition.set(null);
    this.isModalOpen.set(true);
  }

  async initAutocomplete(inputElement: HTMLInputElement) {
    const { Autocomplete } = await google.maps.importLibrary("places") as any;
    const autocomplete = new Autocomplete(inputElement, {
      componentRestrictions: { country: 'ec' },
      fields: ['address_components', 'geometry', 'formatted_address']
    });

    autocomplete.addListener('place_changed', () => {
      const place = autocomplete.getPlace();
      if (!place.geometry || !place.geometry.location) return;

      const coords = { lat: place.geometry.location.lat(), lng: place.geometry.location.lng() };
      this.mapCenter.set(coords);
      this.markerPosition.set(coords);
      this.zoom.set(18);

      // Llenar form simple
      const components = place.address_components || [];
      let ciudad = '', provincia = '';
      for (const c of components) {
        if (c.types.includes('locality')) ciudad = c.long_name;
        if (c.types.includes('administrative_area_level_1')) provincia = c.long_name;
      }
      this.nuevaUbicacionForm.patchValue({ Provincia: provincia, Ciudad: ciudad, Direccion: place.formatted_address });
    });
  }

  onMapClick(event: google.maps.MapMouseEvent) {
    if (event.latLng) {
      this.markerPosition.set({ lat: event.latLng.lat(), lng: event.latLng.lng() });
      // Aquí podrías llamar al Geocoder para auto-llenar la dirección
    }
  }

confirmarNuevaUbicacion(nuevaUbi: UbicacionCat) {
  // 1. Agregamos a la lista de opciones
  this.ubicacionesGuardadas.update(list => [...list, nuevaUbi]);

  // 2. Seleccionamos visualmente en el dropdown
  this.seleccionarUbicacion(nuevaUbi);

  // 3. Cerramos el modal
  this.isModalOpen.set(false);
}

  // ==========================================
  // MÉTODOS: GUARDAR / PROCESAR
  // ==========================================
  procesarSolicitud() {
    if (this.contactForm.invalid || this.isCartEmpty() || !this.ubicacionSeleccionada()) {
      this.contactForm.markAllAsTouched();
      this.messageService.add({ severity: 'error', summary: 'Incompleto', detail: 'Faltan datos obligatorios.' });
      return;
    }

    this.isSubmitting.set(true);
    const contacto = this.contactForm.value;
    const items = this.itemsCarrito();

    // 1. Armar DTO (Wipe & Replace)
    const payload: CreatePedidoDto = {
      cliente: items[0].cliente,
      ubicacion: this.ubicacionSeleccionada()!,
      ordenes: []
    };

    // Desdoblar bodegas (Lógica de tu antiguo código)
    for (const pedido of items) {
      if (pedido.resumenEnviosPorBodega && pedido.resumenEnviosPorBodega.length > 0) {
        pedido.resumenEnviosPorBodega.forEach((bodega, idx) => {
          payload.ordenes.push({
            numeroOrden: pedido.comercial.numeroOrden!,
            pesoTotal: Number(bodega.pesoTotalBodega),
            bodegaOrigen: bodega.nombreBodega,
            codigoBodega: bodega.codigoBodega,
            estado: 'Pendiente',
            solicitante: pedido.comercial.solicitante,
            valorOrden: Number(bodega.valorTotalBodega),
            valorTransporteCliente: idx === 0 ? (pedido.comercial.valorTransporteCliente || 0) : 0,
            // Agregamos datos de contacto al payload de orden según tu backend
            ...contacto
          } as any);
        });
      }
    }

    const id = this.modoEdicionId();
    const peticion = id
      ? this.retailService.actualizarPedido(Number(id), payload)
      : this.retailService.crearPedido(payload);

    peticion.subscribe({
      next: (res) => {
        this.messageService.add({ severity: 'success', summary: 'Éxito', detail: res.mensaje });
        this.router.navigate(['/pedidos/listar']);
      },
      error: () => {
        this.messageService.add({ severity: 'error', summary: 'Error', detail: 'No se pudo procesar la solicitud.' });
        this.isSubmitting.set(false);
      }
    });
  }

  // ==========================================
  // HELPERS
  // ==========================================
  esInvalido(form: FormGroup, campo: string): boolean {
    const control = form.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }

  private cargarDatosEdicion(id: string) {
    // Tu lógica de "mapearSnapshotAERP" iría aquí.
  }


}
