function showDashboard() {
  document.getElementById("loginScreen").classList.add("d-none");
  document.getElementById("dashboard").classList.remove("d-none");
}

function showSection(section) {
  const sections = ["inicio", "embarques", "recibos", "cuenta", "catalogo", "usuarios"];
  sections.forEach(id => document.getElementById(id).classList.add("d-none"));
  document.getElementById(section).classList.remove("d-none");
}

function logout() {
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
      showDashboard();
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al iniciar sesión', err));
}

// Registro de nuevo usuarios
async function registroU() {
  const form = document.getElementById("formRegistro");

  // Evita errores si el formulario no existe
  if (!form) return;

  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const nombre = document.getElementById("nombre").value.trim();
    const correo = document.getElementById("correo").value.trim();
    const contrasena = document.getElementById("contrasena").value.trim();
    const rol = document.getElementById("rol").value;

    const datos = { nombre, correo, contrasena, rol };

    try {
      const respuesta = await fetch("http://localhost:8000/registro", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(datos),
      });

      const resultado = await respuesta.json();
      alert(resultado.mensaje || "Usuario registrado correctamente");

      // Limpia el formulario
      form.reset();
    } catch (error) {
      console.error("Error al registrar:", error);
      alert("No se pudo registrar el usuario");
    }
  });
}

function embarque_ingresar(){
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
      showDashboard();
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al iniciar sesión', err));
}



// Ejecutar la función automáticamente al cargar la página
document.addEventListener("DOMContentLoaded", registroU);