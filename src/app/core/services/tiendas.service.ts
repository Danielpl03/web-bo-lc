import { Injectable } from "@angular/core";
import { Tienda } from "../interfaces/tienda";
import { SupabaseService } from "./supabase.service";
import { Localidad } from "../interfaces/localidad";
import { IMAGES_SUPABASE } from "../constants";

@Injectable({
    providedIn: "root",
})
export class TiendasService {
    private cachedTiendas: Tienda[] | null = null;
    private cachedLocalidades: Localidad[] | null = null;
    private cachedTiendaById: Map<number, Tienda> = new Map();

    constructor(private supabaseService: SupabaseService) { }

    parseName(name: string): string {
        const caracteres = '<>:\"/\\|?*ÁÉÍÓÚÜÑ¨´´ñ';
        name = name.split('').map(c => caracteres.includes(c) ? '&' : c).join('');
        return name.replace(/ /g, '_');
    }

    /**
     * Obtiene todas las tiendas.
     * Utiliza caché si está disponible.
     */
    async getAll(): Promise<Tienda[]> {
        if (this.cachedTiendas) {
            return this.cachedTiendas;
        }

        try {
            const timeoutPromise = new Promise<Tienda[]>((_, reject) => {
                setTimeout(() => reject(new Error("Tiempo de espera agotado al obtener tiendas")), 15000);
            });

            const fetchPromise = this.supabaseService.fetch("tiendas");
            const tiendasData = (await Promise.race([fetchPromise, timeoutPromise])) as any[];

            const url: string = IMAGES_SUPABASE;

            const tiendas: Tienda[] = tiendasData.map((t) => ({
                idTienda: t.id_tienda,
                nombre: t.nombre,
                imageName: url + 'TIENDA_' + this.parseName(t.nombre),
                direccion: t.direccion,
                coordenadas: t.coordenadas,
                telefono: t.telefono,
            }));

            this.cachedTiendas = tiendas;
            return tiendas;
        } catch (error) {
            console.error("Error al obtener tiendas:", error);
            return [];
        }
    }

    /**
     * Obtiene una tienda por su ID, incluyendo sus localidades.
     * Utiliza caché si está disponible.
     */
    async getById(idTienda: number): Promise<Tienda | undefined> {
        if (this.cachedTiendaById.has(idTienda)) {
            return this.cachedTiendaById.get(idTienda);
        }

        try {
            // Obtener la tienda
            const timeoutTienda = new Promise<any>((_, reject) => {
                setTimeout(() => reject(new Error(`Tiempo de espera agotado al obtener tienda ${idTienda}`)), 15000);
            });
            const fetchTienda = this.supabaseService.fetchById("tiendas", idTienda, "id_tienda");
            const tiendaData = (await Promise.race([fetchTienda, timeoutTienda])) as any;

            if (!tiendaData) {
                return undefined;
            }

            const tienda: Tienda = {
                idTienda: tiendaData.id_tienda,
                nombre: tiendaData.nombre,
                imageName: 'TIENDA_' + this.parseName(tiendaData.nombre),
                direccion: tiendaData.direccion,
                coordenadas: tiendaData.coordenadas,
                telefono: tiendaData.telefono,
            };

            // Obtener localidades de la tienda
            const timeoutLocalidades = new Promise<any[]>((_, reject) => {
                setTimeout(() => reject(new Error(`Tiempo de espera agotado al obtener localidades de tienda ${idTienda}`)), 15000);
            });
            const fetchLocalidades = this.supabaseService.fetch("localidades", {
                filters: [{ column: "id_tienda", operator: "eq", value: idTienda }],
            });
            const localidadesData = (await Promise.race([fetchLocalidades, timeoutLocalidades])) as any[];

            const localidades: Localidad[] = localidadesData.map((l) => ({
                idLocalidad: l.id_localidad,
                localidad: l.localidad,
                idTienda: l.id_tienda,
                tipo: l.tipo,
                ipv: l.ipv,
            }));

            tienda.localidades = localidades;

            this.cachedTiendaById.set(idTienda, tienda);
            return tienda;
        } catch (error) {
            console.error(`Error al obtener tienda ${idTienda}:`, error);
            return undefined;
        }
    }


    async getLocalidades(): Promise<Localidad[]> {
        if (this.cachedLocalidades) {
            return this.cachedLocalidades;
        }

        try {
            const timeoutPromise = new Promise<Localidad[]>((_, reject) => {
                setTimeout(() => reject(new Error("Tiempo de espera agotado al obtener localidades")), 15000);
            });

            const fetchPromise = this.supabaseService.fetch("localidades");
            const localidadesData = (await Promise.race([fetchPromise, timeoutPromise])) as any[];

            const url: string = IMAGES_SUPABASE;

            const localidades: Localidad[] = localidadesData.map((l) => ({
                idLocalidad: l.id_localidad,
                localidad: l.localidad,
                idTienda: l.id_tienda,
                tipo: l.tipo,
                ipv: l.ipv,
            }));

            this.cachedLocalidades = localidades;
            return localidades;
        } catch (error) {
            console.error("Error al obtener tiendas:", error);
            return [];
        }
    }

    


    /**
     * Obtiene todas las localidades de una tienda específica.
     */
    async getLocalidadesByTiendaId(idTienda: number): Promise<Localidad[]> {
        try {
            const timeoutPromise = new Promise<Localidad[]>((_, reject) => {
                setTimeout(() => reject(new Error(`Tiempo de espera agotado al obtener localidades de tienda ${idTienda}`)), 15000);
            });

            const fetchPromise = this.supabaseService.fetch("localidades", {
                filters: [{ column: "id_tienda", operator: "eq", value: idTienda }],
            });

            const localidadesData = (await Promise.race([fetchPromise, timeoutPromise])) as any[];

            return localidadesData.map((l) => ({
                idLocalidad: l.id_localidad,
                localidad: l.localidad,
                idTienda: l.id_tienda,
                tipo: l.tipo,
                ipv: l.ipv,
            }));
        } catch (error) {
            console.error(`Error al obtener localidades de tienda ${idTienda}:`, error);
            return [];
        }
    }

    /**
     * Limpia la caché de tiendas.
     */
    clearCache(): void {
        this.cachedTiendas = null;
        this.cachedTiendaById.clear();
    }
}