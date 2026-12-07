// ===== Pantalla 1: Mis citas (paciente trabajador) =====

// Asistente IA simulado: relaciona palabras clave con una especialidad
const reglasIA = [
  { palabras: ["estomago", "estómago", "digestion", "digestión", "nausea", "náusea"], especialidad: "Gastroenterología", explicacion: "Estómago y digestión" },
  { palabras: ["pecho", "corazon", "corazón", "presion", "presión"], especialidad: "Cardiología", explicacion: "Corazón y presión arterial" },
  { palabras: ["rodilla", "espalda", "hueso", "golpe"], especialidad: "Traumatología", explicacion: "Huesos, músculos y golpes" },
  { palabras: ["piel", "mancha", "picazon", "picazón"], especialidad: "Dermatología", explicacion: "Piel, manchas y alergias en la piel" }
];

const btnOrientar = document.querySelector("#btnOrientar");

if (btnOrientar) {
  const inputSintomas = document.querySelector("#sintomas");
  const resultadoIA = document.querySelector("#resultadoIA");
  const especialidad = document.querySelector("#especialidad");
  const explicacion = document.querySelector("#explicacion");
  const selectEspecialidad = document.querySelector("#selectEspecialidad");

  btnOrientar.addEventListener("click", function () {
    const texto = inputSintomas.value.toLowerCase();
    if (texto.trim() === "") {
      inputSintomas.focus();
      return;
    }

    // estado de carga para que el usuario sepa que el sistema trabaja
    btnOrientar.textContent = "Pensando...";
    btnOrientar.disabled = true;

    setTimeout(function () {
      // por defecto se sugiere medicina general
      let sugerencia = { especialidad: "Medicina general", explicacion: "Un médico revisa tu caso y te deriva si hace falta" };

      reglasIA.forEach(function (regla) {
        regla.palabras.forEach(function (palabra) {
          if (texto.includes(palabra)) {
            sugerencia = regla;
          }
        });
      });

      especialidad.textContent = sugerencia.especialidad;
      explicacion.textContent = sugerencia.explicacion;
      actualizarEspecialidadCitas(sugerencia.especialidad);

      resultadoIA.classList.remove("oculto");
      btnOrientar.textContent = "Orientarme";
      btnOrientar.disabled = false;
    }, 1000);
  });

  // El usuario mantiene el control: puede cambiar la sugerencia de la IA
  document.querySelector("#btnCambiar").addEventListener("click", function () {
    selectEspecialidad.classList.remove("oculto");
  });

  selectEspecialidad.addEventListener("change", function () {
    if (selectEspecialidad.value !== "") {
      especialidad.textContent = selectEspecialidad.value;
      explicacion.textContent = "Elegido por ti";
      actualizarEspecialidadCitas(selectEspecialidad.value);
    }
  });

  // Ayuda humana cuando el usuario la necesita
  document.querySelector("#btnPersona").addEventListener("click", function () {
    document.querySelector("#mensajePersona").classList.remove("oculto");
  });
}

// Cambia la especialidad que muestran las tarjetas de cita
function actualizarEspecialidadCitas(nombre) {
  const etiquetas = document.querySelectorAll(".especialidad-cita");
  etiquetas.forEach(function (etiqueta) {
    etiqueta.textContent = nombre;
  });
}

// Filtros por franja horaria
const pastillas = document.querySelectorAll(".pastilla");

pastillas.forEach(function (pastilla) {
  pastilla.addEventListener("click", function () {
    pastillas.forEach(function (p) {
      p.classList.remove("activa");
    });
    pastilla.classList.add("activa");

    const franja = pastilla.dataset.franja;
    document.querySelectorAll(".cita").forEach(function (cita) {
      if (franja === "todas" || cita.dataset.franja === franja) {
        cita.classList.remove("oculto");
      } else {
        cita.classList.add("oculto");
      }
    });
  });
});

// Reservar: se bloquea el boton para evitar registros dobles y se confirma
document.querySelectorAll(".btn-reservar").forEach(function (boton) {
  boton.addEventListener("click", function () {
    boton.disabled = true;
    boton.textContent = "Registrando...";

    setTimeout(function () {
      const cita = boton.closest(".cita");
      const medico = cita.querySelector("h3").textContent;
      const horario = cita.querySelectorAll("p")[1].textContent;
      const codigo = "RP-" + Math.floor(1000 + Math.random() * 9000);

      document.querySelector("#textoConfirmacion").textContent = medico + " · " + horario;
      document.querySelector("#codigoCita").textContent = codigo;

      const confirmacion = document.querySelector("#confirmacion");
      confirmacion.classList.remove("oculto");
      confirmacion.scrollIntoView({ behavior: "smooth" });

      boton.textContent = "Reservado";
    }, 1200);
  });
});

// ===== Pantalla 2: Mi familia =====

const datosFamilia = {
  sofia: {
    nombre: "Sofía",
    cita: "Pediatría · Lunes 15/12 · 4:00 pm · Sede San Isidro",
    requisitos: ["DNI de Sofía", "Carnet del seguro", "Orden médica", "Cartilla de vacunas", "Llegar 20 min antes"],
    indicaciones: "Paracetamol 5 ml cada 8 horas por 3 días. Mucho líquido y reposo."
  },
  mateo: {
    nombre: "Mateo",
    cita: "Odontología · Jueves 18/12 · 10:00 am · Sede Miraflores",
    requisitos: ["DNI de Mateo", "Carnet del seguro", "Llegar 15 min antes"],
    indicaciones: "Cepillarse 3 veces al día. Evitar dulces antes de la cita."
  },
  rosa: {
    nombre: "Abuela Rosa",
    cita: "Cardiología · Viernes 19/12 · 9:00 am · Sede San Isidro",
    requisitos: ["DNI de Rosa", "Carnet del seguro", "Resultados de análisis", "Ayuno de 8 horas", "Lista de medicinas que toma"],
    indicaciones: "Losartán 50 mg cada mañana. Controlar la presión dos veces por semana."
  }
};

const listaRequisitos = document.querySelector("#listaRequisitos");

if (listaRequisitos) {
  const perfiles = document.querySelectorAll(".perfil[data-perfil]");

  perfiles.forEach(function (perfil) {
    perfil.addEventListener("click", function () {
      perfiles.forEach(function (p) {
        p.classList.remove("activo");
      });
      perfil.classList.add("activo");
      mostrarFamiliar(perfil.dataset.perfil);
    });
  });

  document.querySelector("#btnCompartir").addEventListener("click", function () {
    const enlace = "https://ricardopalmacontigo.pe/indicaciones/" + Date.now();
    // el portapapeles puede fallar en algunos navegadores, por eso try/catch
    try {
      navigator.clipboard.writeText(enlace);
    } catch (error) {
      console.log("No se pudo copiar el enlace");
    }
    document.querySelector("#mensajeCompartir").classList.remove("oculto");
  });

  mostrarFamiliar("sofia");
}

// Muestra la cita, el checklist y las indicaciones del familiar elegido
function mostrarFamiliar(clave) {
  const familiar = datosFamilia[clave];

  document.querySelector("#tituloCita").textContent = "Próxima cita de " + familiar.nombre;
  document.querySelector("#detalleCita").textContent = familiar.cita;
  document.querySelector("#indicaciones").textContent = familiar.indicaciones;
  document.querySelector("#mensajeCompartir").classList.add("oculto");

  listaRequisitos.innerHTML = "";
  familiar.requisitos.forEach(function (requisito) {
    const item = document.createElement("li");
    item.innerHTML = '<label><input type="checkbox"> ' + requisito + "</label>";
    item.querySelector("input").addEventListener("change", actualizarAvance);
    listaRequisitos.appendChild(item);
  });

  actualizarAvance();
}

// Visibilidad del estado: cuantos requisitos estan listos
function actualizarAvance() {
  const casillas = listaRequisitos.querySelectorAll("input");
  const marcadas = listaRequisitos.querySelectorAll("input:checked");

  document.querySelector("#contador").textContent = marcadas.length;
  document.querySelector("#total").textContent = casillas.length;
  document.querySelector("#barraAvance").style.width = (marcadas.length / casillas.length) * 100 + "%";
}

// ===== Pantalla 3: Modo facil (adulto mayor) =====

const btnEscuchar = document.querySelector("#btnEscuchar");

if (btnEscuchar) {
  // Lectura en voz alta con la API del navegador
  btnEscuchar.addEventListener("click", function () {
    const texto = "Buenos días, Don Jorge. Hoy a las 8 de la mañana debe tomar una pastilla de Losartán.";
    if ("speechSynthesis" in window) {
      const voz = new SpeechSynthesisUtterance(texto);
      voz.lang = "es-PE";
      voz.rate = 0.9;
      window.speechSynthesis.speak(voz);
    }
  });

  document.querySelector("#btnTomada").addEventListener("click", function () {
    document.querySelector("#mensajeTomada").classList.remove("oculto");
  });

  document.querySelector("#btnLlamar").addEventListener("click", function () {
    document.querySelector("#mensajeLlamar").classList.remove("oculto");
  });

  document.querySelector(".boton-ayuda").addEventListener("click", function (e) {
    e.preventDefault();
    document.querySelector("#mensajeLlamar").classList.remove("oculto");
  });
}
