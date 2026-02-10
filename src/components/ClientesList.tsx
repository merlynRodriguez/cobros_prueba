import type { Cliente } from '../utils/calcularFactura';

interface ClientesListProps {
    clientes: Cliente[];
    onSeleccionar: (cliente: Cliente) => void;
    cargando: boolean;
}

export default function ClientesList({ clientes, onSeleccionar, cargando }: ClientesListProps) {
    if (cargando) {
        return <div className="loading">Buscando clientes...</div>;
    }

    if (clientes.length === 0) {
        return (
            <div className="no-results">
                No se encontraron clientes. Intenta con otro nombre.
            </div>
        );
    }

    return (
        <div className="clientes-list">
            <h3>Resultados ({clientes.length})</h3>
            <div className="clientes-grid">
                {clientes.map((cliente) => (
                    <div
                        key={cliente.id}
                        className="cliente-card"
                        onClick={() => onSeleccionar(cliente)}
                    >
                        <div className="cliente-nombre">{cliente.nombre}</div>
                        <div className="cliente-id">ID: {cliente.id}</div>
                    </div>
                ))}
            </div>
        </div>
    );
}
