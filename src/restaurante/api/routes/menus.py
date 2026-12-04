
from fastapi import APIRouter, HTTPException

# Reuse the existing Backend function.
from restaurante.repositories import ver_menus

# Import Backend exceptions.
from restaurante.core.exceptions import (
    ValidationError,
    DatabaseError
)

# Create the menus router.
router = APIRouter(
    prefix="/menus",
    tags=["Menus"]
)


@router.get("")
def listar_menus(
    menu_activo: int | None = None,
    limit: int = 10,
    offset: int = 0
):
    """
    Retrieve restaurant menus.

    Optional filters:
        menu_activo: 1 = active, 0 = inactive
        limit: maximum number of results
        offset: number of results to skip
    """

    try:
        # Call the existing Backend function.
        resultado = ver_menus(
            menu_activo=menu_activo,
            limit=limit,
            offset=offset
        )

        # Return the result as JSON.
        return resultado

    except ValidationError as e:

        raise HTTPException(
            status_code=400,
            detail=str(e)
        ) from e

    except DatabaseError as e:

        raise HTTPException(
            status_code=500,
            detail="Internal database error."
        ) from e
