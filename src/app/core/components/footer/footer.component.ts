import { Component } from '@angular/core';
import { RouterModule } from '@angular/router';
import { FACEBOOK_GROUP_LINK, INSTAGRAM_PROFILE, SEO_TITLE, WSP_LINK, WSP_VENTAS_LINK } from '../../constants';

@Component({
  selector: 'app-footer',
  standalone: true,
  imports: [RouterModule],
  templateUrl: './footer.component.html',
  styleUrl: './footer.component.css'
})
export class FooterComponent {

  wspLink = WSP_VENTAS_LINK;
  faceGroupLink = FACEBOOK_GROUP_LINK;
  

  alt: string = `Logo de ${SEO_TITLE}`

  getBusinessName(): string {
    return `${SEO_TITLE}`
  }


  getCurrentYear(): number {
    return new Date().getFullYear();
  }

  openWhatsApp(): void {
    window.open(`${this.wspLink}`, '_blank');
  }

  openFacebook(): void {
    window.open(this.faceGroupLink, '_blank');
  }

  openInstagram() {
    window.open(INSTAGRAM_PROFILE, '_blank');
  }

}
