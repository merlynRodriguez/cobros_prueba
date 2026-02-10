// Tipos de datos
export interface Cliente {
    id: number;
    nombre: string;
    multas_retraso: number;
    created_at: string;
}

export interface Lectura {
    id: number;
    lectura: number; // Changed from lectura_m3 to match DB
    fecha_lectura: string; // Changed from fecha_lecturacion to match DB
    pagado: boolean;
    // fecha_pago no existe en la tabla según el esquema, pero lo mantendremos opcional por si acaso o para lógica futura
    fecha_pago?: string | null;
}

export interface ConsumoMensual {
    mes: string;
    m3: number;
    monto: number;
    lecturaId: number;
}

export interface Factura {
    cliente: Cliente;
    consumos: ConsumoMensual[];
    multaRetraso: number;
    faltasReunion: number;
    total: number;
    lecturasIds: number[];
}

/**
 * Calcula el consumo mensual entre dos lecturas
 */
export function calcularConsumoEntreLecturas(
    lecturaActual: Lectura,
    lecturaAnterior: Lectura
): number {
    const consumo = lecturaActual.lectura - lecturaAnterior.lectura;

    // Validación: no permitir consumos negativos
    if (consumo < 0) {
        console.warn('Consumo negativo detectado, ajustando a 0');
        return 0;
    }

    return consumo;
}

/**
 * Formatea una fecha en nombre de mes
 */
export function formatearMes(fecha: string): string {
    const meses = [
        'Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio',
        'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'
    ];

    const date = new Date(fecha);
    return `${meses[date.getMonth()]} ${date.getFullYear()}`;
}

/**
 * Calcula la multa por retraso
 * Regla: Si tiene más de 3 lecturas pendientes, se aplica multa de 30 Bs
 */
export function calcularMultaRetraso(lecturasPendientes: number): number {
    return lecturasPendientes > 3 ? 30 : 0;
}

/**
 * Calcula la factura completa para un cliente
 */
export function calcularFactura(
    cliente: Cliente,
    lecturas: Lectura[],
    faltasReunion: number = 0
): Factura | null {
    // Ordenar lecturas por fecha ascendente
    const lecturasOrdenadas = [...lecturas].sort(
        (a, b) => new Date(a.fecha_lectura).getTime() - new Date(b.fecha_lectura).getTime()
    );

    // Encontrar la última lectura pagada
    let ultimaPagadaIndex = -1;
    for (let i = lecturasOrdenadas.length - 1; i >= 0; i--) {
        if (lecturasOrdenadas[i].pagado) {
            ultimaPagadaIndex = i;
            break;
        }
    }

    // Validar que haya lecturas pendientes
    const lecturasPendientes = lecturasOrdenadas.filter(l => !l.pagado);
    if (lecturasPendientes.length === 0) {
        return null;
    }

    // Calcular consumos mensuales
    const consumos: ConsumoMensual[] = [];
    const lecturasIds: number[] = [];

    for (let i = ultimaPagadaIndex + 1; i < lecturasOrdenadas.length; i++) {
        const lecturaActual = lecturasOrdenadas[i];

        // Si es la primera lectura o no hay anterior pagada, usar la lectura actual como base
        if (i === 0 || ultimaPagadaIndex === -1 && i === ultimaPagadaIndex + 1) {
            // Para la primera lectura sin anterior, asumimos que el consumo es la lectura misma
            // (esto depende de la lógica de negocio específica)
            continue;
        }

        const lecturaAnterior = lecturasOrdenadas[i - 1];
        const consumo = calcularConsumoEntreLecturas(lecturaActual, lecturaAnterior);
        const monto = consumo * 1; // 1 Bs por m³

        if (!lecturaActual.pagado) {
            consumos.push({
                mes: formatearMes(lecturaActual.fecha_lectura),
                m3: consumo,
                monto: monto,
                lecturaId: lecturaActual.id
            });

            lecturasIds.push(lecturaActual.id);
        }
    }

    // Calcular cargos adicionales
    const multaRetraso = calcularMultaRetraso(lecturasPendientes.length);

    // Calcular total
    const subtotal = consumos.reduce((sum, c) => sum + c.monto, 0);
    const total = subtotal + multaRetraso + faltasReunion;

    return {
        cliente,
        consumos,
        multaRetraso,
        faltasReunion,
        total,
        lecturasIds
    };
}

/**
 * Valida que las lecturas no estén ya pagadas
 */
export function validarLecturasNoPagadas(lecturas: Lectura[]): boolean {
    return lecturas.every(l => !l.pagado);
}
