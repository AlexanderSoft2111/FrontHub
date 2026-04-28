import { CommonModule } from '@angular/common';
import { Component, ElementRef, ViewChild, inject, output, signal, input } from '@angular/core';
import { FormBuilder, ReactiveFormsModule, Validators } from '@angular/forms';
import { GoogleMap, MapAdvancedMarker } from '@angular/google-maps';
import { UbicacionCat } from '../../models/retail.models';

// PrimeNG
import { DialogModule } from 'primeng/dialog';
import { ButtonModule } from 'primeng/button';
import { InputTextModule } from 'primeng/inputtext';


@Component({
  selector: 'app-modal-ubicacion',
  standalone: true,
  imports: [
    CommonModule, ReactiveFormsModule, GoogleMap, MapAdvancedMarker,
    DialogModule, ButtonModule, InputTextModule
  ],
  templateUrl: './modal-ubicacion.html'
})
export class ModalUbicacion {
  private fb = inject(FormBuilder);

  // Inputs y Outputs
  visible = input.required<boolean>();
  onClose = output<void>();
  onGuardar = output<UbicacionCat>();

  nuevaUbicacionForm = this.fb.nonNullable.group({
    Provincia: [{ value: '', disabled: true }, Validators.required],
    Ciudad: [{ value: '', disabled: true }, Validators.required],
    Direccion: ['', Validators.required],
    Referencia: ['', Validators.required]
  });

  // Estado del Mapa
  zoom = signal(13);
  defaultCenter = { lat: -2.8974, lng: -79.0045 };
  mapCenter = signal<google.maps.LatLngLiteral>(this.defaultCenter);
  markerPosition = signal<google.maps.LatLngLiteral | null>(null);
// NUEVO: Opciones optimizadas para el Modal de creación
  mapOptionsModal: google.maps.MapOptions = {
    mapId: 'DEMO_MAP_ID', // Requerido
    disableDefaultUI: false, // Encendemos la interfaz
    mapTypeControl: true,    // VITAL: Permite poner vista Satélite para ver techos de casas
    mapTypeControlOptions: { position: google.maps.ControlPosition.BOTTOM_LEFT }, // Satélite abajo a la izquierda
    streetViewControl: true, // VITAL: Permite lanzar al muñequito para ver la fachada
    zoomControl: true,       // Botones de acercar/alejar
    fullscreenControl: false,// APAGADO: Porque el modal ya es gigante y rompería la UX
    gestureHandling: 'auto'  // Permite arrastrar libremente
  };


  private autocompleteInstance: any = null;

  @ViewChild('searchContainer') set searchContainerEl(el: ElementRef | undefined) {
    if (el && !this.autocompleteInstance) {
      this.initAutocomplete(el.nativeElement);
    }
  }

  @ViewChild('searchInput') set searchInputEl(el: ElementRef | undefined) {
    if (el && !this.autocompleteInstance) {
      this.initAutocomplete(el.nativeElement);
    } else if (!el) {
      this.autocompleteInstance = null;
    }
  }

  // ==========================================
  // LA MAGIA QUE FUNCIONA: API CLÁSICA DE GOOGLE
  // ==========================================
  private async initAutocomplete(container: HTMLElement) {
    // 1. Importamos la nueva API
    const { PlaceAutocompleteElement } = await google.maps.importLibrary("places") as any;

    // 2. Instanciamos el Web Component
    this.autocompleteInstance = new PlaceAutocompleteElement({
      componentRestrictions: { country: 'ec' }
    });

    this.autocompleteInstance.style.width = '100%';
    this.autocompleteInstance.style.height = '100%';

    // 3. Prevenir que la tecla Enter envíe el formulario por accidente
    this.autocompleteInstance.addEventListener('keydown', (event: KeyboardEvent) => {
      if (event.key === 'Enter') {
        event.preventDefault();
      }
    });

    container.appendChild(this.autocompleteInstance);

    // 4. LA MAGIA DE TU EJEMPLO: Usamos 'gmp-select' y destruturamos placePrediction
    this.autocompleteInstance.addEventListener('gmp-select', async ({ placePrediction }: any) => {
      if (!placePrediction) return;

      // 5. Convertimos la predicción a un Lugar (toPlace) como dice la nueva doc
      const place = placePrediction.toPlace();

      // 6. Pedimos los campos exactos (agregamos addressComponents para tu formulario)
      await place.fetchFields({
        fields: ['addressComponents', 'formattedAddress', 'location']
      });

      if (!place.location) return;

      // 7. Extraemos las coordenadas
      const coords = {
        lat: place.location.lat(),
        lng: place.location.lng()
      };

      // 8. Magia Zoneless: Actualizamos Signals y el mapa vuela al destino
      this.mapCenter.set(coords);
      this.markerPosition.set(coords);
      this.zoom.set(18);

      // 9. Llenamos los inputs de Provincia, Ciudad y Dirección
      this.llenarFormularioDesdeGoogle(place);
    });
  }
  // 3. EVENTO DE MAPA ZONELESS
  onMapClick(event: google.maps.MapMouseEvent) {
    if (!event.latLng) return;

    const lat = event.latLng.lat();
    const lng = event.latLng.lng();

    // Al actualizar este Signal, Angular repintará la vista
    this.markerPosition.set({ lat, lng });

    const geocoder = new google.maps.Geocoder();
    geocoder.geocode({ location: { lat, lng } }, (results, status) => {
      if (status === 'OK' && results && results[0]) {
        this.llenarFormularioDesdeGoogle(results[0]);
      } else {
        this.nuevaUbicacionForm.patchValue({ Provincia: '', Ciudad: '', Direccion: '' });
      }
    });
  }

  // Traductor de componentes de dirección de Google
  private llenarFormularioDesdeGoogle(place: any) {
    const components = place.address_components || place.addressComponents || [];
    let ciudad = '';
    let provincia = '';

    for (const c of components) {
      const types = c.types;
      const nombre = c.long_name || c.longText;

      if (types.includes('locality')) ciudad = nombre;
      if (types.includes('administrative_area_level_1')) provincia = nombre;
      if (!ciudad && types.includes('administrative_area_level_2')) ciudad = nombre;
    }

    this.nuevaUbicacionForm.patchValue({
      Provincia: provincia,
      Ciudad: ciudad,
      Direccion: place.formatted_address || place.formattedAddress || ''
    });
  }

  confirmar() {
    if (this.nuevaUbicacionForm.invalid || !this.markerPosition()) {
      this.nuevaUbicacionForm.markAllAsTouched();
      return;
    }
    const formData = this.nuevaUbicacionForm.getRawValue();
    const coords = this.markerPosition()!;

    const nuevaUbi: UbicacionCat = {
      idUbicacion: null,
      provincia: formData.Provincia,
      canton: formData.Ciudad,
      direccion: formData.Direccion,
      referencia: formData.Referencia,
      latitud: coords.lat,
      longitud: coords.lng
    };

    this.onGuardar.emit(nuevaUbi);
  }

  cancelarAccion() {
    this.onClose.emit();
  }

  esInvalido(campo: string): boolean {
    const control = this.nuevaUbicacionForm.get(campo);
    return !!(control && control.invalid && (control.dirty || control.touched));
  }
}
