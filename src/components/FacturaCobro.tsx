import type { Factura } from '../utils/calcularFactura';

interface FacturaCobroProps {
    factura: Factura;
}

export default function FacturaCobro({ factura }: FacturaCobroProps) {
    return (
        <div className="factura-container">
            <div className="factura-header">
                <h2>📄 FACTURA DE CONSUMO DE AGUA</h2>
            </div>

            <div className="factura-body">
                <div className="cliente-info">
                    <h3>Cliente: {factura.cliente.nombre}</h3>
                    <p className="cliente-id">ID: {factura.cliente.id}</p>
                </div>

                <div className="factura-section">
                    <h4>Detalle de consumo:</h4>
                    {factura.consumos.length > 0 ? (
                        <table className="consumos-table">
                            <thead>
                                <tr>
                                    <th>Mes</th>
                                    <th>Consumo (m³)</th>
                                    <th>Monto (Bs)</th>
                                </tr>
                            </thead>
                            <tbody>
                                {factura.consumos.map((consumo, index) => (
                                    <tr key={index}>
                                        <td>{consumo.mes}</td>
                                        <td>{consumo.m3} m³</td>
                                        <td>{consumo.monto.toFixed(2)} Bs</td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    ) : (
                        <p className="no-consumos">No hay consumos pendientes</p>
                    )}
                </div>

                <div className="factura-section cargos-adicionales">
                    <h4>Cargos adicionales:</h4>
                    <div className="cargo-item">
                        <span>Multa por retraso ({factura.consumos.length > 3 ? '>3 pendientes' : '≤3 pendientes'}):</span>
                        <span className="monto">{factura.multaRetraso.toFixed(2)} Bs</span>
                    </div>
                    <div className="cargo-item">
                        <span>Faltas a reunión:</span>
                        <span className="monto">{factura.faltasReunion.toFixed(2)} Bs</span>
                    </div>
                </div>

                <div className="factura-total">
                    <div className="total-label">TOTAL A PAGAR:</div>
                    <div className="total-monto">{factura.total.toFixed(2)} Bs</div>
                </div>
            </div>

            <div className="factura-footer">
                <p className="factura-note">
                    ⚠️ Esta es una vista previa. Confirme los datos antes de proceder.
                </p>
            </div>
        </div>
    );
}
