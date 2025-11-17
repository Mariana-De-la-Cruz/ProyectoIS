const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const bodyParser = require("body-parser");
require('dotenv').config({ path: './Backend/.env' });
const cors = require("cors");
const session = require("express-session");

const app = express();
app.use(express.json());
app.use(cors(
  {
  origin: "http://127.0.0.1:5500", // para que funcione el incio de sesion 
  credentials: true
}
));

// Configuración de sesión
app.use(session({
  secret: "id de sesion",
  resave: false,
  saveUninitialized: true,
  cookie: { secure: false } // poner true si usas HTTPS
}));

// Conexión a la base de datos
const db = mysql.createConnection({
  host: process.env.HOST,
  user: process.env.USER,
  password: process.env.PASSWORD,
  database: process.env.DATABASE,
  port: process.env.DB_PORT || 3307
});

db.connect(err => {
  if (err) throw err;
  console.log("Conectado a MySQL");
});

//Iniciar sesión (LOGIN)
app.post("/login", async (req, res) => {
  try {
    const { correo, contrasena } = req.body;

    if (!correo || !contrasena) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "SELECT * FROM ADMINISTRADOR_USUARIO WHERE correo_electronico = ?";
    db.query(sql, [correo], async (err, results) => {
      if (err) return res.status(500).json({ mensaje: "Error en la base de datos" });

      if (results.length === 0) {
        return res.status(401).json({ mensaje: "Correo no registrado" });
      }

      const user = results[0];
      const match = await bcrypt.compare(contrasena, user.contrasena);


      if (match) {
        res.json({ mensaje: "Inicio de sesión exitoso", 
          usuario: user.nombre,
          rol: user.rol,
          id: user.identificador
        });
      } else {
        res.status(401).json({ mensaje: "Contraseña incorrecta" });
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

//Registrar un nuevo usuario
app.post("/registro", async (req, res) => {
  const { nombre, correo, contrasena, rol } = req.body;
  
  //Validar que los datos estén presentes
  if (!nombre || !correo || !contrasena || !rol) {
    return res.status(400).json({ mensaje: "Faltan datos obligatorios" });
  }

  try {
    const hash = await bcrypt.hash(contrasena, 10);

    const sql = "INSERT INTO ADMINISTRADOR_USUARIO (nombre, correo_electronico, contrasena, rol) VALUES (?, ?, ?, ?)";
    db.query(sql, [nombre, correo, hash, rol], (err, result) => {
      if (err) {
        console.error(err);
        return res.status(500).json({ mensaje: "Error al registrar usuario" });
      }
      res.json({ mensaje: "Usuario registrado correctamente" });
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

// Obtener todos los usuarios registrados
app.get("/usuarios", (req, res) => {
  const sql = "SELECT identificador AS id, nombre, correo_electronico AS correo, rol FROM ADMINISTRADOR_USUARIO";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al obtener los usuarios" });
    }
    res.json(results);
  });
});

// Eliminar usuarios
app.delete("/usuarios/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM ADMINISTRADOR_USUARIO WHERE identificador = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al eliminar usuario" });
    }
    res.json({ mensaje: "Usuario eliminado correctamente" });
  });
});

// Editar usuarios
app.patch("/usuarios/:id", (req, res) => {
  const { id } = req.params;
  const { nombre, correo, rol, password } = req.body;

  const campos = [];
  const valores = [];

  if (nombre) {
    campos.push("nombre = ?");
    valores.push(nombre);
  }
  if (correo) {
    campos.push("correo_electronico = ?");
    valores.push(correo);
  }
  if (rol) {
    campos.push("rol = ?");
    valores.push(rol);
  }

    if (password && password.trim() !== "") {
    const hashed = bcrypt.hashSync(password, 10);
    campos.push("contrasena = ?");
    valores.push(hashed);
  }

  if (campos.length === 0) {
    return res.status(400).json({ mensaje: "No hay campos para actualizar" });
  }

  const sql = `UPDATE ADMINISTRADOR_USUARIO SET ${campos.join(", ")} WHERE identificador = ?`;
  valores.push(id);

  db.query(sql, valores, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al actualizar usuario" });
    }
    res.json({ mensaje: "Usuario actualizado correctamente" });
  });
});

//--------------------------------------------------------------------------------------------------------------

//ingresar los embarques
app.post("/embarque_ingresar", async (req, res) => {
  try {
    const { estado,destino,nombre_cliente,fecha_salida,fecha_llegada,vehiculo,Sesion_Persona, producto_id} = req.body;


    if (!estado || !destino || !nombre_cliente || !vehiculo || !fecha_salida || !fecha_llegada || !Sesion_Persona || !producto_id) {

      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = `
      INSERT INTO embarque (estado, destino, nombre_cliente, fecha_salida, fecha_llegada, vehiculo, administrador_id, producto_id)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    `;

    db.query(sql, [estado,destino,nombre_cliente,fecha_salida,fecha_llegada,vehiculo,Sesion_Persona,producto_id], async (err, results) => {
      if (err) {
            console.error('Error al insertar datos:', err);
            return res.status(500).json({ mensaje: 'Error al guardar los datos en la base de datos.' });
        }

        res.json({ mensaje: 'Datos guardados correctamente.', id: results.insertId });
      
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

// Obtener todos los embarques registrados
app.get("/embarque", (req, res) => {
  const sql = "SELECT id,estado, destino, nombre_cliente,DATE_FORMAT(fecha_salida, '%Y-%m-%d') AS fecha_salida,DATE_FORMAT(fecha_llegada, '%Y-%m-%d') AS fecha_llegada, vehiculo, administrador_id, producto_id FROM embarque";
  //const sql = "SELECT id,estado, destino, nombre_cliente,fecha_salida,fecha_llegada, vehiculo, administrador_id, producto_id FROM embarque";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al obtener los embarques" });
    }
    res.json(results);
  });
});


// Eliminar usuarios
app.delete("/embarque/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM embarque WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al eliminar el embarques" });
    }
    res.json({ mensaje: "embarque eliminado correctamente" });
  });
});

// Editar embarque
app.patch("/embarque/:id", (req, res) => {
  const { id } = req.params;
  const { estado, destino, cliente ,fecha_salida,fecha_llegada, vehiculo, administrador_id, producto_id } = req.body;

  const campos = [];
  const valores = [];

  if (estado) {
    campos.push("estado = ?");
    valores.push(estado);
  }
  
  if (destino) {
    campos.push("destino = ?");
    valores.push(destino);
  }

  if (cliente) {
    campos.push("nombre_cliente = ?");
    valores.push(cliente);
  }
   if (fecha_salida) {
    campos.push("fecha_salida = ?");
    valores.push(fecha_salida);
  }

   if (fecha_llegada) {
    campos.push("fecha_llegada = ?");
    valores.push(fecha_llegada);
  }
  
   if (vehiculo) {
    campos.push("vehiculo = ?");
    valores.push(vehiculo);
  }

   if (administrador_id) {
    campos.push("administrador_id = ?");
    valores.push(administrador_id);
  }
  
   if (producto_id) {
    campos.push("producto_id = ?");
    valores.push(producto_id);
  }

  if (campos.length === 0) {
    return res.status(400).json({ mensaje: "No hay campos para actualizar" });
  }

  const sql = `UPDATE embarque SET ${campos.join(", ")} WHERE id = ?`;
  valores.push(id);

  db.query(sql, valores, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al actualizar el embarque" });
    }
    res.json({ mensaje: "embarque actualizado correctamente" });
  });
});

app.get("/embarques_llaves_vehiculo", (req, res) => {
  const sql = "SELECT id, tipo_carro FROM CATALOGO_VEHICULOS";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error al obtener los vehículos:", err);
      return res.status(500).json({ mensaje: "Error al cargar los vehículos" });
    }
    res.json(results);
  });
});

app.get("/embarques_llaves_Producto", (req, res) => {
  const sql = "SELECT identificador, nombre_producto FROM producto";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error al obtener los prodcutos:", err);
      return res.status(500).json({ mensaje: "Error al cargar los prodcutos" });
    }
    res.json(results);
  });
});

//----------------------------------------------------------------------------------------

app.post("/producto_ingresar", async (req, res) => {
  try {
    const { nombre_producto, cantidad, peso, Sesion_Persona } = req.body;

    if (!nombre_producto || !cantidad || !peso || !Sesion_Persona ) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "INSERT INTO producto (nombre_producto, cantidad, peso, administrador_id) VALUES (?, ?, ?, ?)";
    db.query(sql, [nombre_producto,cantidad,peso,Sesion_Persona], async (err, results) => {
      if (err) {
            console.error('Error al insertar datos:', err);
            return res.status(500).json({ mensaje: 'Error al guardar los datos en la base de datos.' });
        }

        res.json({ mensaje: 'Datos guardados correctamente.', id: results.insertId });
      
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

// Obtener todos los producto registrados
app.get("/producto", (req, res) => {
  const sql = "SELECT identificador,nombre_producto, cantidad,peso, administrador_id FROM producto";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al obtener los prodcuto" });
    }
    res.json(results);
  });
});

// Eliminar productos
app.delete("/producto/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM producto WHERE identificador = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al eliminar el producto" });
    }
    res.json({ mensaje: "producto eliminado correctamente" });
  });
});

// Editar productos
app.patch("/producto/:id", (req, res) => {
  const { id } = req.params;
  const { nombre_producto, cantidad,peso, administrador_id } = req.body;

  const campos = [];
  const valores = [];

  if (nombre_producto) {
    campos.push("nombre_producto = ?");
    valores.push(nombre_producto);
  }
  if (cantidad) {
    campos.push("cantidad = ?");
    valores.push(cantidad);
  }
  
  if (peso) {
    campos.push("peso = ?");
    valores.push(peso);
  }
  if (administrador_id) {
    campos.push("administrador_id = ?");
    valores.push(administrador_id);
  }

  if (campos.length === 0) {
    return res.status(400).json({ mensaje: "No hay campos para actualizar" });
  }

  const sql = `UPDATE producto SET ${campos.join(", ")} WHERE identificador = ?`;
  valores.push(id);

  db.query(sql, valores, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al actualizar el producto" });
    }
    res.json({ mensaje: "producto actualizado correctamente" });
  });
});

//--------------------------------------------------------------------------------------------------------------

//obtener la llave foranea para que se muestre en una tabla despues
app.get("/recibo_llaves_embarque", (req, res) => {
  const sql = "SELECT id, nombre_cliente FROM embarque";
  db.query(sql, (err, results) => {
    if (err) {
      console.error("Error al obtener los recibos:", err);
      return res.status(500).json({ mensaje: "Error al cargar los recibos" });
    }
    res.json(results);
  });
});

//insertar recibos
app.post("/recibo_ingresar", async (req, res) => {
  try {
    const {fecha, monto, embarque_id} = req.body;

    if (!fecha || !monto || !embarque_id ) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "INSERT INTO recibo (fecha,monto, embarque_id) VALUES (?, ?, ?)";
    db.query(sql, [fecha,monto,embarque_id], async (err, results) => {
      if (err) {
            console.error('Error al insertar datos:', err);
            return res.status(500).json({ mensaje: 'Error al guardar los datos en la base de datos.' });
        }

        res.json({ mensaje: 'Datos guardados correctamente.', id: results.insertId });
      
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

// Obtener todos los recibos registrados
app.get("/recibo", (req, res) => {
  const sql = "SELECT id,DATE_FORMAT(fecha, '%Y-%m-%d') AS fecha, monto, embarque_id FROM recibo";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al obtener los rrecibos" });
    }
    res.json(results);
  });
});


// Eliminar recibos
app.delete("/recibo/:id", (req, res) => {
  const { id } = req.params;
  const sql = "DELETE FROM recibo WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al eliminar el vehiculo" });
    }
    res.json({ mensaje: "Recibo eliminado correctamente" });
  });
});

// Editar recibos
app.patch("/recibo/:id", (req, res) => {
  const { id } = req.params;
  const { fecha, monto, embarque_id } = req.body;

  const campos = [];
  const valores = [];

  if (fecha) {
    campos.push("fecha = ?");
    valores.push(fecha);
  }
  if (monto) {
    campos.push("monto = ?");
    valores.push(monto);
  }
  if (embarque_id) {
    campos.push("embarque_id = ?");
    valores.push(embarque_id);
  }

  if (campos.length === 0) {
    return res.status(400).json({ mensaje: "No hay campos para actualizar" });
  }

  const sql = `UPDATE recibo SET ${campos.join(", ")} WHERE id = ?`;
  valores.push(id);

  db.query(sql, valores, (err, result) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al actualizar el recibo" });
    }
    res.json({ mensaje: "recibo actualizado correctamente" });
  });
});


//----------------------------------------------------------------------------------------
//catalogo de vehiculos
app.post("/catalogo_V", async (req, res) => {
  try {
    const {tipo_carro,medidas,capacidad} = req.body;

    if (!tipo_carro || !medidas || !capacidad) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "INSERT INTO CATALOGO_VEHICULOS (tipo_carro,medidas,capacidad_carga) VALUES (?, ?, ?)";
    db.query(sql, [tipo_carro,medidas,capacidad], async (err, results) => {
      if (err) {
            console.error('Error al insertar datos:', err);
            return res.status(500).json({ mensaje: 'Error al guardar los datos en la base de datos.' });
        }

        res.json({ mensaje: 'Datos guardados correctamente.', id: results.insertId });
      
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

// Obtener todos los vehiculos registrados
app.get("/vehiculos", (req, res) => {
  const sql = "SELECT id,tipo_carro, medidas, capacidad_carga FROM CATALOGO_VEHICULOS";
  db.query(sql, (err, results) => {
    if (err) {
      console.error(err);
      return res.status(500).json({ mensaje: "Error al obtener los vehiculos" });
    }
    res.json(results);
  });
});


// Edita vehiculos
app.patch("/vehiculos/:id", (req, res) => {
  const { id } = req.params;
  let { tipo_carro, medidas, capacidad_carga } = req.body;

  tipo_carro = tipo_carro ? tipo_carro.trim() : "";
  medidas = medidas ? medidas.trim() : "";
  capacidad_carga = capacidad_carga ? capacidad_carga.trim() : "";

  const campos = [];
  const valores = [];

  if (tipo_carro) {
    campos.push("tipo_carro = ?");
    valores.push(tipo_carro);
  }
  if (medidas) {
    campos.push("medidas = ?");
    valores.push(medidas);
  }
  if (capacidad_carga) {
    campos.push("capacidad_carga = ?");
    valores.push(capacidad_carga);
  }

  if (campos.length === 0) {
    return res.status(400).json({ mensaje: "No hay campos para actualizar" });
  }

  const sql = `UPDATE CATALOGO_VEHICULOS SET ${campos.join(", ")} WHERE id = ?`;
  valores.push(id);

  db.query(sql, valores, (err) => {
  if (err) {
    console.error(err);
    return res.status(500).json({ mensaje: "Error al actualizar el vehiculo" });
  }
  res.status(200).json({ mensaje: "vehiculo actualizado correctamente" });
  });
});

//Eliminar vehiculos
app.delete("/vehiculos/:id", (req, res) => {
  const { id } = req.params;

  const sql = "DELETE FROM CATALOGO_VEHICULOS WHERE id = ?";
  db.query(sql, [id], (err, result) => {
    if (err) {
      console.error("Error al eliminar el vehículo:", err);
      return res.status(500).json({ mensaje: "Error al eliminar el vehículo" });
    }

    if (result.affectedRows === 0) {
      return res.status(404).json({ mensaje: "Vehículo no encontrado" });
    }

    res.json({ mensaje: "Vehículo eliminado correctamente" });
  });
});

//----------------------------------------------------------------------------------------


const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("🚀 Servidor corriendo en http://localhost:3000");
});