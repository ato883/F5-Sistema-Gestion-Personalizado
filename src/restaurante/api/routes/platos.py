# ============================================================
# API - GESTIÓN DE PLATOS
# ============================================================
#
# OBJETIVO:
#
# Crear los endpoints necesarios para comunicar el Frontend
# con las funciones del Backend relacionadas con los platos.
#
# FLUJO DE COMUNICACIÓN:
#
# Frontend
#     ↓ Solicitud HTTP
# API (FastAPI)
#     ↓ Llamada a una función de Python
# Backend (repositories)
#     ↓ Consulta SQL
# Base de datos (MySQL)
#
# La respuesta vuelve siguiendo el camino inverso.
#
# RESPONSABILIDADES DE LA API:
#
# 1. Recibir las peticiones del Frontend.
# 2. Recoger los parámetros enviados por el cliente.
# 3. Llamar a las funciones correspondientes del Backend.
# 4. Devolver los resultados en formato JSON.
# 5. Traducir las excepciones del Backend en respuestas HTTP.
#
# IMPORTANTE:
#
# La API no debe ejecutar consultas SQL directamente.
# Tampoco necesita gestionar conexiones, cursores,
# transacciones, commit ni rollback.
#
# Estas responsabilidades pertenecen al Backend.
#
# ============================================================


# ============================================================
# 1. IMPORTACIONES
# ============================================================

# APIRouter permite agrupar los endpoints relacionados
# con una misma entidad, en este caso, los platos.
#
# HTTPException permite devolver errores HTTP al cliente.

from fastapi import APIRouter, HTTPException


# Importamos la función ya implementada en el Backend.
# No necesitamos volver a implementar su lógica.

from restaurante.repositories import ver_platos


# Importamos las excepciones personalizadas del Backend
# que necesitamos gestionar desde este endpoint.

from restaurante.core.exceptions import (
    ValidationError,
    DatabaseError
)


# ============================================================
# 2. CONFIGURACIÓN DEL ROUTER
# ============================================================

# Creamos un router específico para la gestión de platos.
#
# prefix:
# Todos los endpoints definidos en este archivo comenzarán
# por /platos.
#
# tags:
# Agrupa visualmente los endpoints en la documentación
# automática de Swagger.

router = APIRouter(
    prefix="/platos",
    tags=["Platos"]
)


# ============================================================
# 3. GET - CONSULTAR LA LISTA DE PLATOS
# ============================================================
#
# ENDPOINT:
# GET /platos
#
# FUNCIÓN DEL BACKEND:
# ver_platos(tipo=None, disponible=None, limit=10, offset=0)
#
# OBJETIVO:
#
# Consultar los platos registrados en la base de datos,
# permitiendo aplicar filtros y paginación.
#
# PARÁMETROS DE CONSULTA (QUERY PARAMETERS):
#
# tipo:
#     Permite filtrar los platos según su categoría.
#     Valores: entrante, principal, postre, bebida.
#     None significa que no se aplica este filtro.
#
# disponible:
#     1 = plato disponible.
#     0 = plato no disponible.
#     None = consultar independientemente de su disponibilidad.
#
# limit:
#     Número máximo de registros que se quieren recuperar.
#     Valor por defecto: 10.
#
# offset:
#     Número de registros que se quieren saltar.
#     Valor por defecto: 0.
#
# EJEMPLOS DE PETICIONES HTTP:
#
# GET /platos
# GET /platos?tipo=principal
# GET /platos?disponible=1
# GET /platos?limit=5&offset=0
# GET /platos?tipo=postre&disponible=1
#
# RESPUESTAS HTTP:
#
# 200 OK:
#     Consulta realizada correctamente.
#
# 400 Bad Request:
#     El Backend detecta parámetros no válidos.
#
# 422 Unprocessable Content:
#     FastAPI detecta parámetros con tipos incorrectos.
#
# 500 Internal Server Error:
#     Se produce un error interno de base de datos.
#
# ============================================================


# El decorador @router.get indica que esta función
# responde a una petición HTTP de tipo GET.
#
# Como el router ya tiene el prefijo "/platos",
# no necesitamos repetirlo en el decorador.

@router.get("")
def listar_platos(
    tipo: str | None = None,
    disponible: int | None = None,
    limit: int = 10,
    offset: int = 0
):
    """
    Consulta los platos registrados en el restaurante.

    Permite filtrar los resultados por tipo y disponibilidad,
    así como controlar la paginación.
    """

    try:

        # ----------------------------------------------------
        # PASO 1. RECIBIR LOS PARÁMETROS DEL CLIENTE
        # ----------------------------------------------------
        #
        # FastAPI recoge automáticamente los parámetros
        # enviados en la URL y los asigna a los argumentos
        # de esta función.
        #
        # Por ejemplo:
        #
        # GET /platos?tipo=principal&disponible=1
        #
        # tipo = "principal"
        # disponible = 1
        # limit = 10
        # offset = 0


        # ----------------------------------------------------
        # PASO 2. LLAMAR A LA FUNCIÓN DEL BACKEND
        # ----------------------------------------------------
        #
        # Pasamos los parámetros recibidos a ver_platos().
        #
        # El Backend se encarga de:
        #
        # - Validar los parámetros.
        # - Establecer la conexión con MySQL.
        # - Construir y ejecutar la consulta SQL.
        # - Recuperar los resultados.
        # - Cerrar los recursos utilizados.
        #
        # La API no necesita conocer los detalles internos
        # de la implementación de esta función.

        resultado = ver_platos(
            tipo=tipo,
            disponible=disponible,
            limit=limit,
            offset=offset
        )


        # ----------------------------------------------------
        # PASO 3. DEVOLVER EL RESULTADO AL CLIENTE
        # ----------------------------------------------------
        #
        # El Backend devuelve un diccionario de Python.
        #
        # FastAPI se encarga de convertir los datos compatibles
        # en una respuesta JSON.
        #
        # Si todo funciona correctamente, FastAPI devuelve
        # automáticamente el código HTTP 200.

        return resultado


    # --------------------------------------------------------
    # PASO 4. GESTIONAR LAS EXCEPCIONES DEL BACKEND
    # --------------------------------------------------------

    except ValidationError as e:

        # El Backend ha detectado algún parámetro no válido.
        #
        # Convertimos la excepción de Python en una
        # respuesta HTTP 400 para informar al cliente.

        raise HTTPException(
            status_code=400,
            detail=str(e)
        ) from e


    except DatabaseError as e:

        # Se ha producido un error relacionado con
        # la base de datos.
        #
        # Devolvemos un código HTTP 500.
        #
        # Por seguridad, no enviamos al cliente los detalles
        # técnicos internos de MySQL.

        raise HTTPException(
            status_code=500,
            detail="Error interno de base de datos."
        ) from e


# ============================================================
# 4. GET - CONSULTAR UN PLATO POR ID
# ============================================================
#
# Pendiente de implementación.
#
# ENDPOINT PROPUESTO:
# GET /platos/{plato_id}
#
# Utilizar las funciones disponibles en el Backend.
#
# ============================================================


# ============================================================
# 5. POST - CREAR UN PLATO
# ============================================================
#
# Pendiente de implementación.
#
# ENDPOINT PROPUESTO:
# POST /platos
#
# ============================================================


# ============================================================
# 6. PUT / PATCH - MODIFICAR UN PLATO
# ============================================================
#
# Pendiente de implementación.
#
# ENDPOINT PROPUESTO:
# PUT o PATCH /platos/{plato_id}
#
# Elegir el método HTTP según el tipo de actualización.
#
# ============================================================


# ============================================================
# 7. DELETE - ELIMINAR UN PLATO
# ============================================================
#
# Pendiente de implementación.
#
# ENDPOINT PROPUESTO:
# DELETE /platos/{plato_id}
#
# ============================================================