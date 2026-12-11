const SUPABASE_URL = "https://ewjpqmjheohnzzybpshk.supabase.co";
const SUPABASE_KEY = "sb_publishable_wDCAqHFH7FcU0Jl6SlF9HQ_Pws13cKK";

const supabaseClient = supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

window.supabaseClient = supabaseClient;

// ======================================================
// SIN VUELTAS MARK 1.1 - MULTIOFICIO
// ======================================================

const CATEGORIAS = {
  "Electricista": "electricistas-count",
  "Plomero": "plomeros-count",
  "Aire acondicionado": "aires-count",
  "Herrero": "herreros-count",
  "Pintor": "pintores-count",
  "Jardinero": "jardineros-count",
  "Seguridad electrónica": "seguridad-count",
  "Reparaciones del hogar": "reparaciones-count",
  "Otro": "otros-count"
};

const escapar = valor => String(valor ?? "")
  .replaceAll("&", "&amp;")
  .replaceAll("<", "&lt;")
  .replaceAll(">", "&gt;")
  .replaceAll('"', "&quot;")
  .replaceAll("'", "&#39;");

let cargandoDisponibilidad = false;

// ======================================================
// DISPONIBILIDAD REAL DESDE SUPABASE
// ======================================================

async function cargarDisponibilidad() {

  if (cargandoDisponibilidad) return;

  cargandoDisponibilidad = true;

  const texto = document.getElementById(
    "availability-text"
  );

  try {

    const { data, error } = await supabaseClient
      .rpc("disponibilidad_publica_v2");

    if (error) throw error;

    if (!data) {
      throw new Error("Respuesta vacía");
    }

    const total = Number(data.total ?? 0);

    if (texto) {
      texto.textContent = total === 1
        ? "1 profesional disponible ahora"
        : `${total} profesionales disponibles ahora`;
    }

    // CONTADORES POR OFICIO

    const conteos = data.por_oficio || {};

    Object.entries(CATEGORIAS).forEach(
      ([oficio, elementoId]) => {

        const elemento =
          document.getElementById(elementoId);

        if (elemento) {
          elemento.textContent =
            Number(conteos[oficio] ?? 0);
        }

      }
    );

    // TARJETAS PROFESIONALES

    mostrarProfesionales(
      data.profesionales || []
    );

  } catch (error) {

    console.error(
      "Error de disponibilidad:",
      error
    );

    if (texto) {
      texto.textContent =
        "No se pudo cargar la disponibilidad";
    }

    Object.values(CATEGORIAS).forEach(id => {

      const elemento =
        document.getElementById(id);

      if (elemento) {
        elemento.textContent = "—";
      }

    });

    const contenedor = document.getElementById(
      "professionals-container"
    );

    if (contenedor) {
      contenedor.textContent =
        "No pudimos cargar los profesionales.";
    }

  } finally {

    cargandoDisponibilidad = false;

  }

}

// ======================================================
// TARJETAS MULTIOFICIO
// ======================================================

function mostrarProfesionales(profesionales) {

  const contenedor = document.getElementById(
    "professionals-container"
  );

  if (!contenedor) return;

  contenedor.innerHTML = "";

  if (!profesionales.length) {

    contenedor.textContent =
      "No hay profesionales disponibles en este momento.";

    return;

  }

  profesionales.forEach(profesional => {

    const tarjeta =
      document.createElement("article");

    tarjeta.className = "professional-card";

    const oficios = Array.isArray(
      profesional.oficios
    )
      ? profesional.oficios.join(" · ")
      : "";

    tarjeta.innerHTML = `

      <div class="professional-top">

        <div class="professional-avatar">
          👤
        </div>

        <div class="professional-info">

          <h3>
            ${escapar(profesional.nombre)}
          </h3>

          <p>
            ${escapar(oficios)}
          </p>

        </div>

        <span class="available-badge">
          ● DISPONIBLE
        </span>

      </div>

      <div class="professional-details">

        <span>
          📍 ${escapar(profesional.localidad)}
        </span>

        <span>
          📡 Hasta ${escapar(profesional.radio_km)} km
        </span>

      </div>

      <button
        class="profile-button"
        type="button"
      >
        Solicitar servicio
      </button>

    `;

    tarjeta.querySelector(
      ".profile-button"
    ).addEventListener("click", () => {

      const formulario =
        document.getElementById(
          "solicitud-form"
        );

      if (formulario) {

        formulario.scrollIntoView({
          behavior: "smooth",
          block: "center"
        });

        document.getElementById(
          "solicitud-servicio"
        )?.focus();

      }

    });

    contenedor.appendChild(tarjeta);

  });

}

// ======================================================
// CARGA INICIAL Y ACTUALIZACIÓN AUTOMÁTICA
// ======================================================

cargarDisponibilidad();

setInterval(
  cargarDisponibilidad,
  30000
);
