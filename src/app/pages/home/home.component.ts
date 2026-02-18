import { Component, type OnInit, type WritableSignal, inject, signal } from "@angular/core"
import { LoadingComponent } from "../../core/components/loading/loading.component"
import { DepartamentosService } from "../../core/services/departamentos.service"
import type { Departamento } from "../../core/interfaces/departamento"
import { TarjetaDepartamentoComponent } from "../../core/components/tarjeta-departamento/tarjeta-departamento.component"
import { CommonModule } from "@angular/common"
import { RouterModule } from "@angular/router"
import { SeoService } from "../../core/services/seo.service"
import type { Tienda } from "../../core/interfaces/tienda"
import { ProductosService } from "../../core/services/productos.service"
import { ProductoCarruselComponent } from "../../core/components/producto-carrusel/producto-carrusel.component"
import type { Producto } from "../../core/interfaces/producto"
import { SEO_TITLE } from "../../core/constants"
import { TiendasService } from "../../core/services/tiendas.service"

@Component({
  selector: "app-home",
  standalone: true,
  templateUrl: "./home.component.html",
  styleUrl: "./home.component.css",
  imports: [
    LoadingComponent,
    RouterModule,
    TarjetaDepartamentoComponent,
    CommonModule,
    ProductoCarruselComponent
  ],
})
export class HomeComponent implements OnInit {
  departamentosService = inject(DepartamentosService)
  departamentos: WritableSignal<Departamento[]> = signal([])
  isLoading: WritableSignal<boolean> = signal(true)
  hasError: WritableSignal<boolean> = signal(false)
  errorMessage: WritableSignal<string> = signal("")

  // Productos destacados (etiqueta id 3)
  productosDestacados: WritableSignal<Producto[]> = signal([])
  productosDestacadosLoading: WritableSignal<boolean> = signal(true)

  // Productos rebajados (etiqueta id 2)
  productosRebajados: WritableSignal<Producto[]> = signal([])
  productosRebajadosLoading: WritableSignal<boolean> = signal(true)

  seo = inject(SeoService)
  productosService = inject(ProductosService)
  tiendasService = inject(TiendasService)
  tiendas: WritableSignal<Tienda[]> = signal([])
  tiendasLoading: WritableSignal<boolean> = signal(true)

  ngOnInit(): void {
    this.seo.title.setTitle(`Página INICIO | ${SEO_TITLE}`)
    this.seo.meta.updateTag({ name: "description", content: `Página de inicio en ${SEO_TITLE}` })
    this.seo.setCanonicalUrl(`/`)
    this.seo.setIndexFollow(true)
    this.loadTiendas()
    this.loadDepartamentos()
    this.loadProductosDestacados()
    this.loadProductosRebajados()
  }

  loadTiendas() {
    this.tiendasService.getAll().then((tiendas) => {
      this.tiendas.set(tiendas)
      this.tiendasLoading.set(false)
    })
      .catch((error) => {
        console.error("Error al cargar tiendas:", error)
        this.tiendasLoading.set(false)
      })
  }

  async loadProductosDestacados() {
    try {
      // const data = await this.tiendasService.getLocalidades()
      // const localidades = data.map(l => l.idLocalidad)

      const productos = (await this.productosService.getProductosDestacados())
      // .filter(p => {
      //   if (p.stocks) {
      //     for (let index = 0; index < localidades.length; index++) {
      //       const element = p.stocks[localidades[index]]
      //       if (element > 0)
      //         return true
      //     }
      //   }
      //   return false
      // })
      this.productosDestacados.set(productos)
      console.log("Productos destacados cargados:", productos)
    } catch (error) {
      console.error("Error al cargar productos destacados:", error)
    } finally {
      this.productosDestacadosLoading.set(false)
    }
  }

  async loadProductosRebajados() {
    try {
      const data = await this.tiendasService.getLocalidades()
      const localidades = data.map(l => l.idLocalidad)
      const productos = (await this.productosService.getProductosRebajados()).filter(p => {
        if (p.stocks) {
          for (let index = 0; index < localidades.length; index++) {
            const element = p.stocks[localidades[index]]
            if (element > 0)
              return true
          }
        }
        return false
      })
      this.productosRebajados.set(productos)
      console.log("Productos rebajados cargados:", productos)
    } catch (error) {
      console.error("Error al cargar productos rebajados:", error)
    } finally {
      this.productosRebajadosLoading.set(false)
    }
  }

  async loadDepartamentos() {
    this.isLoading.set(true)
    this.hasError.set(false)

    try {
      // Set a timeout to prevent blocking the rendering
      const timeoutPromise = new Promise<Departamento[]>((_, reject) => {
        setTimeout(() => reject(new Error("Timeout loading departamentos")), 15000)
      })

      const fetchPromise = this.departamentosService.getAll()

      const departamentos = await Promise.race([fetchPromise, timeoutPromise])
      this.departamentos.set(departamentos)
    } catch (error) {
      console.error("Error loading departamentos:", error)
      this.hasError.set(true)
      this.errorMessage.set("No se pudieron cargar los departamentos. Por favor, intente de nuevo más tarde.")
      this.departamentos.set([])
    } finally {
      this.isLoading.set(false)
    }
  }

  isExpanded = false


  toggleExpanded() {
    this.isExpanded = !this.isExpanded
  }

  abrirEnMaps(coordenadas: string) {
    window.open(`https://www.google.com/maps/search/?api=1&query=${coordenadas}`, "_blank")
  }

  // Retry loading if there was an error
  retryLoading() {
    this.loadDepartamentos()
  }
}
