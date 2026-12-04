
// ======================================================
// RESTAURANT MENUS - FRONTEND JAVASCRIPT
// ======================================================
//
// Responsibilities:
// 1. Read the selected filters.
// 2. Build the API request.
// 3. Retrieve menus from FastAPI.
// 4. Generate menu cards dynamically.
// 5. Display availability and prices.
// 6. Handle pagination and errors.
//
// ======================================================


// 1. API CONFIGURATION

const API_MENUS = "/menus";

// Sample food photographs for each menu.
// The menu ID comes from our MySQL database.

const MENU_IMAGES = {
    1: {
        url: "https://images.unsplash.com/photo-1777502371931-d1c137fa9f44?auto=format&fit=crop&w=1000&q=80",
        alt: "Classic burger meal",
        credit: "Martin Baron",
        source: "https://unsplash.com/photos/a-meal-and-drink-on-a-checkered-outdoor-table-RyBFLzpBZdk"
    },
    2: {
        url: "https://images.unsplash.com/photo-1772494048070-9fd1d7aa3fde?auto=format&fit=crop&w=1000&q=80",
        alt: "Italian pizza, pasta and salad",
        credit: "Brelyn Bashrum",
        source: "https://unsplash.com/photos/a-table-set-with-pizza-pasta-and-salad-qbO_7qoc6Nk"
    },
    3: {
        url: "https://images.unsplash.com/photo-1758157835975-1cb4947750df?auto=format&fit=crop&w=1000&q=80",
        alt: "Steak with fries and salad",
        credit: "NHATHUY DUONG",
        source: "https://unsplash.com/photos/steak-with-french-fries-and-side-salad-Xr-fw_QXWwM"
    },
    4: {
        url: "https://images.unsplash.com/photo-1770164678216-560f59ac7ea7?auto=format&fit=crop&w=1000&q=80",
        alt: "Chicken pasta and salad",
        credit: "Yuri Lima",
        source: "https://unsplash.com/photos/a-plate-of-fried-chicken-pasta-and-salad-wkqAKky_7io"
    },
    5: {
        url: "https://images.unsplash.com/photo-1784902540709-082442918309?auto=format&fit=crop&w=1000&q=80",
        alt: "Chicken with rice and vegetables",
        credit: "Zayed Ahmed Zadu",
        source: "https://unsplash.com/photos/a-plate-with-rice-mixed-vegetables-and-creamy-chicken-ITh60nlLTFk"
    },
    6: {
        url: "https://images.unsplash.com/photo-1772729440931-e8efd3adc748?auto=format&fit=crop&w=1000&q=80",
        alt: "Chicken and vegetable fried rice",
        credit: "Mohammad Fahim",
        source: "https://unsplash.com/photos/fried-rice-with-chicken-and-vegetables-on-plate-gpkRa3elzrI"
    }
};


// 2. ACCESS HTML ELEMENTS

const menuActivoInput = document.getElementById("menu-activo");
const limitInput = document.getElementById("limit-menus");

const btnConsultar = document.getElementById("btn-consultar-menus");
const btnAnterior = document.getElementById("btn-anterior-menus");
const btnSiguiente = document.getElementById("btn-siguiente-menus");

const tarjetasMenus = document.getElementById("tarjetas-menus");
const mensaje = document.getElementById("mensaje-menus");
const totalElement = document.getElementById("total-menus");
const paginaElement = document.getElementById("pagina-menus");


// 3. APPLICATION STATE

let menuActivoActual = "";
let limit = 6;
let offset = 0;
let total = 0;
let cargando = false;


// 4. READ SEARCH FILTERS

function leerFiltros() {

    menuActivoActual = menuActivoInput.value;

    limit = Number(limitInput.value);

    // Every new search starts from page one.
    offset = 0;

}


// 5. BUILD API REQUEST URL

function construirURL() {

    const parametros = new URLSearchParams();

    // Add availability filter only when selected.
    // 0 and 1 are both valid values.

    if (menuActivoActual !== "") {

        parametros.set("menu_activo", menuActivoActual);

    }

    parametros.set("limit", String(limit));
    parametros.set("offset", String(offset));

    return `${API_MENUS}?${parametros.toString()}`;

}


// 6. DISPLAY MESSAGES

function mostrarMensaje(texto, clase = "") {

    mensaje.textContent = texto;
    mensaje.className = clase;

}


// 7. FORMAT PRICE AS EUROS

function formatearPrecio(precio) {

    return Number(precio).toLocaleString("es-ES", {
        style: "currency",
        currency: "EUR"
    });

}


// 8. CREATE A MENU COMPONENT

function crearComponente(etiqueta, plato) {

    const componente = document.createElement("div");
    componente.className = "menu-component";

    const label = document.createElement("span");
    label.className = "component-label";
    label.textContent = etiqueta;

    const nombre = document.createElement("span");
    nombre.className = "component-name";

    nombre.textContent = plato.nombre_plato;

    // Display whether the dish is available.

    if (Number(plato.disponible) !== 1) {

        nombre.textContent += " (No disponible)";
        nombre.classList.add("no-disponible");

    }

    componente.appendChild(label);
    componente.appendChild(nombre);

    return componente;

}


// 9. CREATE ONE MENU CARD

function crearTarjetaMenu(menu) {

    // Main card.

    const tarjeta = document.createElement("article");
    tarjeta.className = "menu-card";


    // Get the photograph matching this menu ID.
    const imagenMenu = MENU_IMAGES[menu.menu_id];

    if (imagenMenu) {

        const imagen = document.createElement("img");

        imagen.className = "menu-card-image";
        imagen.src = imagenMenu.url;
        imagen.alt = imagenMenu.alt;
        imagen.loading = "lazy";

        // Hide the image if the external source fails.
        imagen.addEventListener("error", function () {
            imagen.hidden = true;
        });

        tarjeta.appendChild(imagen);

        // Add photographer attribution.
        const credito = document.createElement("a");

        credito.className = "menu-image-credit";
        credito.href = imagenMenu.source;
        credito.target = "_blank";
        credito.rel = "noopener noreferrer";
        credito.textContent = `Foto: ${imagenMenu.credit} / Unsplash`;

        tarjeta.appendChild(credito);
    }

    // Card header.

    const cabecera = document.createElement("div");
    cabecera.className = "menu-card-header";


    // Menu name.

    const titulo = document.createElement("h3");
    titulo.textContent = menu.nombre_menu;


    // Menu price.

    const precio = document.createElement("p");
    precio.className = "menu-price";
    precio.textContent = formatearPrecio(menu.menu_precio);


    // Active/inactive status.

    const estado = document.createElement("span");
    estado.className = "menu-status-badge";

    if (Number(menu.menu_activo) === 1) {

        estado.textContent = "Activo";
        estado.classList.add("active");

    } else {

        estado.textContent = "Inactivo";
        estado.classList.add("inactive");

    }


    cabecera.appendChild(titulo);
    cabecera.appendChild(precio);
    cabecera.appendChild(estado);


    // Card body.

    const cuerpo = document.createElement("div");
    cuerpo.className = "menu-card-body";


    // Four components received from the API.

    cuerpo.appendChild(
        crearComponente("Entrante", menu.entrante)
    );

    cuerpo.appendChild(
        crearComponente("Principal", menu.principal)
    );

    cuerpo.appendChild(
        crearComponente("Postre", menu.postre)
    );

    cuerpo.appendChild(
        crearComponente("Bebida", menu.bebida)
    );


    tarjeta.appendChild(cabecera);
    tarjeta.appendChild(cuerpo);

    return tarjeta;

}


// 10. DISPLAY ALL MENUS

function mostrarMenus(menus) {

    // Remove previous cards.

    tarjetasMenus.replaceChildren();

    // Display an empty message when no menus exist.

    if (menus.length === 0) {

        const vacio = document.createElement("p");

        vacio.textContent = "No se encontraron menús.";

        tarjetasMenus.appendChild(vacio);

        return;

    }

    // Generate one card for every menu.

    for (const menu of menus) {

        const tarjeta = crearTarjetaMenu(menu);

        tarjetasMenus.appendChild(tarjeta);

    }

}


// 11. UPDATE PAGINATION

function actualizarPaginacion() {

    totalElement.textContent = `Total: ${total} menús`;

    const paginaActual = total === 0
        ? 0
        : Math.floor(offset / limit) + 1;

    const totalPaginas = Math.ceil(total / limit);

    paginaElement.textContent =
        `Página ${paginaActual} de ${totalPaginas}`;

    btnAnterior.disabled =
        cargando || offset === 0;

    btnSiguiente.disabled =
        cargando || offset + limit >= total;

}


// 12. CONSULT MENUS FROM FASTAPI

async function consultarMenus() {

    // Prevent simultaneous requests.

    if (cargando) {
        return;
    }

    cargando = true;

    btnConsultar.disabled = true;
    menuActivoInput.disabled = true;
    limitInput.disabled = true;

    actualizarPaginacion();

    mostrarMensaje("Cargando menús...");


    try {

        // STEP 1: Build URL.

        const url = construirURL();

        console.log("API request:", url);


        // STEP 2: Send HTTP request.

        const respuesta = await fetch(url, {
            method: "GET"
        });


        // STEP 3: Read JSON response.

        const resultado = await respuesta.json();


        // STEP 4: Check HTTP status.

        if (!respuesta.ok) {

            const detalle = typeof resultado.detail === "string"
                ? resultado.detail
                : `Error HTTP ${respuesta.status}`;

            throw new Error(detalle);

        }


        // STEP 5: Validate the response structure.

        if (
            !Array.isArray(resultado.datos) ||
            typeof resultado.total !== "number"
        ) {

            throw new Error("Respuesta de API no válida.");

        }


        // STEP 6: Update application state.

        total = resultado.total;


        // STEP 7: Generate menu cards.

        mostrarMenus(resultado.datos);


        // STEP 8: Display result message.

        if (resultado.datos.length === 0) {

            mostrarMensaje("No se encontraron menús.");

        } else {

            mostrarMensaje(
                "Menús consultados correctamente.",
                "exito"
            );

        }

    } catch (error) {

        console.error("Menus API error:", error);

        mostrarMensaje(`Error: ${error.message}`, "error");

        tarjetasMenus.replaceChildren();

        total = 0;
        offset = 0;

    } finally {

        // Restore the interface.

        cargando = false;

        btnConsultar.disabled = false;
        menuActivoInput.disabled = false;
        limitInput.disabled = false;

        actualizarPaginacion();

    }

}


// 13. SEARCH BUTTON EVENT

btnConsultar.addEventListener("click", function () {

    leerFiltros();

    consultarMenus();

});


// 14. PREVIOUS PAGE EVENT

btnAnterior.addEventListener("click", function () {

    if (!cargando && offset > 0) {

        offset = Math.max(0, offset - limit);

        consultarMenus();

    }

});


// 15. NEXT PAGE EVENT

btnSiguiente.addEventListener("click", function () {

    if (!cargando && offset + limit < total) {

        offset += limit;

        consultarMenus();

    }

});


// 16. INITIAL PAGE LOAD

leerFiltros();

consultarMenus();
