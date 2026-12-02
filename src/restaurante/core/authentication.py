# ============================================================
# authentication.py — Autenticación y seguridad
# ============================================================
#
# OBJETIVO:
# Centralizar las operaciones relacionadas con la seguridad
# y la autenticación de los usuarios del restaurante.
#
# CONTEXTO DEL PROYECTO:
# El sistema dispone de dos interfaces principales:
#   - Interfaz del cliente.
#   - Interfaz del empleado.
#
# Todos los usuarios deben disponer de una cuenta registrada
# y de un rol asociado: cliente, empleado o admin.
#
# RESPONSABILIDADES:
# - Generar hashes seguros de contraseñas.
# - Verificar las contraseñas durante la autenticación.
# - Verificar posteriormente la identidad de los usuarios.
# - Facilitar la futura integración con JWT y la API.
#
# SEGURIDAD:
# - Nunca almacenar contraseñas en texto plano.
# - Nunca devolver password_hash al Frontend.
# - No registrar contraseñas en archivos de log.
# - Utilizar Argon2id como algoritmo de hashing.
# - No implementar algoritmos criptográficos propios.
#
# INTEGRACIÓN:
# crud.py utilizará hash_password() durante el registro
# de clientes y empleados.
#
# verify_password() se utilizará posteriormente durante
# el proceso de inicio de sesión.
#
# SEPARACIÓN DE RESPONSABILIDADES:
# Este módulo no implementa endpoints ni respuestas HTTP.
# La integración con FastAPI corresponde al módulo API.
#
# DEPENDENCIAS:
# - argon2-cffi: generación y verificación de hashes.
# - backend.exceptions: excepciones del proyecto.
#
# ============================================================


import mysql.connector

from argon2 import PasswordHasher
from argon2.exceptions import VerifyMismatchError
from argon2.exceptions import VerificationError, InvalidHashError

from restaurante.database.connection import get_connection

from restaurante.core.exceptions import (
    ValidationError,
    RestauranteError,
    AuthenticationError,
    DatabaseError,
)


# ============================================================
# MÓDULO 01 — GESTIÓN SEGURA DE CONTRASEÑAS
# ============================================================

# Instancia reutilizable para generar y verificar hashes.
# PasswordHasher utiliza Argon2id por defecto y genera
# automáticamente un salt aleatorio para cada contraseña.

password_hasher = PasswordHasher()


# ------------------------------------------------------------
# 01.01 — GENERACIÓN DEL HASH DE UNA CONTRASEÑA
# ------------------------------------------------------------


def hash_password(password):
    """
    Genera un hash seguro a partir de una contraseña.

    PARÁMETROS:
        password (str): contraseña original del usuario.

    RETORNO:
        str: hash generado mediante Argon2id.

    REGLAS DE SEGURIDAD:
        - La contraseña debe ser una cadena de texto.
        - No se permite una contraseña vacía.
        - No se modifica la contraseña original.
        - El salt se genera automáticamente.
        - El hash resultante se almacena en password_hash.

    EXCEPCIONES:
        ValidationError: contraseña no válida.

    MODO DE USO:
        password_hash = hash_password(password)

    Esta función no almacena datos en MySQL.
    El almacenamiento corresponde a la función de registro.
    """

    # 1. Validar la contraseña recibida.

    if not isinstance(password, str) or not password.strip():
        raise ValidationError("Contraseña no válida.")

    # 2. Generar y devolver el hash seguro.

    return password_hasher.hash(password)


# ------------------------------------------------------------
# 01.02 — VERIFICACIÓN DE UNA CONTRASEÑA
# ------------------------------------------------------------


def verify_password(password, password_hash):
    """
    Comprueba si una contraseña corresponde al hash almacenado.

    PARÁMETROS:
        password (str): contraseña introducida por el usuario.
        password_hash (str): hash almacenado en la base de datos.

    RETORNO:
        bool:
            True: contraseña correcta.
            False: contraseña incorrecta.

    EXCEPCIONES:
        ValidationError: contraseña recibida no válida.
        RestauranteError: error interno de verificación.

    REGLAS DE SEGURIDAD:
        - El hash nunca se descifra.
        - La verificación se realiza mediante Argon2id.
        - No se exponen detalles técnicos del hash al usuario.

    MODO DE USO:
        resultado = verify_password(password, password_hash)

    Esta función no consulta directamente la base de datos.
    """

    # 1. Validar la contraseña recibida.

    if not isinstance(password, str) or not password.strip():
        raise ValidationError("Contraseña no válida.")

    try:
        # 2. Verificar la contraseña mediante Argon2.

        return password_hasher.verify(password_hash, password)

    except VerifyMismatchError:
        # 3. La contraseña no corresponde al hash almacenado.

        return False

    except (VerificationError, InvalidHashError) as e:
        # 4. Error interno durante la verificación del hash.

        raise RestauranteError(
            "No se ha podido verificar la contraseña."
        ) from e


# ============================================================
# MÓDULO 02 — AUTENTICACIÓN DE USUARIOS
# ============================================================
#
# OBJETIVO:
# Verificar la identidad de los usuarios registrados
# mediante correo electrónico y contraseña.
#
# REGLAS GENERALES:
# - Todos los usuarios disponen de una cuenta registrada.
# - El rol se obtiene directamente de la base de datos.
# - No se aceptan roles proporcionados por el Frontend.
# - No se devuelve password_hash.
# - No se distingue entre usuario inexistente
#   y contraseña incorrecta en los mensajes de error.
# - No se modifican los datos durante la autenticación.
# - No se generan tokens JWT en este módulo por ahora.
#
# ============================================================


# Hash auxiliar para realizar una verificación de contraseña
# incluso cuando el usuario no existe.
#
# Su objetivo es reducir las diferencias de tiempo entre
# un correo inexistente y una contraseña incorrecta.

_dummy_password_hash = password_hasher.hash(
    "Restaurante-Dummy-Password-No-Login"
)


# ------------------------------------------------------------
# 02.01 — AUTENTICACIÓN DE UN USUARIO
# ------------------------------------------------------------

def autenticar_usuario(email, password):
    """
    Verifica la identidad de un usuario registrado
    mediante su correo electrónico y contraseña.

    PARÁMETROS:
        email (str): correo electrónico del usuario.

        password (str): contraseña original introducida
            durante el inicio de sesión.

    RETORNO:
        dict: identidad del usuario autenticado.
            - usuario_id
            - email
            - rol
            - cliente_id
            - empleado_id

    REGLAS DE NEGOCIO:
        - El usuario debe estar registrado.
        - La contraseña debe corresponder al hash almacenado.
        - Cada usuario debe tener un único rol.
        - El rol cliente debe estar asociado a cliente_id.
        - Los roles empleado y admin deben estar asociados
          a empleado_id.
        - No se modifican los datos del usuario.

    EXCEPCIONES:
        ValidationError: parámetros no válidos.

        AuthenticationError: credenciales incorrectas.

        RestauranteError: inconsistencia interna o error
            durante la verificación de la contraseña.

        DatabaseError: error interno de MySQL.

    SEGURIDAD:
        - No se devuelve password_hash.
        - No se registra la contraseña.
        - No se modifica la contraseña introducida.
        - No se revela si el correo está registrado.
        - El rol se obtiene directamente de MySQL.
        - Se realiza una verificación auxiliar cuando
          el usuario no existe.

    INTEGRACIÓN CON API:
        Endpoint recomendado: POST /auth/login.
        Código HTTP recomendado en caso de éxito: 200.

        La API será responsable de la generación
        del token JWT y de la autorización posterior.
    """

    # 1. Validar el correo electrónico.

    if not isinstance(email, str) or not email.strip():
        raise ValidationError(
            "Correo electrónico no válido."
        )

    email = email.strip().lower()

    if len(email) > 254:
        raise ValidationError(
            "Correo electrónico no válido."
        )

    # 2. Validar la contraseña.
    #
    # No se modifica la contraseña original.
    # No se aplica strip() al valor almacenado.

    if (
        not isinstance(password, str)
        or not password.strip()
        or len(password) > 128
    ):
        raise ValidationError(
            "Contraseña no válida."
        )

    # 3. Inicializar los recursos de conexión.

    conexion = None
    cursor = None

    try:

        # 4. Establecer la conexión a MySQL.

        conexion = get_connection()
        cursor = conexion.cursor(dictionary=True)

        # 5. Consultar el usuario y su rol asociado.

        sql = """
            SELECT
                u.usuario_id,
                u.email,
                u.password_hash,
                r.tipo_roles AS rol,
                u.cliente_id,
                u.empleado_id
            FROM usuarios u
            JOIN roles r
                ON u.rol_id = r.rol_id
            WHERE u.email = %s
        """

        cursor.execute(sql, (email,))

        # 6. Recuperar el usuario.

        usuario = cursor.fetchone()

    except mysql.connector.Error as e:

        # 7. Gestionar errores internos de MySQL.

        raise DatabaseError(
            "No se ha podido autenticar al usuario."
        ) from e

    finally:

        # 8. Liberar los recursos de conexión.
        #
        # La conexión no es necesaria durante
        # la verificación criptográfica.

        try:
            if cursor is not None:
                cursor.close()
        finally:
            if conexion is not None:
                conexion.close()

    # 9. Comprobar si existe el usuario.
    #
    # Se utiliza un hash auxiliar para reducir
    # las diferencias de tiempo de respuesta.

    if usuario is None:

        verify_password(
            password,
            _dummy_password_hash
        )

        raise AuthenticationError(
            "Email o contraseña incorrectos."
        )

    # 10. Verificar la contraseña recibida.

    password_correcta = verify_password(
        password,
        usuario["password_hash"]
    )

    if not password_correcta:
        raise AuthenticationError(
            "Email o contraseña incorrectos."
        )

    # 11. Comprobar la coherencia entre el rol
    # y el perfil asociado al usuario.

    rol = usuario["rol"]

    if rol == "cliente":

        perfil_valido = (
            usuario["cliente_id"] is not None
            and usuario["empleado_id"] is None
        )

    elif rol in ("empleado", "admin"):

        perfil_valido = (
            usuario["empleado_id"] is not None
            and usuario["cliente_id"] is None
        )

    else:

        perfil_valido = False

    if not perfil_valido:
        raise RestauranteError(
            "No se ha podido autenticar al usuario."
        )

    # 12. Devolver únicamente los datos necesarios
    # para identificar al usuario autenticado.
    #
    # Nunca se devuelve password_hash.

    return {
        "usuario_id": usuario["usuario_id"],
        "email": usuario["email"],
        "rol": usuario["rol"],
        "cliente_id": usuario["cliente_id"],
        "empleado_id": usuario["empleado_id"]
    }


