import type { Lectura } from '../utils/calcularFactura';

interface HistorialLecturasProps {
    lecturas: Lectura[];
    nombreCliente: string;
    onCobrar: () => void;
    cargando: boolean;
    montoTotal?: number;
}

export default function HistorialLecturas({
    lecturas,
    nombreCliente,
    onCobrar,
    cargando,
    montoTotal
}: HistorialLecturasProps) {
    if (cargando) {
        return <div className="loading">Cargando lecturas...</div>;
    }

    if (lecturas.length === 0) {
        return (
            <div className="no-results">
                No se encontraron lecturas para este cliente.
            </div>
        );
    }

    const lecturasPendientes = lecturas.filter(l => !l.pagado);
    const hayPendientes = lecturasPendientes.length > 0;

    return (
        <div className="historial-container">
            <h2>Historial de Lecturas - {nombreCliente}</h2>

            <div className="lecturas-stats">
                <span className="stat pendientes">
                    📋 Pendientes: {lecturasPendientes.length}
                </span>
                <span className="stat pagadas">
                    ✅ Pagadas: {lecturas.filter(l => l.pagado).length}
                </span>
            </div>

            <div className="lecturas-table">
                <table>
                    <thead>
                        <tr>
                            <th>Fecha</th>
                            <th>Lectura (m³)</th>
                            <th>Estado</th>
                            <th>Fecha de Pago</th>
                        </tr>
                    </thead>
                    <tbody>
                        {lecturas.map((lectura) => (
                            <tr key={lectura.id} className={lectura.pagado ? 'pagada' : 'pendiente'}>
                                <td>{new Date(lectura.fecha_lectura).toLocaleDateString()}</td>
                                <td>{lectura.lectura} m³</td>
                                <td>
                                    <span className={`badge ${lectura.pagado ? 'badge-success' : 'badge-warning'}`}>
                                        {lectura.pagado ? '✅ Pagado' : '⏳ Pendiente'}
                                    </span>
                                </td>
                                <td>
                                    {lectura.fecha_pago
                                        ? new Date(lectura.fecha_pago).toLocaleDateString()
                                        : '-'}
                                </td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>

            {hayPendientes && (
                <div className="actions footer-actions">
                    <div className="total-preview">
                        {montoTotal !== undefined && (
                            <span className="total-amount">Total a pagar: {montoTotal.toFixed(2)} Bs</span>
                        )}
                    </div>
                    <button className="btn-primary" onClick={onCobrar}>
                        💸 Cobrar
                    </button>
                </div>
            )}

            {!hayPendientes && (
                <div className="info-message">
                    ✅ Este cliente no tiene lecturas pendientes de pago.
                </div>
            )}
        </div>
    );
}
