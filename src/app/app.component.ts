import { Component, type OnInit, inject } from "@angular/core"
import { RouterOutlet } from "@angular/router"
import { RouterModule } from "@angular/router"
import { HeaderComponent } from "./core/components/header/header.component"
import { FooterComponent } from "./core/components/footer/footer.component"
import { SeoService } from "./core/services/seo.service"
import { SEO_TITLE } from "./core/constants"

@Component({
  selector: "app-root",
  standalone: true,
  templateUrl: "./app.component.html",
  styleUrl: "./app.component.css",
  imports: [RouterOutlet, RouterModule, HeaderComponent, FooterComponent],
})
export class AppComponent implements OnInit {
  title = "webLaClazada-app"

  seo = inject(SeoService)

  ngOnInit(): void {
    this.seo.title.setTitle(`Página Inicio | ${SEO_TITLE} `)
    this.seo.meta.updateTag({ name: "description", content: `Página de Inicio de la Web de ${SEO_TITLE}` })
    this.seo.setCanonicalUrl("www.super-lacalzada.vercel.app")
    this.seo.setIndexFollow(true)
  }
}
