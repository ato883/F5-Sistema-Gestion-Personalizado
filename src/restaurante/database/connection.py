
"""
Módulo de conexión con la base de datos MySQL.

Responsabilidades:
- Obtener la configuración de conexión.
- Crear conexiones con MySQL.
- Propagar los errores de conexión al módulo que la utiliza.
"""

import mysql.connector


from restaurante.core.config import settings


def get_connection():
    """
    Crea y devuelve una conexión con MySQL.

    Raises:
        mysql.connector.Error:
            Si no se puede establecer la conexión.
    """
    return mysql.connector.connect(
        host=settings.DB_HOST,
        port=settings.DB_PORT,
        user=settings.DB_USER,
        password=settings.DB_PASSWORD,
        database=settings.DB_NAME
    )

