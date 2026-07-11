  /*
  # Sistema de Inventario - Taller de Repuestos
  
  ## Resumen
  Crea el esquema completo de la base de datos para un sistema de gestión de inventario
  de un taller de repuestos. Incluye productos, categorías, marcas, proveedores, usuarios,
  movimientos y detalle de movimientos, con una vista calculada de existencias.
  
  ## Tablas nuevas
  
  1. `categorias` - Clasificación de productos (nombre, descripción)
  2. `marcas` - Marcas de repuestos (nombre, descripción)
  3. `proveedores` - Empresas/personas que suministran mercancía (nombre, contacto, teléfono, email, dirección)
  4. `usuarios` - Responsables de operaciones (nombre, username, password, activo)
     - Se inserta un usuario administrador por defecto (administrador/administrador)
  5. `productos` - Repuestos del taller (código, nombre, descripción, precios, categoría, marca, estado)
     - estado: 'activo' | 'inactivo' (soft delete para preservar historial)
  6. `movimientos` - Operaciones de inventario (tipo: entrada/salida/ajuste, usuario, proveedor, fecha, observación)
  7. `detalle_movimiento` - Productos por movimiento (movimiento, producto, cantidad, precio unitario)
  
  ## Vistas
  - `inventario_actual` - Calcula existencias por producto sumando entradas/salidas/ajustes
  
  ## Relaciones (Foreign Keys)
  - productos.categoria_id → categorias.id (SET NULL si se elimina)
  - productos.marca_id → marcas.id (SET NULL si se elimina)
  - movimientos.usuario_id → usuarios.id (RESTRICT)
  - movimientos.proveedor_id → proveedores.id (SET NULL)
  - detalle_movimiento.movimiento_id → movimientos.id (CASCADE)
  - detalle_movimiento.producto_id → productos.id (RESTRICT)
  
  ## Seguridad (RLS)
  - Todas las tablas tienen RLS habilitado
  - Políticas `TO anon, authenticated` con USING (true) porque es una app interna
    de un solo taller con un único usuario administrador (login personalizado contra
    la tabla `usuarios`, no Supabase Auth). Los datos son intencionalmente compartidos
    entre el operador del taller.
  
  ## Notas importantes
  1. La eliminación de productos se maneja como soft-delete (estado = 'inactivo')
  2. La eliminación de categorías/marcas verifica productos asociados desde el frontend
  3. Los movimientos son el historial del inventario; su eliminación es controlada
  4. El stock se calcula dinámicamente desde los movimientos, no se almacena
  */
  
  -- ============================================================
  -- 1. CATEGORIAS
  -- ============================================================
  CREATE TABLE IF NOT EXISTS categorias (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    descripcion text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
  );
  
  ALTER TABLE categorias ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_categorias" ON categorias;
  CREATE POLICY "anon_select_categorias" ON categorias FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_categorias" ON categorias;
  CREATE POLICY "anon_insert_categorias" ON categorias FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_categorias" ON categorias;
  CREATE POLICY "anon_update_categorias" ON categorias FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_categorias" ON categorias;
  CREATE POLICY "anon_delete_categorias" ON categorias FOR DELETE
    TO anon, authenticated USING (true);
  
  -- ============================================================
  -- 2. MARCAS
  -- ============================================================
  CREATE TABLE IF NOT EXISTS marcas (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    descripcion text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
  );
  
  ALTER TABLE marcas ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_marcas" ON marcas;
  CREATE POLICY "anon_select_marcas" ON marcas FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_marcas" ON marcas;
  CREATE POLICY "anon_insert_marcas" ON marcas FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_marcas" ON marcas;
  CREATE POLICY "anon_update_marcas" ON marcas FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_marcas" ON marcas;
  CREATE POLICY "anon_delete_marcas" ON marcas FOR DELETE
    TO anon, authenticated USING (true);
  
  -- ============================================================
  -- 3. PROVEEDORES
  -- ============================================================
  CREATE TABLE IF NOT EXISTS proveedores (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    contacto text,
    telefono text,
    email text,
    direccion text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
  );
  
  ALTER TABLE proveedores ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_proveedores" ON proveedores;
  CREATE POLICY "anon_select_proveedores" ON proveedores FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_proveedores" ON proveedores;
  CREATE POLICY "anon_insert_proveedores" ON proveedores FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_proveedores" ON proveedores;
  CREATE POLICY "anon_update_proveedores" ON proveedores FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_proveedores" ON proveedores;
  CREATE POLICY "anon_delete_proveedores" ON proveedores FOR DELETE
    TO anon, authenticated USING (true);
  
  -- ============================================================
  -- 4. USUARIOS
  -- ============================================================
  CREATE TABLE IF NOT EXISTS usuarios (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    nombre text NOT NULL,
    username text UNIQUE NOT NULL,
    password text NOT NULL,
    activo boolean NOT NULL DEFAULT true,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now()
  );
  
  ALTER TABLE usuarios ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_usuarios" ON usuarios;
  CREATE POLICY "anon_select_usuarios" ON usuarios FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_usuarios" ON usuarios;
  CREATE POLICY "anon_insert_usuarios" ON usuarios FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_usuarios" ON usuarios;
  CREATE POLICY "anon_update_usuarios" ON usuarios FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_usuarios" ON usuarios;
  CREATE POLICY "anon_delete_usuarios" ON usuarios FOR DELETE
    TO anon, authenticated USING (true);
  
  -- Insertar usuario administrador por defecto
  INSERT INTO usuarios (nombre, username, password)
  SELECT 'Administrador', 'administrador', 'administrador'
  WHERE NOT EXISTS (SELECT 1 FROM usuarios WHERE username = 'administrador');
  
  -- ============================================================
  -- 5. PRODUCTOS
  -- ============================================================
  CREATE TABLE IF NOT EXISTS productos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    codigo text UNIQUE NOT NULL,
    nombre text NOT NULL,
    descripcion text,
    precio_compra numeric(12,2) NOT NULL DEFAULT 0,
    precio_venta numeric(12,2) NOT NULL DEFAULT 0,
    categoria_id uuid REFERENCES categorias(id) ON DELETE SET NULL,
    marca_id uuid REFERENCES marcas(id) ON DELETE SET NULL,
    estado text NOT NULL DEFAULT 'activo',
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    CONSTRAINT chk_estado CHECK (estado IN ('activo', 'inactivo'))
  );
  
  ALTER TABLE productos ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_productos" ON productos;
  CREATE POLICY "anon_select_productos" ON productos FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_productos" ON productos;
  CREATE POLICY "anon_insert_productos" ON productos FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_productos" ON productos;
  CREATE POLICY "anon_update_productos" ON productos FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_productos" ON productos;
  CREATE POLICY "anon_delete_productos" ON productos FOR DELETE
    TO anon, authenticated USING (true);
  
  -- ============================================================
  -- 6. MOVIMIENTOS
  -- ============================================================
  CREATE TABLE IF NOT EXISTS movimientos (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    tipo text NOT NULL,
    usuario_id uuid NOT NULL REFERENCES usuarios(id) ON DELETE RESTRICT,
    proveedor_id uuid REFERENCES proveedores(id) ON DELETE SET NULL,
    fecha date NOT NULL DEFAULT CURRENT_DATE,
    observacion text,
    created_at timestamptz DEFAULT now(),
    updated_at timestamptz DEFAULT now(),
    CONSTRAINT chk_tipo_movimiento CHECK (tipo IN ('entrada', 'salida', 'ajuste'))
  );
  
  ALTER TABLE movimientos ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_movimientos" ON movimientos;
  CREATE POLICY "anon_select_movimientos" ON movimientos FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_movimientos" ON movimientos;
  CREATE POLICY "anon_insert_movimientos" ON movimientos FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_movimientos" ON movimientos;
  CREATE POLICY "anon_update_movimientos" ON movimientos FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_movimientos" ON movimientos;
  CREATE POLICY "anon_delete_movimientos" ON movimientos FOR DELETE
    TO anon, authenticated USING (true);
  
  -- ============================================================
  -- 7. DETALLE_MOVIMIENTO
  -- ============================================================
  CREATE TABLE IF NOT EXISTS detalle_movimiento (
    id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
    movimiento_id uuid NOT NULL REFERENCES movimientos(id) ON DELETE CASCADE,
    producto_id uuid NOT NULL REFERENCES productos(id) ON DELETE RESTRICT,
    cantidad integer NOT NULL,
    precio_unitario numeric(12,2) NOT NULL DEFAULT 0,
    created_at timestamptz DEFAULT now(),
    CONSTRAINT chk_cantidad CHECK (cantidad <> 0)
  );
  
  ALTER TABLE detalle_movimiento ENABLE ROW LEVEL SECURITY;
  
  DROP POLICY IF EXISTS "anon_select_detalle" ON detalle_movimiento;
  CREATE POLICY "anon_select_detalle" ON detalle_movimiento FOR SELECT
    TO anon, authenticated USING (true);
  DROP POLICY IF EXISTS "anon_insert_detalle" ON detalle_movimiento;
  CREATE POLICY "anon_insert_detalle" ON detalle_movimiento FOR INSERT
    TO anon, authenticated WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_update_detalle" ON detalle_movimiento;
  CREATE POLICY "anon_update_detalle" ON detalle_movimiento FOR UPDATE
    TO anon, authenticated USING (true) WITH CHECK (true);
  DROP POLICY IF EXISTS "anon_delete_detalle" ON detalle_movimiento;
  CREATE POLICY "anon_delete_detalle" ON detalle_movimiento FOR DELETE
    TO anon, authenticated USING (true);
  
  -- ============================================================
  -- 8. VISTA: INVENTARIO ACTUAL
  -- ============================================================
  CREATE OR REPLACE VIEW inventario_actual AS
  SELECT
    p.id,
    p.codigo,
    p.nombre,
    p.descripcion,
    p.precio_compra,
    p.precio_venta,
    p.estado,
    c.nombre AS categoria,
    m.nombre AS marca,
    COALESCE(
      (SELECT SUM(
        CASE
          WHEN mv.tipo = 'entrada' THEN dm.cantidad
          WHEN mv.tipo = 'salida' THEN -dm.cantidad
          WHEN mv.tipo = 'ajuste' THEN dm.cantidad
        END
      )
       FROM detalle_movimiento dm
       JOIN movimientos mv ON mv.id = dm.movimiento_id
       WHERE dm.producto_id = p.id),
      0
    ) AS stock_actual
  FROM productos p
  LEFT JOIN categorias c ON c.id = p.categoria_id
  LEFT JOIN marcas m ON m.id = p.marca_id;
  
  -- ============================================================
  -- 9. ÍNDICES
  -- ============================================================
  CREATE INDEX IF NOT EXISTS idx_productos_codigo ON productos(codigo);
  CREATE INDEX IF NOT EXISTS idx_productos_categoria ON productos(categoria_id);
  CREATE INDEX IF NOT EXISTS idx_productos_marca ON productos(marca_id);
  CREATE INDEX IF NOT EXISTS idx_movimientos_tipo ON movimientos(tipo);
  CREATE INDEX IF NOT EXISTS idx_movimientos_fecha ON movimientos(fecha);
  CREATE INDEX IF NOT EXISTS idx_movimientos_usuario ON movimientos(usuario_id);
  CREATE INDEX IF NOT EXISTS idx_detalle_movimiento ON detalle_movimiento(movimiento_id);
  CREATE INDEX IF NOT EXISTS idx_detalle_producto ON detalle_movimiento(producto_id);
  
  -- ============================================================
  -- 10. TRIGGER: updated_at
  -- ============================================================
  CREATE OR REPLACE FUNCTION update_updated_at()
  RETURNS TRIGGER AS $$
  BEGIN
    NEW.updated_at = now();
    RETURN NEW;
  END;
  $$ LANGUAGE plpgsql;
  
  DROP TRIGGER IF EXISTS trg_categorias_updated ON categorias;
  CREATE TRIGGER trg_categorias_updated BEFORE UPDATE ON categorias
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
  DROP TRIGGER IF EXISTS trg_marcas_updated ON marcas;
  CREATE TRIGGER trg_marcas_updated BEFORE UPDATE ON marcas
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
  DROP TRIGGER IF EXISTS trg_proveedores_updated ON proveedores;
  CREATE TRIGGER trg_proveedores_updated BEFORE UPDATE ON proveedores
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
  DROP TRIGGER IF EXISTS trg_usuarios_updated ON usuarios;
  CREATE TRIGGER trg_usuarios_updated BEFORE UPDATE ON usuarios
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
  DROP TRIGGER IF EXISTS trg_productos_updated ON productos;
  CREATE TRIGGER trg_productos_updated BEFORE UPDATE ON productos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();
  
  DROP TRIGGER IF EXISTS trg_movimientos_updated ON movimientos;
  CREATE TRIGGER trg_movimientos_updated BEFORE UPDATE ON movimientos
    FOR EACH ROW EXECUTE FUNCTION update_updated_at();