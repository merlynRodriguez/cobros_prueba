interface AccionesCobroProps {
    onConfirmar: () => void;
    onEditar: () => void;
    onCancelar: () => void;
    modoEdicion: boolean;
    procesando: boolean;
}

export default function AccionesCobro({
    onConfirmar,
    onEditar,
    onCancelar,
    modoEdicion,
    procesando
}: AccionesCobroProps) {
    if (procesando) {
        return (
            <div className="acciones-container">
                <div className="loading">Procesando cobro...</div>
            </div>
        );
    }

    return (
        <div className="acciones-container">
            {!modoEdicion ? (
                <>
                    <button className="btn-secondary" onClick={onEditar}>
                        ✏️ Editar
                    </button>
                    <button className="btn-primary" onClick={onConfirmar}>
                        💰 Cobrar y guardar
                    </button>
                </>
            ) : (
                <>
                    <button className="btn-danger" onClick={onCancelar}>
                        ❌ Cancelar cobro
                    </button>
                    <button className="btn-primary" onClick={onConfirmar}>
                        💰 Cobrar y guardar
                    </button>
                </>
            )}
        </div>
    );
}
