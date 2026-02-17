import { Component, computed, inject } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { Router, RouterModule } from '@angular/router';
import { CarritoService } from '../../services/carrito.service';
import { BusquedaService } from '../../services/busqueda.service';
import { ElegirMonedaComponent } from '../elegir-moneda/elegir-moneda.component';
import { SEO_TITLE } from '../../constants';

@Component({
  selector: 'app-header',
  standalone: true,
  imports: [FormsModule, RouterModule, ElegirMonedaComponent],
  templateUrl: './header.component.html',
  styleUrl: './header.component.css'
})
export class HeaderComponent {


  constructor(private router: Router) { }
  carritoService = inject(CarritoService);
  busquedaService = inject(BusquedaService);

  alt: string = `Logo de ${SEO_TITLE}`

  carritoItems = computed ( () => this.carritoService.items);

  busqueda = computed( () => this.busquedaService.busqueda() );

  buscar() {
    if (this.busqueda().texto.trim().length > 0) {
      this.router.navigate(['productos/buscar', this.busqueda().texto])
    }

  }

  clearBusqueda(){
    this.busqueda().texto = '';
  }

}
