# Sistema de Cobros - Agua Potable

Aplicación web profesional de cobros para servicios de agua potable, desarrollada con React + Vite y Supabase.

## 🚀 Características

- **Búsqueda rápida de clientes** en tiempo real
- **Visualización de historial** de lecturas (últimas 6)
- **Facturación automática** con cálculo de consumo
- **Multas automáticas** por retraso (>3 pendientes = 30 Bs)
- **Confirmación segura** antes de guardar
- **Interfaz intuitiva** con diseño profesional

## 📋 Requisitos Previos

- Node.js (versión 16 o superior)
- npm o yarn
- Cuenta de Supabase con acceso a la base de datos

## 🛠️ Instalación

1. **Clonar o navegar al proyecto:**
   ```bash
   cd admin
   ```

2. **Instalar dependencias:**
   ```bash
   npm install
   ```

3. **Configurar variables de entorno:**
   Crear archivo `.env` en la raíz con:
   ```env
   VITE_SUPABASE_URL=YOUR_SUPABASE_URL
   VITE_SUPABASE_ANON_KEY=YOUR_SUPABASE_KEY
   ```

## 🚀 Ejecución

### Modo Desarrollo
```bash
npm run dev
```

La aplicación estará disponible típicamente en `http://localhost:5173` (o siguientes puertos si está ocupado).

## 📊 Estructura de Base de Datos Soportada

La aplicación está configurada para trabajar con la siguiente estructura (basada en el esquema real):

### Tabla: `agua` (Clientes)
- `id`: bigint
- `nombre`: text
- `nus`: bigint
- `direccion`: text

### Tablas de Lecturas (ej: `merlyn`, `willy`)
- `id`: bigint
- `lectura`: numeric (Lectura del medidor)
- `fecha_lectura`: timestamptz (Fecha de la lectura)
- `pagado`: boolean (Estado de pago)
- `agua_id`: bigint (Relación con cliente)

## 🎯 Flujo de Uso

1. **Buscar Cliente**: Ingresa el nombre (ej: "merlyn").
2. **Ver Historial**: Revisa lecturas pendientes y pagadas.
3. **Cobrar**: Si hay pendientes, presiona "Cobrar y guardar".
4. **Factura**: Revisa el detalle de consumo y multas.
5. **Confirmar**: Presiona "Cobrar y guardar" para registrar el pago.

## 💰 Reglas de Negocio

- **Consumo**: `lectura_actual - lectura_anterior`
- **Tarifa**: 1 Bs por m³
- **Multa**: 30 Bs si hay >3 lecturas pendientes
- **Faltas**: Se suman cargos adicionales si existen

## 🆘 Solución de Problemas

- **Página en blanco**: Verifica que no haya errores de importación en la consola.
- **"No se encontraron lecturas"**: Asegúrate de que la tabla del cliente exista y coincida con el nombre (ej: `merlyn` para el cliente "Merlyn").

---
**v1.1 - Actualizado con esquema real de base de datos**
