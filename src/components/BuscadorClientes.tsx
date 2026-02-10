import { useState } from 'react';

interface BuscadorClientesProps {
    onBuscar: (termino: string) => void;
}

export default function BuscadorClientes({ onBuscar }: BuscadorClientesProps) {
    const [termino, setTermino] = useState('');

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        onBuscar(termino);
    };

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        const valor = e.target.value;
        setTermino(valor);
        // Búsqueda en tiempo real
        onBuscar(valor);
    };

    return (
        <div className="buscador-container">
            <form onSubmit={handleSubmit}>
                <div className="search-box">
                    <input
                        type="text"
                        placeholder="Buscar cliente por nombre..."
                        value={termino}
                        onChange={handleChange}
                        className="search-input"
                        autoFocus
                    />
                    <button type="submit" className="search-btn">
                        🔍 Buscar
                    </button>
                </div>
            </form>
        </div>
    );
}
