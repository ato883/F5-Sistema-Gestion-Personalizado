
"""
Módulo de conexión con la base de datos MySQL.

Responsabilidades:
- Obtener la configuración de conexión.
- Crear conexiones con MySQL.
- Gestionar errores de conexión.
"""

import mysql.connector
from mysql.connector import Error

from restaurante.config import settings


def get_connection():
    """
    Crea y devuelve una conexión con MySQL.

    Returns:
        mysql.connector.connection.MySQLConnection:
            Conexión activa con la base de datos.

    Raises:
        ConnectionError: Si no se puede conectar con MySQL.
    """

    try:
        connection = mysql.connector.connect(
            host=settings.DB_HOST,
            port=settings.DB_PORT,
            user=settings.DB_USER,
            password=settings.DB_PASSWORD,
            database=settings.DB_NAME
        )

        if connection.is_connected():
            return connection

        raise ConnectionError(
            "No se ha podido establecer la conexión con MySQL"
        )

    except Error as error:
        raise ConnectionError(
            f"Error conectando con MySQL: {error}"
        ) from error
