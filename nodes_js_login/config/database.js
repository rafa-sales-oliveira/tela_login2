// importamos o mysql
const mysql = require("mysql2/promise")
// carrego as variavel do .env
require("dotenv").config()

/*criamos a conexão do banco de dados usando o createpool
(que é um grenciador de conexões com o banco dados )*/

const conexao = mysql.createPool({
    host:process.env.DB_HOST,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
    database: process.env.DB_NAME

})
// EXPORTAMOS A CONEXÃO COM O BANCO DE DADOS PARA CONSEGUIR PUXAR PELO BACKEND

module.exports = conexao