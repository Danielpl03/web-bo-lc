import { Localidad } from "./localidad";

export interface Tienda {
  idTienda: number;
  nombre: string;
  imageName: string;
  direccion?: string | null;
  coordenadas?: string | null;
  telefono?: string | null;
  localidades?: Localidad[]; // opcional, se incluye cuando se carga la tienda con sus localidades
}