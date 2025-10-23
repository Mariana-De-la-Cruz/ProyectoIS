function showDashboard() {
    document.getElementById("loginScreen").classList.add("d-none");
    document.getElementById("dashboard").classList.remove("d-none");

    // Oculta todas las secciones del contenido al inicio
    const sections = document.querySelectorAll(
    "#inicio, #embarques, #recibos, #cuenta, #catalogo, #usuarios"
  );
  sections.forEach((sec) => sec.classList.add("d-none"));
}

function showSection(sectionId) {
  const sections = document.querySelectorAll(
    "#inicio, #embarques, #recibos, #cuenta, #catalogo, #usuarios"
  );

  sections.forEach((sec) => sec.classList.add("d-none"));
  document.getElementById(sectionId).classList.remove("d-none");
}

// Validar el acceso a modulos dependiendo del rol del usuario
function mostrarModulosPorRol(rol) {
  const menuCatalogo = document.querySelector('a[onclick*="catalogo"]');
  const menuUsuarios = document.querySelector('a[onclick*="usuarios"]');

  if (rol === "admin") {
    menuCatalogo.style.display = "block";
    menuUsuarios.style.display = "block";
  } else {
    /*menuCatalogo.style.display = "none";*/
    menuUsuarios.style.display = "none";
  }
}

function logout() {
  localStorage.removeItem("rol");
  document.getElementById("dashboard").classList.add("d-none");
  document.getElementById("loginScreen").classList.remove("d-none");
}

// Inicio de sesión
const URL = "http://localhost:3000/login"

function login(){
  const correo = document.getElementById("correoLog").value;
  const contrasena = document.getElementById("contrasenaLog").value;

  fetch(URL,{
    method: 'POST',
    headers: {'Content-Type': 'application/json'},
    body: JSON.stringify({correo, contrasena})
  })
  .then (res => res.json())
  .then (respuesta => {
     if (respuesta.mensaje === "Inicio de sesión exitoso") {
       // Guarda el rol temporalmente en el navegador
      localStorage.setItem("rol", respuesta.rol);

      // Muestra el dashboard
      showDashboard();

      // Aplica visibilidad según el rol
      mostrarModulosPorRol(respuesta.rol);

      // Mostrar seccion inicial
      showSection("inicio");

      // Cargar usuarios solo si es admin
      if (respuesta.rol === "admin") {
      cargarUsuarios();
      cargarvehiculos()

  }
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al iniciar sesión', err));
}

const URL_REGISTRO = "http://localhost:3000/registro";

// Registro de nuevo usuarios
function agregarUsuario() {

  const nombre = document.getElementById("nombre").value;
  const correo = document.getElementById("correo").value;
  const contrasena = document.getElementById("contrasena").value;
  const rol = document.getElementById("rol").value;

  fetch(URL_REGISTRO, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nombre, correo, contrasena, rol })
  })
    .then(res => res.json())
    .then(data => {
      if (data.mensaje === "Usuario registrado correctamente") {
        // Si el backend devuelve el ID, úsalo. Si no, puedes generarlo temporalmente.
        const id = data.id || generarIdTemporal();
        cargarUsuarios();
        agregarFilaUsuario(id, nombre, correo, rol);
        document.getElementById("usuarios").reset();
        alert("Usuario registrado correctamente");
      } else {
        alert(data.mensaje);
      }
    })
    .catch(err => console.error("Error al registrar usuario:", err));
}

// Agrega nueva fila a la tabla de usuarios
function agregarFilaUsuario(id, nombre, correo, rol) {
  const tabla = document
    .getElementById("tablaUsuarios")
    .querySelector("tbody");

  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td>${id}</td>
    <td>${nombre}</td>
    <td>${correo}</td>
    <td>${rol}</td>
    <td>
      <button class="btn btn-warning btn-sm editar"><i class="bi bi-pencil"></i></button>
      <button class="btn btn-danger btn-sm eliminar"><i class="bi bi-trash"></i></button>
    </td>
  `;

  // Botón de editar
  /*fila.querySelector(".editar").addEventListener("click", () => {
    editarUsuario(id, nombre, correo, rol);
  });

  // Botón de eliminar
  fila.querySelector(".eliminar").addEventListener("click", () => {
    eliminarUsuario(id);
  });*/

  tabla.appendChild(fila);
}

// Genera un ID temporal (solo visual)
let contadorUsuarios = 1;
function generarIdTemporal() {
  return "U" + String(contadorUsuarios++).padStart(3, "0");
}

// Carga usuarios autometicamente al abrir modulo
const URL_USUARIOS = "http://localhost:3000/usuarios";

// Carga usuarios registrados en la tabla
function cargarUsuarios() {
  fetch(URL_USUARIOS)
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#tablaUsuarios tbody");
      tbody.innerHTML = ""; // limpiar tabla

      data.forEach(usuario => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>U${String(usuario.id).padStart(3, "0")}</td>
          <td>${usuario.nombre}</td>
          <td>${usuario.correo}</td>
          <td>${usuario.rol}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-editar" data-id="${usuario.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar" data-id="${usuario.id}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      agregarEventosBotones();
    })
    .catch(err => console.error("Error al cargar usuarios:", err));
}

function agregarEventosBotones() {
  // Editar usuario
  document.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      const fila = e.target.closest("tr");
      const nombre = fila.children[1].innerText;
      const correo = fila.children[2].innerText;
      const rol = fila.children[3].innerText;

      const nuevoNombre = prompt("Nuevo nombre:", nombre);
      const nuevoCorreo = prompt("Nuevo correo:", correo);
      const nuevoRol = prompt("Nuevo rol (admin/usuario):", rol);

      if (nuevoNombre && nuevoCorreo && nuevoRol) {
        fetch(`${URL_USUARIOS}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre: nuevoNombre, correo: nuevoCorreo, rol: nuevoRol })
        })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarUsuarios();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
    });
  });

    // Eliminar usuario
  document.querySelectorAll(".btn-eliminar").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      if (confirm("¿Seguro que deseas eliminar este usuario?")) {
        fetch(`${URL_USUARIOS}/${id}`, { method: "DELETE" })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarUsuarios();
          })
          .catch(err => console.error("Error al eliminar:", err));
      }
    });
  });
}

// Mostrar el módulo de gestión de usuarios
function mostrarModuloUsuarios() {
  document.getElementById("dashboard").classList.add("d-none");
  document.getElementById("usuarios").classList.remove("d-none");
  cargarUsuarios();
}



// Agrega nueva fila a la tabla de catalogo_vehiculo
function agregarFilaVehiculo(id, tipo, medidas, capacidad) {
  const tabla = document
    .getElementById("tablaVehiculos")
    .querySelector("tbody");

  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td>${id}</td>
    <td>${tipo}</td>
    <td>${medidas}</td>
    <td>${capacidad}</td>
    <td>
      <button class="btn btn-warning btn-sm editar"><i class="bi bi-pencil"></i></button>
      <button class="btn btn-danger btn-sm eliminar"><i class="bi bi-trash"></i></button>
    </td>
  `;

  // Botón de editar
  /*fila.querySelector(".editar").addEventListener("click", () => {
    editarUsuario(id, nombre, correo, rol);
  });

  // Botón de eliminar
  fila.querySelector(".eliminar").addEventListener("click", () => {
    eliminarUsuario(id);
  });*/

  tabla.appendChild(fila);
}

let contador_catalogo_vehiculos=1;
const URL_CATALOGO_VEHICULOS = "http://localhost:3000/catalogo_V";
const URL_VEHICULOS = "http://localhost:3000/vehiculos";

// Carga usuarios registrados en la tabla
function cargarvehiculos() {
  fetch(URL_VEHICULOS)
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#tablaVehiculos tbody");
      tbody.innerHTML = ""; // limpiar tabla

      data.forEach(vehiculo => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>U${String(vehiculo.id).padStart(3, "0")}</td>
          <td>${vehiculo.tipo_carro}</td>
          <td>${vehiculo.medidas}</td>
          <td>${vehiculo.capacidad_carga}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-editar" data-id="${vehiculo.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar" data-id="${vehiculo.id}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      agregarEventosBotones_vehiculo();
    })
    .catch(err => console.error("Error al cargar vehiculo:", err));
}

function agregarEventosBotones_vehiculo() {
  // Editar vehiculo
  document.querySelectorAll(".btn-editar").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      const fila = e.target.closest("tr");
      const TIPO_Vehiculo = fila.children[1].innerText;
      const medidas = fila.children[2].innerText;
      const capacidad_carga = fila.children[3].innerText;

      const nuevo_tipo = prompt("Nuevo tipo:", TIPO_Vehiculo);
      const nuevas_medidas = prompt("Nuevas medidas:", medidas);
      const nueva_capacidad = prompt("Nueva capacidad:", capacidad_carga);

      if (nuevo_tipo && nuevas_medidas && nueva_capacidad) {
        fetch(`${URL_VEHICULOS}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ TIPO_Vehiculo: nuevo_tipo, medidas: nuevas_medidas, capacidad_carga: nueva_capacidad })
        })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarvehiculos();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
    });
  });

   // Eliminar vehiculo
  document.querySelectorAll(".btn-eliminar").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      if (confirm("¿Seguro que deseas eliminar este vehiculo?")) {
        fetch(`${URL_VEHICULOS}/${id}`, { method: "DELETE" })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarvehiculos();
          })
          .catch(err => console.error("Error al eliminar:", err));
      }
    });
  });
}




function catalago_V_ingresar(){
  const TIPO_Vehiculo = document.getElementById("tipo_vehiculo").value;
  const medidas = document.getElementById("medidas_vehiculo").value;
  const capacidad = document.getElementById("capacidad_vehiculo").value;

  fetch(URL_CATALOGO_VEHICULOS,{
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({TIPO_Vehiculo, medidas,capacidad})
  })
  .then (res => res.json())
  .then (respuesta => {
     if (respuesta.mensaje === "Vehiculo registrado correctamente") {
      // Si el backend devuelve el ID, úsalo. Si no, puedes generarlo temporalmente.
        const id = respuesta.id || generarIdTemporal();
        cargarvehiculos();
        agregarFilaVehiculo(id, TIPO_Vehiculo, medidas, capacidad);
        document.getElementById("catalogo").reset();
        alert("vehiculo registrado correctamente");
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al ingresar el vehiculo', err));
}




// Ejecutar la función automáticamente al cargar la página
document.addEventListener("DOMContentLoaded", registroU);