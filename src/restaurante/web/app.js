// ============================================================
// FRONTEND - API COMMUNICATION AND DATA MANAGEMENT
// ============================================================
//
// OBJECTIVE:
//
// Connect the restaurant web interface to the REST API
// and display the dishes retrieved from the Backend.
//
// RESPONSIBILITIES:
//
// 1. Access the HTML elements.
// 2. Read the search filters selected by the user.
// 3. Build the HTTP request.
// 4. Send the request to the API.
// 5. Process the JSON response.
// 6. Display the results dynamically.
// 7. Manage pagination.
// 8. Handle errors.
//
// COMMUNICATION FLOW:
//
// index.html
//     ↓ User interaction
// app.js
//     ↓ HTTP request
// API (FastAPI)
//     ↓ Python function
// Backend (repositories)
//     ↓ SQL
// MySQL
//
// IMPORTANT:
//
// The Frontend must not connect directly to MySQL.
// All data must be retrieved through the API.
//
// Business rules and database operations belong
// to the Backend.
//
// ============================================================


// ============================================================
// 1. API CONFIGURATION
// ============================================================
//
// The API and the Frontend are served by the same server.
//
// Therefore, we can use a relative URL instead of
// writing the complete server address.
//
// Example:
//
// /platos
//
// corresponds to:
//
// http://127.0.0.1:8000/platos
//
// ============================================================

const API_PLATOS = "/platos";

// Map each database dish ID to its local photograph.

const IMAGENES_PLATOS = {
    1: "/web/images/platos/1-ensalada.jpg",
    2: "/web/images/platos/2-patatas.jpg",
    3: "/web/images/platos/3-croquetas.jpg",
    4: "/web/images/platos/4-gazpacho.jpg",
    5: "/web/images/platos/5-hamburguesa.jpg",
    6: "/web/images/platos/6-pizza.jpg",
    7: "/web/images/platos/7-pollo.jpg",
    8: "/web/images/platos/8-pasta.jpg",
    9: "/web/images/platos/9-helado.jpg",
    10: "/web/images/platos/10-flan.jpg",
    11: "/web/images/platos/11-tarta-chocolate.jpg",
    12: "/web/images/platos/12-yogur.jpg",
    13: "/web/images/platos/13-agua.jpg",
    14: "/web/images/platos/14-coca-cola.jpg",
    15: "/web/images/platos/15-fanta.jpg",
    16: "/web/images/platos/16-zumo-naranja.jpg"
};


// ============================================================
// 2. ACCESS HTML ELEMENTS
// ============================================================
//
// document.getElementById() allows JavaScript to locate
// an HTML element using its unique id.
//
// These identifiers must match the ids defined
// in index.html.
//
// ============================================================


// Search filters.

const tipoInput = document.getElementById("tipo");

const disponibleInput = document.getElementById("disponible");

const limitInput = document.getElementById("limit");


// Buttons.

const btnConsultar = document.getElementById("btn-consultar");

const btnAnterior = document.getElementById("btn-anterior");

const btnSiguiente = document.getElementById("btn-siguiente");


// Results and messages.

const tablaPlatos = document.getElementById("tabla-platos");

const mensaje = document.getElementById("mensaje");

const totalElement = document.getElementById("total");

const paginaElement = document.getElementById("pagina");


// ============================================================
// 3. APPLICATION STATE
// ============================================================
//
// These variables store the current search conditions
// and pagination information.
//
// limit:
//     Maximum number of records per page.
//
// offset:
//     Number of records to skip.
//
// total:
//     Total number of records matching the filters.
//
// Example:
//
// Page 1: limit = 10, offset = 0
// Page 2: limit = 10, offset = 10
//
// ============================================================

let tipoActual = "";

let disponibleActual = "";

let limit = 10;

let offset = 0;

let total = 0;

let cargando = false;


// ============================================================
// 4. READ THE SEARCH FILTERS
// ============================================================
//
// Read the values selected by the user.
//
// When a new search is performed, reset offset to zero
// to display the first page of results.
//
// ============================================================

function leerFiltros() {

    tipoActual = tipoInput.value;

    disponibleActual = disponibleInput.value;

    // HTML input values are strings.
    // Number() converts the selected value into a number.

    limit = Number(limitInput.value);

    offset = 0;

}


// ============================================================
// 5. BUILD THE REQUEST URL
// ============================================================
//
// URLSearchParams allows us to build query parameters
// safely without manually concatenating strings.
//
// Example:
//
// /platos?tipo=principal&disponible=1&limit=10&offset=0
//
// Empty optional filters are not included in the request.
//
// ============================================================

function construirURL() {

    const parametros = new URLSearchParams();


    // Include the dish category only if selected.

    if (tipoActual !== "") {

        parametros.set("tipo", tipoActual);

    }


    // Include the availability filter only if selected.
    //
    // Both "0" and "1" are valid values.

    if (disponibleActual !== "") {

        parametros.set("disponible", disponibleActual);

    }


    // Pagination parameters are always included.

    parametros.set("limit", String(limit));

    parametros.set("offset", String(offset));


    return `${API_PLATOS}?${parametros.toString()}`;

}


// ============================================================
// 6. DISPLAY APPLICATION MESSAGES
// ============================================================
//
// This function displays information for the user.
//
// Examples:
//
// - Loading data.
// - Query completed successfully.
// - No records found.
// - Invalid parameters.
// - Server error.
//
// textContent displays text without interpreting it as HTML.
//
// ============================================================

function mostrarMensaje(texto, clase = "") {

    mensaje.textContent = texto;

    mensaje.className = clase;

}


// ============================================================
// 7. CREATE A TABLE CELL
// ============================================================
//
// Each dish contains several fields.
//
// We use this helper function to create a table cell
// without repeating the same instructions.
//
// document.createElement() creates a new HTML element.
//
// textContent safely inserts the value into the element.
//
// appendChild() adds the element to its parent.
//
// ============================================================

function crearCelda(fila, valor, clase = "") {

    const celda = document.createElement("td");

    celda.textContent = valor;


    if (clase !== "") {

        celda.className = clase;

    }


    fila.appendChild(celda);

}


// ============================================================
// 8. DISPLAY DISHES IN THE HTML TABLE
// ============================================================
//
// The API returns a JSON object with the following structure:
//
// {
//     "total": 16,
//     "limit": 10,
//     "offset": 0,
//     "datos": [
//         {
//             "plato_id": 1,
//             "nombre_plato": "Ensalada mixta",
//             "tipo": "entrante",
//             "precio": 3.5,
//             "disponible": 1
//         }
//     ]
// }
//
// IMPORTANT:
//
// The actual dish records are stored in resultado.datos.
//
// This function receives that array and creates
// one HTML table row for each dish.
//
// ============================================================


// Create the photograph cell for each dish.

function crearCeldaImagen(fila, plato) {

    const celda = document.createElement("td");

    const rutaImagen = IMAGENES_PLATOS[plato.plato_id];

    if (!rutaImagen) {
        celda.textContent = "Sin foto";
        fila.appendChild(celda);
        return;
    }

    const imagen = document.createElement("img");

    imagen.src = rutaImagen;
    imagen.alt = `Foto de ${plato.nombre_plato}`;
    imagen.className = "imagen-plato";
    imagen.loading = "lazy";

    // Show a fallback if the image cannot be loaded.
    imagen.addEventListener("error", function () {
        celda.textContent = "Sin foto";
    }, { once: true });

    celda.appendChild(imagen);
    fila.appendChild(celda);

}


function mostrarPlatos(platos) {

    // Remove the previous search results.

    tablaPlatos.replaceChildren();


    // Create a row for every dish received from the API.

    for (const plato of platos) {

        const fila = document.createElement("tr");

        // Dish photograph.
        crearCeldaImagen(fila, plato);

        // Dish ID.
        crearCelda(fila, plato.plato_id);


        // Dish name.

        crearCelda(fila, plato.nombre_plato);


        // Dish category.

        crearCelda(fila, plato.tipo);


        // Format the price as euros.

        const precio = Number(plato.precio).toLocaleString(
            "es-ES",
            {
                style: "currency",
                currency: "EUR"
            }
        );

        crearCelda(fila, precio);


        // Display the availability status.
        //
        // CSS controls the corresponding text color.

        if (Number(plato.disponible) === 1) {

            crearCelda(fila, "Sí", "disponible");

        } else {

            crearCelda(fila, "No", "no-disponible");

        }


        // Insert the completed row into the HTML table.

        tablaPlatos.appendChild(fila);

    }

}


// ============================================================
// 9. UPDATE PAGINATION
// ============================================================
//
// Calculate the current page and determine whether
// the Previous and Next buttons should be enabled.
//
// Math.floor():
//     Rounds a number down to the nearest integer.
//
// Math.ceil():
//     Rounds a number up to the nearest integer.
//
// ============================================================

function actualizarPaginacion() {

    totalElement.textContent = `Total: ${total} platos`;


    const paginaActual = total === 0
        ? 0
        : Math.floor(offset / limit) + 1;


    const totalPaginas = Math.ceil(total / limit);


    paginaElement.textContent =
        `Página ${paginaActual} de ${totalPaginas}`;


    // Disable Previous when we are on the first page.

    btnAnterior.disabled = cargando || offset === 0;


    // Disable Next when there are no more records.

    btnSiguiente.disabled =
        cargando || offset + limit >= total;

}


// ============================================================
// 10. SEND THE HTTP REQUEST TO THE API
// ============================================================
//
// This is the main function of the Frontend example.
//
// async:
//     Declares an asynchronous function.
//
// await:
//     Waits for an asynchronous operation to finish.
//
// fetch():
//     Sends an HTTP request to the API.
//
// response.json():
//     Converts the JSON response into a JavaScript object.
//
// IMPORTANT:
//
// fetch() does not automatically throw an error when
// the API returns HTTP 400, 404 or 500.
//
// Therefore, we must check respuesta.ok.
//
// ============================================================

async function consultarPlatos() {

    // Prevent multiple simultaneous requests.

    if (cargando) {

        return;

    }


    cargando = true;


    // Disable controls while the request is running.

    btnConsultar.disabled = true;

    tipoInput.disabled = true;

    disponibleInput.disabled = true;

    limitInput.disabled = true;

    actualizarPaginacion();


    mostrarMensaje("Cargando platos...");


    try {

        // ----------------------------------------------------
        // STEP 1. BUILD THE REQUEST URL
        // ----------------------------------------------------

        const url = construirURL();


        // ----------------------------------------------------
        // STEP 2. SEND THE HTTP REQUEST
        // ----------------------------------------------------

        const respuesta = await fetch(url, {

            method: "GET"

        });


        // ----------------------------------------------------
        // STEP 3. READ THE JSON RESPONSE
        // ----------------------------------------------------

        const resultado = await respuesta.json();


        // ----------------------------------------------------
        // STEP 4. CHECK THE HTTP STATUS CODE
        // ----------------------------------------------------

        if (!respuesta.ok) {

            // The API may return a message in detail.

            const detalle = typeof resultado.detail === "string"
                ? resultado.detail
                : `Error HTTP ${respuesta.status}`;


            throw new Error(detalle);

        }


        // ----------------------------------------------------
        // STEP 5. UPDATE THE APPLICATION STATE
        // ----------------------------------------------------

        total = resultado.total;


        // ----------------------------------------------------
        // STEP 6. DISPLAY THE RESULTS
        // ----------------------------------------------------

        mostrarPlatos(resultado.datos);


        if (resultado.datos.length === 0) {

            mostrarMensaje("No se encontraron platos.");

        } else {

            mostrarMensaje("Consulta realizada correctamente.", "exito");

        }

    } catch (error) {

        // ----------------------------------------------------
        // STEP 7. HANDLE ERRORS
        // ----------------------------------------------------
        //
        // Possible errors:
        //
        // - Invalid search parameters.
        // - API unavailable.
        // - Database error.
        // - Network connection error.
        //
        // Display a readable message to the user.
        //
        // console.error() also helps developers investigate
        // the problem using the browser developer tools.
        //
        // ----------------------------------------------------

        console.error(error);


        mostrarMensaje(`Error: ${error.message}`, "error");


        // Clear previous results to avoid displaying
        // outdated information after a failed request.

        tablaPlatos.replaceChildren();

        total = 0;

        offset = 0;


    } finally {

        // ----------------------------------------------------
        // STEP 8. RESTORE THE INTERFACE
        // ----------------------------------------------------
        //
        // finally is executed whether the request
        // succeeds or fails.
        //
        // ----------------------------------------------------

        cargando = false;

        btnConsultar.disabled = false;

        tipoInput.disabled = false;

        disponibleInput.disabled = false;

        limitInput.disabled = false;

        actualizarPaginacion();

    }

}


// ============================================================
// 11. SEARCH BUTTON EVENT
// ============================================================
//
// addEventListener() allows JavaScript to execute
// a function when the user interacts with an element.
//
// When the user clicks Consultar:
//
// 1. Read the selected filters.
// 2. Reset pagination.
// 3. Send a new HTTP request.
//
// ============================================================

btnConsultar.addEventListener("click", function () {

    leerFiltros();

    consultarPlatos();

});


// ============================================================
// 12. PREVIOUS PAGE EVENT
// ============================================================
//
// Reduce offset by the number of records per page.
//
// Math.max() prevents offset from becoming negative.
//
// ============================================================

btnAnterior.addEventListener("click", function () {

    if (!cargando && offset > 0) {

        offset = Math.max(0, offset - limit);

        consultarPlatos();

    }

});


// ============================================================
// 13. NEXT PAGE EVENT
// ============================================================
//
// Increase offset to retrieve the next page,
// but only if more records are available.
//
// ============================================================

btnSiguiente.addEventListener("click", function () {

    if (!cargando && offset + limit < total) {

        offset = offset + limit;

        consultarPlatos();

    }

});


// ============================================================
// 14. INITIAL PAGE LOAD
// ============================================================
//
// Execute the first query automatically when app.js
// is loaded by the browser.
//
// The user does not need to click Consultar
// to see the initial list of dishes.
//
// ============================================================

leerFiltros();

consultarPlatos();


// ============================================================
// 15. FUTURE FUNCTIONALITIES - TODO
// ============================================================
//
// Use this file as a reference to implement:
//
// 1. Menu consultation.
// 2. Customer login.
// 3. Employee login.
// 4. Menu selection and shopping cart.
// 5. Order creation.
// 6. Payment management.
// 7. Order status consultation.
// 8. Employee order management.
// 9. Administrative functionalities.
// 10. Daily cash register closing.
//
// Coordinate with the API developer before implementing
// functionalities that require new endpoints.
//
// Do not invent API routes or change the data contract
// without communicating with the other team members.
//
// Authentication and authorization will be integrated
// when the corresponding Backend and API modules are ready.
//
// ============================================================