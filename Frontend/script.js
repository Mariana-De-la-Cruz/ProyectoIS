function showDashboard() {
    document.getElementById("loginScreen").classList.add("d-none");
    document.getElementById("dashboard").classList.remove("d-none");

    // Oculta todas las secciones del contenido al inicio
    const sections = document.querySelectorAll(
    "#inicio, #embarques, #recibos, #cuenta, #catalogo, #usuarios, #producto"
  );
  sections.forEach((sec) => sec.classList.add("d-none"));
}

function showSection(sectionId) {
  const sections = document.querySelectorAll(
    "#inicio, #embarques, #recibos, #cuenta, #catalogo, #usuarios,#producto"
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
<<<<<<< HEAD
  localStorage.clear();
  document.getElementById("dashboard").classList.add("d-none");
  document.getElementById("loginScreen").classList.remove("d-none");
=======
    const confirmar = confirm("¿Seguro que deseas cerrar sesión?");
  
  if (confirmar) {
    localStorage.removeItem("rol");
    document.getElementById("dashboard").classList.add("d-none");
    document.getElementById("loginScreen").classList.remove("d-none");
    alert("Sesión cerrada correctamente.");
  }
>>>>>>> 53ea443a564a500af65877d7b162038d27e3aa2a
}

// Inicio de sesión
const URL = "http://localhost:3000/login";
//Guardar quien hizo el inicio de sesion ya sea usuario o admin

var Sesion_Persona = "";
var rol_Persona ="";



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
Sesion_Persona = respuesta.id;
rol_Persona = respuesta.rol;
       // Guarda el rol temporalmente en el navegador
      localStorage.setItem("Sesion_Persona", respuesta.id);
      localStorage.setItem("rol_Persona", respuesta.rol);

      // Muestra el dashboard
      showDashboard();

      // Aplica visibilidad según el rol
      mostrarModulosPorRol(respuesta.rol);
      
  document.getElementById("UsuariosActivos").classList.add("d-none");

      // Mostrar seccion inicial
      showSection("inicio");
cargarUsuarioCuenta();
      // Cargar usuarios solo si es admin
      if (respuesta.rol === "admin") {
      cargarUsuarios();
      document.getElementById("UsuariosActivos").classList.remove("d-none");
      cargarvehiculos();

      cargarProductosSelect();
      cargarVehiculosSelect();
      cargarembarques();

      cargarrecibos();
      cargarEmbarqueSelect();

      cargarProductos();
      
      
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
//cargar usuario en la pagina de mi cuenta
function cargarUsuarioCuenta(){
  fetch(URL_USUARIOS)
    .then(res => res.json())
    .then(usuario => {
      for (let index = 0; index < usuario.length; index++) {
        if (usuario[index].id == Sesion_Persona) {
          document.getElementById("nombreUsuario").textContent = usuario[index].nombre;
      document.getElementById("correoUsuario").textContent = usuario[index].correo;
      break;
        } 
      }
    })
    .catch(err => console.error("Error al cargar tus datos:", err));
}

function editarUsuario_cuenta(){
  const id = Sesion_Persona;
  const nombre =document.getElementById("nombreUsuario").textContent;
  const correo = document.getElementById("correoUsuario").textContent;

  const nuevoNombre = prompt("Nuevo nombre:", nombre);
  const nuevoCorreo = prompt("Nuevo correo:", correo);

      if (nuevoNombre && nuevoCorreo) {
        fetch(`${URL_USUARIOS}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre: nuevoNombre, correo: nuevoCorreo , rol: rol_Persona})
        })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarUsuarioCuenta();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
}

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
            <button class="btn btn-warning btn-sm btn-editar-usuario" data-id="${usuario.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar-usuario" data-id="${usuario.id}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      document.getElementById("contadorUsuarios").textContent = data.length;

      agregarEventosBotones();
    })
    .catch(err => console.error("Error al cargar usuarios:", err));
}

function agregarEventosBotones() {
  // Editar usuario
  document.querySelectorAll(".btn-editar-usuario").forEach(btn => {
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
  document.querySelectorAll(".btn-eliminar-usuario").forEach(btn => {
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

//----------------------------------------------------------------------------------------------------------------------------------

// Agrega nueva fila a la tabla de catalogo_vehiculo
function agregarFilaVehiculo(id, tipo_carro, medidas, capacidad) {
  const tabla = document
    .getElementById("tablaVehiculos")
    .querySelector("tbody");

  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td>${id}</td>
    <td>${tipo_carro}</td>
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
            <button class="btn btn-warning btn-sm btn-editar-vehiculos" data-id="${vehiculo.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar-vehiculos" data-id="${vehiculo.id}">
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
  document.querySelectorAll(".btn-editar-vehiculos").forEach(btn => {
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
            cargarVehiculosSelect();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
    });
  });

   // Eliminar vehiculo
  document.querySelectorAll(".btn-eliminar-vehiculos").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;

      if (confirm("¿Seguro que deseas eliminar este vehiculo?")) {
        fetch(`${URL_VEHICULOS}/${id}`, { method: "DELETE" })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarvehiculos();
            cargarVehiculosSelect();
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
     if (respuesta.mensaje === "Datos guardados correctamente.") {
      // Si el backend devuelve el ID, úsalo. Si no, puedes generarlo temporalmente.
        const id = respuesta.id || generarIdTemporal();
        cargarvehiculos();
        agregarFilaVehiculo(id, TIPO_Vehiculo, medidas, capacidad);
        cargarVehiculosSelect();
        document.getElementById("catalogo").reset();
        alert("vehiculo registrado correctamente");
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al ingresar el vehiculo', err));
}

//----------------------------------------------------------------------------------------------------------------------------------



// Agrega nueva fila a la tabla de Producto
function agregarFilaProducto(identificador, nombre_producto, cantidad, peso,Sesion_Persona) {
  const tabla = document
    .getElementById("tablaProductos")
    .querySelector("tbody");

  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td>${identificador}</td>
    <td>${nombre_producto}</td>
    <td>${cantidad}</td>
    <td>${peso}</td>
    <td>${Sesion_Persona}</td>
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

let contador_catalogo_producto=1;
const URL_CATALOGO_PRODUCTO = "http://localhost:3000/producto_ingresar";
const URL_PRODUCTO = "http://localhost:3000/producto";

// Carga usuarios registrados en la tabla
function cargarProductos() {
  fetch(URL_PRODUCTO)
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#tablaProductos tbody");
      tbody.innerHTML = ""; // limpiar tabla

      data.forEach(producto => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>U${String(producto.identificador).padStart(3, "0")}</td>
          <td>${producto.nombre_producto}</td>
          <td>${producto.cantidad}</td>
          <td>${producto.peso}</td>
          <td>${producto.administrador_id}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-editar-producto" data-id="${producto.identificador}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar-producto" data-id="${producto.identificador}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });

      agregarEventosBotones_producto();
    })
    .catch(err => console.error("Error al cargar producto:", err));
}

function agregarEventosBotones_producto() {
  // Editar producto 
  document.querySelectorAll(".btn-editar-producto").forEach(btn => {
    btn.addEventListener("click", e => {
      const identificador = e.target.closest("button").dataset.id;
      const fila = e.target.closest("tr");
      const nombre_producto = fila.children[1].innerText;
      const cantidad = fila.children[2].innerText;
      const peso = fila.children[3].innerText;
      const administrador_id = fila.children[4].innerText;


      const nuevo_nombre_producto = prompt("Nuevo nombre_producto:", nombre_producto);
      const nuevas_cantidad = prompt("Nuevas cantidad:", cantidad);
      const nueva_peso = prompt("Nueva peso:", peso);
      const nueva_administrador_id = prompt("Nueva administrador_id:", administrador_id);

      if (nuevo_nombre_producto && nuevas_cantidad && nueva_peso && nueva_administrador_id ) {
        fetch(`${URL_PRODUCTO}/${identificador}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nombre_producto: nuevo_nombre_producto, cantidad: nuevas_cantidad, peso: nueva_peso,administrador_id : nueva_administrador_id })
        })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarProductos();
            cargarProductosSelect();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
    });
  });

   // Eliminar producto
  document.querySelectorAll(".btn-eliminar-producto").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;

      if (confirm("¿Seguro que deseas eliminar este producto?")) {
        fetch(`${URL_PRODUCTO}/${id}`, { method: "DELETE" })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarProductos();
            cargarProductosSelect();
          })
          .catch(err => console.error("Error al eliminar:", err));
      }
    });
  });
}




function producto_ingresar(){
  const nombre_producto = document.getElementById("NombreProducto").value;
  const cantidad = document.getElementById("CantidadProducto").value;
  const peso = document.getElementById("PesoProducto").value;

  fetch(URL_CATALOGO_PRODUCTO,{
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({nombre_producto, cantidad,peso,Sesion_Persona})
  })
  .then (res => res.json())
  .then (respuesta => {
     if (respuesta.mensaje === "Datos guardados correctamente.") {
      // Si el backend devuelve el ID, úsalo. Si no, puedes generarlo temporalmente.
        const identificador = respuesta.identificador || generarIdTemporal();
        cargarProductos();
        agregarFilaProducto(identificador, nombre_producto, cantidad, peso,Sesion_Persona);
        cargarProductosSelect();
        document.getElementById("catalogo").reset();
        alert("vehiculo registrado correctamente");
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al ingresar el vehiculo', err));
}




//----------------------------------------------------------------------------------------------------------------------------------
// Agrega nueva fila a la tabla de embarque
function agregarFilaEmbarques(id, cliente, vehiculo, destino,fecha_salida,fecha_llegada,estado,Sesion_Persona) {
  const tabla = document
    .getElementById("tablaVehiculos")
    .querySelector("tbody");

  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td>${id}</td>
    <td>${cliente}</td>
    <td>${vehiculo}</td>
    <td>${destino}</td>
    <td>${fecha_salida}</td>
    <td>${fecha_llegada}</td>
    <td><span class="badge bg-warning"> ${estado} </span></td>
    <td>${Sesion_Persona}</td>
    <td>
      <button class="btn btn-warning btn-sm editar"><i class="bi bi-pencil"></i></button>
      <button class="btn btn-danger btn-sm eliminar"><i class="bi bi-trash"></i></button>
    </td>
  `;

  tabla.appendChild(fila);
}

let contador_catalogo_embarques=1;
const URL_CATALOGO_EMBARQUES = "http://localhost:3000/embarque_ingresar";
const URL_EMBARQUES = "http://localhost:3000/embarque";
const URL_EMBARQUES_vehiculo = "http://localhost:3000/embarques_llaves_vehiculo";
const URL_EMBARQUES_PRODUCTOS = "http://localhost:3000/embarques_llaves_Producto";

// Carga embarques registrados en la tabla
function cargarembarques() {
  fetch(URL_EMBARQUES)
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#TablaEmbarques tbody");
      tbody.innerHTML = ""; // limpiar tabla

      data.forEach(embarque => {
        //formato para fecha
         const fechaSalida = new Date(embarque.fecha_salida).toLocaleString("es-MX", {
          timeZone: "America/Mexico_City"
        });
        const fechaLlegada = new Date(embarque.fecha_llegada).toLocaleString("es-MX", {
          timeZone: "America/Mexico_City"
        });

        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>U${String(embarque.id).padStart(3, "0")}</td>
          <td>${embarque.nombre_cliente}</td>
          <td>${embarque.vehiculo}</td>
          <td>${embarque.destino}</td>
          <td>${embarque.fecha_salida}</td>
          <td>${embarque.fecha_llegada}</td>
          <td><span class="badge bg-warning"> ${embarque.estado}</span></td>
          <td>${embarque.administrador_id}</td>
          <td>${embarque.producto_id}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-editar-embarque" data-id="${embarque.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar-embarque" data-id="${embarque.id}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      document.getElementById("contadorEmbarques").textContent = data.length;

      agregarEventosBotones_embarque();
    })
    .catch(err => console.error("Error al cargar el embarque:", err));
}

function agregarEventosBotones_embarque() {
  // Editar embarque
  document.querySelectorAll(".btn-editar-embarque").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      const fila = e.target.closest("tr");
      const cliente = fila.children[1].innerText;
      const vehiculo = fila.children[2].innerText;
      const destino = fila.children[3].innerText;
      const fecha_salida = fila.children[4].innerText;
      const fecha_llegada = fila.children[5].innerText;
      const estado = fila.children[6].innerText;
      const administrador_id = fila.children[7].innerText;
      const producto_id = fila.children[8].innerText;

      const nuevo_cliente = prompt("Nuevo cliente:", cliente);
      const nueva_vehiculo = prompt("Nuevas vehiculo:", vehiculo);
      const nueva_destino = prompt("Nueva destino:",destino );
      const nueva_fecha_salida = prompt("Nueva fecha_salida:",fecha_salida );
      const nueva_fecha_llegada = prompt("Nueva fecha_llegada:",fecha_llegada );
      const nueva_estado = prompt("Nueva estado:",estado );
      const nueva_administracion_id = prompt("Nueva edicion:",administrador_id );
      const nuevo_producto_id = prompt("Nuevo producto:",producto_id);

      const fechaSalidaSQL = nueva_fecha_salida.split("T")[0];
      const fechaLlegadaSQL = nueva_fecha_llegada.split("T")[0];

      if (nuevo_cliente && nueva_vehiculo && nueva_destino && nueva_fecha_salida && nueva_fecha_llegada && nueva_estado && nueva_administracion_id  && nuevo_producto_id) {
        fetch(`${URL_EMBARQUES}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ cliente: nuevo_cliente, vehiculo: nueva_vehiculo, destino: nueva_destino, fecha_salida: fechaSalidaSQL, fecha_llegada:fechaLlegadaSQL, estado:nueva_estado,administrador_id: nueva_administracion_id , producto:nuevo_producto_id})
        })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarembarques();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
    });
  });

   // Eliminar embarque
  document.querySelectorAll(".btn-eliminar-embarque").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      if (confirm("¿Seguro que deseas eliminar este embarque?")) {
        fetch(`${URL_EMBARQUES}/${id}`, { method: "DELETE" })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarembarques();
            cargarEmbarqueSelect();
          })
          .catch(err => console.error("Error al eliminar:", err));
      }
    });
  });
}




function embarque_ingresar(){
  const destino = document.getElementById("destino").value;
  const nombre_cliente = document.getElementById("nombre_cliente").value;
  const fecha_salida_1 = document.getElementById("fecha_salida").value;
  const fecha_llegada_1 = document.getElementById("fecha_llegada").value;
  const vehiculo = document.getElementById("vehiculoSeleccion").value;
  const producto_id = document.getElementById("ProductoSeleccion").value;
  const estado = document.getElementById("estado").value;

<<<<<<< HEAD

  const salidaSQL = new Date(fecha_salida_1).toISOString().split("T")[0];
  const llegadaSQL = new Date(fecha_llegada_1).toISOString().split("T")[0];
=======
  const salidaSQL = fecha_salida;
  const llegadaSQL = fecha_llegada;
>>>>>>> 53ea443a564a500af65877d7b162038d27e3aa2a

  fetch(URL_CATALOGO_EMBARQUES,{
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({estado,destino, nombre_cliente,fecha_salida:salidaSQL ,fecha_llegada:llegadaSQL,vehiculo,producto_id,Sesion_Persona})
  })
  .then (res => res.json())
  .then (respuesta => {
     if (respuesta.mensaje === "Datos guardados correctamente.") {
      // Si el backend devuelve el ID, úsalo. Si no, puedes generarlo temporalmente.
        const id = respuesta.id || generarIdTemporal();
        cargarembarques();
        agregarFilaEmbarques(id,estado, destino, nombre_cliente, fecha_salida,fecha_llegada,vehiculo,Sesion_Persona, producto_id);
        document.getElementById("embarques").reset();
        alert("embarque registrado correctamente");
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al ingresar el embarque', err));
}

function cargarVehiculosSelect() {
  fetch(URL_EMBARQUES_vehiculo)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("vehiculoSeleccion");
      select.innerHTML = ""; // limpia opciones previas

      data.forEach(v => {
        const option = document.createElement("option");
        option.value = v.id; // ID será la llave foránea
        option.textContent = v.tipo_carro;
        select.appendChild(option);
      });
    })
    .catch(err => console.error("Error al cargar vehículos:", err));
}

function cargarProductosSelect() {
  fetch(URL_EMBARQUES_PRODUCTOS)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("ProductoSeleccion");
      select.innerHTML = ""; // limpia opciones previas

      const defaultOption = document.createElement("option");
      defaultOption.textContent = "Seleccionar producto";
      defaultOption.value = "";
      select.appendChild(defaultOption);

      data.forEach(v => {
        const option = document.createElement("option");
        //option.value = v.id; // ID será la llave foránea
        option.value = v.identificador;
        option.textContent = v.nombre_producto;
        select.appendChild(option);
      });
    })
    .catch(err => console.error("Error al cargar productos:", err));
}

//-------------------------------------------------------------------------------------------------------------------

// Agrega nueva fila a la tabla de Recibos
function agregarFilaRecibo(id, fecha, monto, embarque_id ) {
  const tabla = document
    .getElementById("TablaRecibos")
    .querySelector("tbody");

  const fila = document.createElement("tr");

  fila.innerHTML = `
    <td>${id}</td>
    <td>${fecha}</td>
    <td>${monto}</td>
    <td>${embarque_id}</td>
    <td>
      <button class="btn btn-warning btn-sm editar"><i class="bi bi-pencil"></i></button>
      <button class="btn btn-danger btn-sm eliminar"><i class="bi bi-trash"></i></button>
    </td>
  `;

  tabla.appendChild(fila);
}

let contador_recibos=1;
const URL_CATALOGO_RECIBO = "http://localhost:3000/recibo_ingresar";
const URL_RECIBO = "http://localhost:3000/recibo";
const URL_RECIBO_EMBARQUES = "http://localhost:3000/recibo_llaves_embarque";

// Carga usuarios registrados en la tabla
function cargarrecibos() {
  fetch(URL_RECIBO)
    .then(res => res.json())
    .then(data => {
      const tbody = document.querySelector("#TablaRecibos tbody");
      tbody.innerHTML = ""; // limpiar tabla

      data.forEach(RECIBO => {
        const tr = document.createElement("tr");
        tr.innerHTML = `
          <td>R${String(RECIBO.id).padStart(3, "0")}</td>
          <td>${RECIBO.fecha}</td>
          <td>${RECIBO.monto}</td>
          <td>${RECIBO.embarque_id}</td>
          <td>
            <button class="btn btn-warning btn-sm btn-editar-recibo" data-id="${RECIBO.id}">
              <i class="bi bi-pencil"></i>
            </button>
            <button class="btn btn-danger btn-sm btn-eliminar-recibo" data-id="${RECIBO.id}">
              <i class="bi bi-trash"></i>
            </button>
          </td>
        `;
        tbody.appendChild(tr);
      });
      document.getElementById("contadorRecibos").textContent = data.length;

      agregarEventosBotones_recibo();
    })
    .catch(err => console.error("Error al cargar el recibo:", err));
}

function agregarEventosBotones_recibo() {
  // Editar recibos
  document.querySelectorAll(".btn-editar-recibo").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      const fila = e.target.closest("tr");
      const fecha = fila.children[1].innerText;
      const monto = fila.children[2].innerText;
      const embarque_id = fila.children[3].innerText;

      const nueva_fecha = prompt("Nueva fecha:", fecha);
      const nueva_monto = prompt("Nuevo monto:", monto);
      const nuevo_embarque_id = prompt("Nuevo embarque:",embarque_id );
     


      if (nueva_fecha && nueva_monto && nuevo_embarque_id ) {
        const fechaSQL = new Date(nueva_fecha).toISOString().split("T")[0];
        fetch(`${URL_RECIBO}/${id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ fecha: fechaSQL, monto: nueva_monto, embarque_id: nuevo_embarque_id})
        })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarrecibos();
          })
          .catch(err => console.error("Error al actualizar:", err));
      }
    });
  });

   // Eliminar recibo
  document.querySelectorAll(".btn-eliminar-recibo").forEach(btn => {
    btn.addEventListener("click", e => {
      const id = e.target.closest("button").dataset.id;
      if (confirm("¿Seguro que deseas eliminar este recibo?")) {
        fetch(`${URL_RECIBO}/${id}`, { method: "DELETE" })
          .then(res => res.json())
          .then(data => {
            alert(data.mensaje);
            cargarrecibos();
          })
          .catch(err => console.error("Error al eliminar:", err));
      }
    });
  });
}



//ingresar un nuevo recibo
function recibo_ingresar(){
  const embarque_id = document.getElementById("EmbarqueSeleccion").value;
  const monto = document.getElementById("MontoRecibos").value;
  const fecha = document.getElementById("fechaRecibos").value;

<<<<<<< HEAD
  const FechaSQL = new Date(fecha).toISOString().split("T")[0];
  console.log(FechaSQL);
=======
  //const FechaSQL = new Date(fecha).toISOString().split("T")[0];
  const fechaSQL = fecha.includes("T") ? fecha.split("T")[0] : fecha;

  console.log("Datos que se enviarán:", {
    fecha: fechaSQL,
    monto,
    embarque_id
  });
>>>>>>> 53ea443a564a500af65877d7b162038d27e3aa2a

  fetch(URL_CATALOGO_RECIBO,{
    method: "POST",
    headers: {"Content-Type": "application/json"},
    body: JSON.stringify({fecha:fechaSQL,monto, embarque_id: parseInt(embarque_id)})
  })
  .then (res => res.json())
  .then (respuesta => {
     if (respuesta.id) {
      // Si el backend devuelve el ID, úsalo. Si no, puedes generarlo temporalmente.
        const id = respuesta.id;
        cargarrecibos();
        agregarFilaRecibo(id,fecha, monto, embarque_id);
        console.log("Respuesta del backend:", respuesta);
        alert("recibo registrado correctamente");
    } else {
      alert(respuesta.mensaje);
    }
  })
  .catch(err => console.error('Hubo un problema al ingresar el recibo', err));
}

//cargar los embarques en la tabla
function cargarEmbarqueSelect() {
  fetch(URL_RECIBO_EMBARQUES)
    .then(res => res.json())
    .then(data => {
      const select = document.getElementById("EmbarqueSeleccion");
      select.innerHTML = ""; // limpia opciones previas

      data.forEach(v => {
        const option = document.createElement("option");
        option.value = v.id; // ID será la llave foránea
        option.textContent = v.nombre_cliente;
        select.appendChild(option);
      });
    })
    .catch(err => console.error("Error al cargar recibos:", err));
}

// Ejecutar la función automáticamente al cargar la página
document.addEventListener("DOMContentLoaded", () => {
<<<<<<< HEAD
  const sesion = localStorage.getItem("Sesion_Persona");
  if (!sesion) {
    // Si no hay sesión guardada, redirige al login
    document.getElementById("dashboard").classList.add("d-none");
    document.getElementById("loginScreen").classList.remove("d-none");
    
  } else {
    // Si hay sesión, carga el resto del sistema
    // Muestra el dashboard
Sesion_Persona = localStorage.getItem("Sesion_Persona");
rol_Persona = localStorage.getItem("rol_Persona");

      showDashboard();

      // Mostrar seccion inicial
      showSection("inicio");

cargarUsuarioCuenta();
      // Cargar usuarios solo si es admin
      if (localStorage.getItem("rol_Persona") === "admin") {
      cargarUsuarios();

      cargarvehiculos();

      cargarProductosSelect();
      cargarVehiculosSelect();
      cargarembarques();

      cargarrecibos();
      cargarEmbarqueSelect();

      cargarProductos();   
  }
  }
=======
  console.log("Página lista");
>>>>>>> 53ea443a564a500af65877d7b162038d27e3aa2a
});