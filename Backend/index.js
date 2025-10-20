const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcryptjs");
const bodyParser = require("body-parser");
require('dotenv').config({ path: './Backend/.env' });
const cors = require("cors");

const app = express();
app.use(express.json());
app.use(cors());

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

/*console.log({
  HOST: process.env.HOST,
  USER: process.env.USER,
  PASSWORD: process.env.PASSWORD,
  DATABASE: process.env.DATABASE,
  DB_PORT: process.env.DB_PORT
});*/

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
  const { nombre, correo, rol } = req.body;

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
          rol: user.rol});
      } else {
        res.status(401).json({ mensaje: "Contraseña incorrecta" });
      }
    });
  } catch (error) {
    console.error(error);
    res.status(500).json({ mensaje: "Error interno del servidor" });
  }
});

app.post("/embarque", async (req, res) => {
  try {
    const { estado,destino,nombre_cliente,vehiculo,administradorid } = req.body;

    if (!estado || !destino || !nombre_cliente || !vehiculo || administradorid ) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "INSERT INTO embarque (id,estado,destino,nombre_cliente,vehiculo,adminsitrador_id)";
    db.query(sql, [estado,destino,nombre_cliente,vehiculo,administradorid], async (err, results) => {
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

app.post("/producto", async (req, res) => {
  try {
    const { nombre_producto, cantidad, peso, administradorid } = req.body;

    if (!nombre_producto || !cantidad || !peso || !administradorid ) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "INSERT INTO producto (identificador,nombre_prodcuto, cantidad, peso, adminsitrador_id)";
    db.query(sql, [nombre_producto,cantidad,peso,administradorid], async (err, results) => {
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

app.post("/recibo", async (req, res) => {
  try {
    const {fecha, monto,acciones, embarque_id} = req.body;

    if (!fecha || !monto || !acciones || !embarque_id ) {
      return res.status(400).json({ mensaje: "Faltan datos" });
    }

    const sql = "INSERT INTO recibo (id,fecha,monto,acciones, embarque_id)";
    db.query(sql, [fecha,monto,acciones,embarque_id], async (err, results) => {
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



const PORT = process.env.PORT || 3000;

app.listen(PORT, () => {
  console.log("🚀 Servidor corriendo en http://localhost:8000");
});