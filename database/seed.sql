-- -----------------------------------------------------------------------------------
-- INSTRUCCIONES:
-- 1. Este script se ejecuta después de database/schema.sql.
-- 2. Solo inicializa una base de datos nueva o vacía.
-- 3. Los registros de prueba usan cuentas y datos ficticios.
-- 4. No utilice las credenciales de demostración en producción.
--
-- Para el contenedor oficial de MySQL, monte este archivo en
-- /docker-entrypoint-initdb.d/02-seed.sql.
-- -----------------------------------------------------------------------------------

SET NAMES utf8mb4;
USE restaurante;

START TRANSACTION;

-- -----------------------------------------------------
-- 1. Datos iniciales de roles
-- -----------------------------------------------------

INSERT INTO roles (tipo_roles)
VALUES
    ('cliente'),
    ('empleado'),
    ('admin')
ON DUPLICATE KEY UPDATE tipo_roles = roles.tipo_roles;

-- Obtener los identificadores de rol de forma dinámica.
-- No se presupone que los IDs sean siempre 1, 2 y 3.

SET @rol_cliente = (
    SELECT rol_id FROM roles WHERE tipo_roles = 'cliente' LIMIT 1
);
SET @rol_empleado = (
    SELECT rol_id FROM roles WHERE tipo_roles = 'empleado' LIMIT 1
);
SET @rol_admin = (
    SELECT rol_id FROM roles WHERE tipo_roles = 'admin' LIMIT 1
);

-- -----------------------------------------------------
-- 2. Datos iniciales de platos
-- -----------------------------------------------------

INSERT INTO platos (plato_id, nombre_plato, tipo, precio)
VALUES
    (1, 'Ensalada mixta', 'entrante', 3.50),
    (2, 'Patatas fritas', 'entrante', 2.50),
    (3, 'Croquetas', 'entrante', 4.00),
    (4, 'Gazpacho', 'entrante', 3.00),

    (5, 'Hamburguesa', 'principal', 7.50),
    (6, 'Pizza margarita', 'principal', 8.00),
    (7, 'Pollo asado', 'principal', 8.50),
    (8, 'Pasta boloñesa', 'principal', 7.00),

    (9, 'Helado', 'postre', 2.50),
    (10, 'Flan', 'postre', 2.00),
    (11, 'Tarta de chocolate', 'postre', 3.50),
    (12, 'Yogur', 'postre', 1.50),

    (13, 'Agua', 'bebida', 1.00),
    (14, 'Coca-Cola', 'bebida', 2.00),
    (15, 'Fanta', 'bebida', 2.00),
    (16, 'Zumo de naranja', 'bebida', 2.50)
ON DUPLICATE KEY UPDATE plato_id = platos.plato_id;

-- -----------------------------------------------------
-- 3. Datos iniciales de menús
-- -----------------------------------------------------

INSERT INTO menus
    (menu_id, nombre_menu, entrante, principal,
     postre, bebida, menu_precio, menu_activo)
VALUES
    (1, 'Menú clásico',       2, 5,  9, 14, 12.50, 1),
    (2, 'Menú italiano',      1, 6, 10, 15, 13.50, 1),
    (3, 'Menú mediterráneo',  4, 7, 12, 13, 12.00, 1),
    (4, 'Menú casero',        3, 8, 10, 13, 12.50, 1),
    (5, 'Menú especial',      3, 7, 11, 16, 16.50, 1),
    (6, 'Menú económico',     2, 8, 12, 13, 10.50, 1)
ON DUPLICATE KEY UPDATE menu_id = menus.menu_id;

-- -----------------------------------------------------
-- 4. Datos iniciales de empleados
-- -----------------------------------------------------

INSERT INTO empleados
    (empleado_id, nombre, apellido, telefono)
VALUES
    (1, 'Elena', 'Morales', '+34 600 000 101'),
    (2, 'Javier', 'Santos', '+34 600 000 102')
ON DUPLICATE KEY UPDATE empleado_id = empleados.empleado_id;

-- -----------------------------------------------------
-- 5. Datos iniciales de clientes
-- -----------------------------------------------------

INSERT INTO clientes
    (cliente_id, nombre, apellido, telefono)
VALUES
    (1, 'Lucia', 'Garcia', '+34 600 000 201'),
    (2, 'Pablo', 'Diaz', '+34 600 000 202'),
    (3, 'Marta', 'Ruiz', '+34 600 000 203')
ON DUPLICATE KEY UPDATE cliente_id = clientes.cliente_id;

-- -----------------------------------------------------
-- 6. Cuentas de usuario de demostración
-- -----------------------------------------------------
-- Todas las cuentas usan la contraseña de DEMOSTRACIÓN:
-- DemoRestaurante2026!
--
-- Los valores almacenados son hashes Argon2id generados con
-- argon2-cffi (el mismo algoritmo que utiliza la aplicación).
-- Estos son usuarios ficticios de desarrollo, no cuentas reales.
-- No reutilice estas credenciales en producción.
-- -----------------------------------------------------

INSERT INTO usuarios
    (usuario_id, email, password_hash, rol_id, empleado_id, cliente_id)
VALUES
    (1, 'admin@restaurante.test',
     '$argon2id$v=19$m=65536,t=3,p=4$o9ytltjiN/rGV31/uzTPiw$vSB2hfSJR3kLkm0186C4IyyZdynmwmI7JYVemEbsRzU',
     @rol_admin, 1, NULL),

    (2, 'empleado@restaurante.test',
     '$argon2id$v=19$m=65536,t=3,p=4$RojJof02b/2w7rZ0wMX6qg$yVQqvMWgGRAgqPAKZy3V35fJCdCYS12s36DJc1063sI',
     @rol_empleado, 2, NULL),

    (3, 'lucia@restaurante.test',
     '$argon2id$v=19$m=65536,t=3,p=4$hwOpwfK91PVoP/5mNAYMkA$S4X3t5viCLsn5aMvEJHBqqi9lRdJS9AZSdcgqyOClpo',
     @rol_cliente, NULL, 1),

    (4, 'pablo@restaurante.test',
     '$argon2id$v=19$m=65536,t=3,p=4$ldygYMi/QfpGs/5DLmR4sw$2809H7Xm/7PlnUgKrSwIDk59modY/h7P+3QEKT6kIWo',
     @rol_cliente, NULL, 2),

    (5, 'marta@restaurante.test',
     '$argon2id$v=19$m=65536,t=3,p=4$AR/97epBNCGQOOuUrMKNng$hIUyP7g/Xqq0FjrGows59/z9Rbgzn5DSNozqK37mNIw',
     @rol_cliente, NULL, 3)
ON DUPLICATE KEY UPDATE usuario_id = usuarios.usuario_id;

-- -----------------------------------------------------
-- 7. Pedidos de demostración
-- -----------------------------------------------------
-- Pedido 1: pendiente y todavía sin pago.
-- Pedido 2: confirmado y con pago registrado más abajo.
-- Los importes coinciden con el precio del menú x cantidad.
-- -----------------------------------------------------

INSERT INTO pedidos
    (pedido_id, cliente_id, empleado_id, num_pedido, fecha, importe, estado)
VALUES
    (1, 1, NULL, 1, '2026-12-01 12:30:00', 12.50, 'pendiente'),
    (2, 2, NULL, 2, '2026-12-01 13:15:00', 33.00, 'confirmado')
ON DUPLICATE KEY UPDATE pedido_id = pedidos.pedido_id;

-- -----------------------------------------------------
-- 8. Detalles de los pedidos
-- -----------------------------------------------------

INSERT INTO pedido_menu
    (pedido_id, menu_id, cantidad, precio_unitario)
VALUES
    (1, 1, 1, 12.50),
    (2, 5, 2, 16.50)
ON DUPLICATE KEY UPDATE pedido_id = pedido_menu.pedido_id;

-- -----------------------------------------------------
-- 9. Pagos de demostración
-- -----------------------------------------------------
-- Solo el pedido confirmado tiene un pago.
-- El pedido pendiente no debe tener pago todavía.
-- -----------------------------------------------------

INSERT INTO pagos
    (pago_id, pedido_id, importe, metodo_pago, fecha_pago)
VALUES
    (1, 2, 33.00, 'tarjeta', '2026-12-01 13:20:00')
ON DUPLICATE KEY UPDATE pago_id = pagos.pago_id;

COMMIT;

-- -----------------------------------------------------
-- 10. Comprobación rápida de los datos cargados
-- -----------------------------------------------------

SELECT 'roles' AS tabla, COUNT(*) AS registros FROM roles
UNION ALL
SELECT 'platos', COUNT(*) FROM platos
UNION ALL
SELECT 'menus', COUNT(*) FROM menus
UNION ALL
SELECT 'empleados', COUNT(*) FROM empleados
UNION ALL
SELECT 'clientes', COUNT(*) FROM clientes
UNION ALL
SELECT 'usuarios', COUNT(*) FROM usuarios
UNION ALL
SELECT 'pedidos', COUNT(*) FROM pedidos
UNION ALL
SELECT 'pedido_menu', COUNT(*) FROM pedido_menu
UNION ALL
SELECT 'pagos', COUNT(*) FROM pagos;
