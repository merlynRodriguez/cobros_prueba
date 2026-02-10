import { useState, useEffect } from 'react';
import { supabase } from './api/supabaseClient';
import type { Cliente, Lectura, Factura } from './utils/calcularFactura';
import { calcularFactura } from './utils/calcularFactura';
import BuscadorClientes from './components/BuscadorClientes';
import ClientesList from './components/ClientesList';
import HistorialLecturas from './components/HistorialLecturas';
import FacturaCobro from './components/FacturaCobro';
import AccionesCobro from './components/AccionesCobro';
import './App.css';

type Vista = 'busqueda' | 'historial' | 'factura' | 'exito';

function App() {
  // Estados principales
  const [vista, setVista] = useState<Vista>('historial');
  const [clientes, setClientes] = useState<Cliente[]>([]);
  const [clienteSeleccionado, setClienteSeleccionado] = useState<Cliente | null>(null);
  const [lecturas, setLecturas] = useState<Lectura[]>([]);
  const [factura, setFactura] = useState<Factura | null>(null);
  const [totalPendiente, setTotalPendiente] = useState<number | undefined>(undefined);

  // Estados de carga y edición
  const [cargandoClientes, setCargandoClientes] = useState(false);
  const [cargandoLecturas, setCargandoLecturas] = useState(false);
  const [procesando, setProcesando] = useState(false);
  const [modoEdicion, setModoEdicion] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [mensaje, setMensaje] = useState<string | null>(null);

  /**
   * Buscar clientes en la tabla 'agua'
   */
  const buscarClientes = async (termino: string) => {
    if (termino.trim().length === 0) {
      setClientes([]);
      return;
    }

    try {
      setCargandoClientes(true);
      setError(null);

      const { data, error: supabaseError } = await supabase
        .from('agua')
        .select('*')
        .ilike('nombre', `%${termino}%`)
        .limit(20);

      if (supabaseError) throw supabaseError;

      setClientes(data || []);
    } catch (err) {
      console.error('Error al buscar clientes:', err);
      setError('Error al buscar clientes. Verifica la conexión con Supabase.');
    } finally {
      setCargandoClientes(false);
    }
  };

  /**
   * Obtener lecturas de un cliente
   * NOTA: El nombre de la tabla de lecturas puede variar
   * Intentaremos con diferentes patrones comunes
   */
  const obtenerLecturas = async (cliente: Cliente) => {
    try {
      setCargandoLecturas(true);
      setError(null);
      setTotalPendiente(undefined);

      // Intentar diferentes patrones de nombres de tabla
      const posiblesNombres = [
        cliente.nombre.toLowerCase().replace(/\s+/g, '_'),
        cliente.nombre.toLowerCase(),
        `lectura_${cliente.id}`,
        `lecturas_${cliente.id}`
      ];

      let lecturasCargadas: Lectura[] | null = null;
      let tablaNombre = '';

      for (const nombre of posiblesNombres) {
        try {
          const { data, error: supabaseError } = await supabase
            .from(nombre)
            .select('*')
            .order('fecha_lectura', { ascending: false }) // Changed from fecha_lecturacion
            .limit(6);

          if (!supabaseError && data && data.length > 0) {
            lecturasCargadas = data;
            tablaNombre = nombre;
            break;
          }
        } catch {
          continue;
        }
      }

      if (!lecturasCargadas) {
        setError(`No se encontraron lecturas para el cliente ${cliente.nombre}. Verifica el nombre de la tabla en Supabase.`);
        return;
      }

      console.log(`Lecturas cargadas desde la tabla: ${tablaNombre}`);
      setLecturas(lecturasCargadas);

      // Calcular total preliminar
      const facturaCalc = calcularFactura(cliente, lecturasCargadas, 0);
      if (facturaCalc) {
        setTotalPendiente(facturaCalc.total);
      }

      setVista('historial');
    } catch (err) {
      console.error('Error al obtener lecturas:', err);
      setError('Error al cargar las lecturas del cliente.');
    } finally {
      setCargandoLecturas(false);
    }
  };

  /**
   * Seleccionar un cliente y cargar sus lecturas
   */
  const seleccionarCliente = async (cliente: Cliente) => {
    setClienteSeleccionado(cliente);
    await obtenerLecturas(cliente);
  };

  /**
   * Preparar factura para mostrar
   */
  const prepararFactura = () => {
    if (!clienteSeleccionado) return;

    const facturaCalculada = calcularFactura(
      clienteSeleccionado,
      lecturas,
      0 // Faltas a reunión = 0 para pruebas
    );

    if (!facturaCalculada) {
      setError('No hay lecturas pendientes para cobrar.');
      return;
    }

    setFactura(facturaCalculada);
    setVista('factura');
    setModoEdicion(true); // Entrar directo en modo edición/acciones
  };

  /**
   * Confirmar el cobro y actualizar Supabase
   */
  const confirmarCobro = async () => {
    if (!factura || !clienteSeleccionado) return;

    try {
      setProcesando(true);
      setError(null);

      // Determinar nombre de tabla (usar el mismo patrón que en obtenerLecturas)
      const posiblesNombres = [
        clienteSeleccionado.nombre.toLowerCase().replace(/\s+/g, '_'),
        clienteSeleccionado.nombre.toLowerCase(),
        `lectura_${clienteSeleccionado.id}`,
        `lecturas_${clienteSeleccionado.id}`
      ];

      let tablaNombre = '';
      for (const nombre of posiblesNombres) {
        try {
          const { data } = await supabase
            .from(nombre)
            .select('id')
            .limit(1);

          if (data && data.length >= 0) {
            tablaNombre = nombre;
            break;
          }
        } catch {
          continue;
        }
      }

      if (!tablaNombre) {
        throw new Error('No se pudo determinar el nombre de la tabla de lecturas');
      }

      // Actualizar lecturas a pagado
      const { error: updateError } = await supabase
        .from(tablaNombre)
        .update({
          pagado: true
        })
        .in('id', factura.lecturasIds);

      if (updateError) throw updateError;

      // Éxito: Cambiar a vista de éxito
      setVista('exito');

    } catch (err) {
      console.error('Error al confirmar cobro:', err);
      setError('Error al guardar el cobro. Intenta nuevamente.');
    } finally {
      setProcesando(false);
    }
  };

  /**
   * Cancelar el cobro y volver al inicio
   */
  const cancelarCobro = () => {
    setVista('historial');
    setFactura(null);
  };

  /**
   * Activar modo edición
   */
  const activarEdicion = () => {
    setModoEdicion(true);
  };

  /**
   * Resetear todos los estados
   */
  const resetearEstado = () => {
    setVista('historial');
    setClienteSeleccionado(null);
    setLecturas([]);
    setFactura(null);
    setModoEdicion(false);
    setError(null);
    setMensaje(null);
    setClientes([]);
  };

  /**
   * Limpiar mensajes después de un tiempo
   */
  useEffect(() => {
    if (error || mensaje) {
      const timer = setTimeout(() => {
        setError(null);
        setMensaje(null);
      }, 5000);
      return () => clearTimeout(timer);
    }
  }, [error, mensaje]);

  return (
    <div className="app">
      {/* Header Superior: Título y Buscador Central */}
      <header className="main-header">
        <div className="header-title">
          <h1>Junta Vecinal Bolivar</h1>
          <span className="subtitle">sistema de cobro de agua</span>
        </div>

        <div className="header-search">
          <BuscadorClientes onBuscar={buscarClientes} />
        </div>

        <div className="user-info">admin</div>
      </header>

      {/* Main Content: Área de trabajo única */}
      <main className="main-content">
        <div className="workspace">
          {/* Mensajes Globales */}
          {error && <div className="error-message">{error}</div>}
          {mensaje && <div className="success-message">{mensaje}</div>}

          {/* VISTA 1: Resultados de Búsqueda (Default cuando no hay selección) */}
          {!clienteSeleccionado && (
            <div className="search-results-container">
              {clientes.length > 0 ? (
                <>
                  <h3>Resultados de la búsqueda:</h3>
                  <ClientesList
                    clientes={clientes}
                    onSeleccionar={seleccionarCliente}
                    cargando={cargandoClientes}
                  />
                </>
              ) : (
                <div className="empty-state">
                  <div className="empty-icon">🔍</div>
                  <h3>Busca un cliente para comenzar</h3>
                  <p>Escribe el nombre del cliente en el buscador superior.</p>
                </div>
              )}
            </div>
          )}

          {/* VISTA 2: Historial del Cliente */}
          {clienteSeleccionado && vista === 'historial' && (
            <div className="fade-in">
              <div className="section-header">
                <h3>Cliente: <span className="highlight">{clienteSeleccionado.nombre}</span></h3>
                <button className="btn-close" onClick={resetearEstado}>✕ Cerrar / Volver</button>
              </div>

              <HistorialLecturas
                lecturas={lecturas}
                nombreCliente={clienteSeleccionado.nombre}
                onCobrar={prepararFactura}
                cargando={cargandoLecturas}
                montoTotal={totalPendiente}
              />
            </div>
          )}

          {/* VISTA 3: Detalle de Factura (Cobro) */}
          {clienteSeleccionado && vista === 'factura' && factura && (
            <div className="fade-in factura-view">
              <div className="section-header">
                <h3>Detalle de Cobro</h3>
              </div>

              <div className="factura-content">
                <FacturaCobro factura={factura} />

                {/* Botones de Acción al final del detalle */}
                <AccionesCobro
                  onConfirmar={confirmarCobro}
                  onEditar={activarEdicion} // Este prop quedará sin uso real si el componente cambia, pero lo mantengo por compatibilidad de tipos
                  onCancelar={cancelarCobro}
                  modoEdicion={true} // Forzamos modo "edición" para mostrar Cancelar/Confirmar según el requerimiento
                  procesando={procesando}
                />
              </div>
            </div>
          )}

          {/* VISTA 4: Éxito del Cobro */}
          {clienteSeleccionado && vista === 'exito' && factura && (
            <div className="fade-in success-view">
              <div className="success-content">
                <div className="success-icon">✅</div>
                <h2>¡Cobro realizado con éxito!</h2>
                <div className="success-details">
                  <p>Cliente: <strong>{clienteSeleccionado.nombre}</strong></p>
                  <p>Monto Cobrado: <strong>{factura.total.toFixed(2)} Bs</strong></p>
                  <p>Fecha: {new Date().toLocaleDateString()}</p>
                </div>
                <button className="btn-primary" onClick={resetearEstado}>
                  Volver al Inicio
                </button>
              </div>
            </div>
          )}

        </div>
      </main>

      <footer className="app-footer">
        <p>Sistema de cobros v1.0 | {new Date().getFullYear()}</p>
      </footer>
    </div>
  );
}

export default App;
