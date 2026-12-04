//importa a biblioteca
const express = require('express')

const swaggerUI = require("swagger-ui-express")
const swaggerSpec = require("./config/swagger")

const session = require("express-session")
//importa o modulo path para trabalahar com caminhos de arquivo
// Importamos o middleware de autenticação
const verificarAutenticacao = require("./middleware/authMiddleware");

const path = require('path')
require("dotenv").config();
//importa as funções do controller de autenticação
const {
    cadastrarUsuario,
    realizarLogin,
    realizarLogout,
    exibirSucesso

} = require("./controller/authController.js")
//cria a aplicação em express
const app = express();
//importa a conexão com o banco de dados
const conexao = require("./config/database.js");
//testa a conexao co banco de dados

conexao.getConnection()
    .then(() => {
        console.log("banco de dados conctado com sucesso")
    })
    .catch((erro) => {
        console.log("erro ao conectar no banco", erro)
    })

//define a porta do servidor
const PORT = process.env.PORT || 3000
//middleware para ler dados em json
app.use(express.urlencoded({ extended: true }))

app.use(express.json())
//midleware para servir arquivos estaticos da pasta public
app.use("/api-docs", swaggerUI.serve, swaggerUI.setup(swaggerSpec))
app.use(express.static(path.join(__dirname, "public")))
//rota inicial: redireciona para a tela de login

//aqui está um novo middleware para a criação de sessão
app.use(session({
    secret: process.env.SESSION_SECRET, //chave para assinar o cookie de indentificação
    resave: false, // evita salvar novamente sessões que não foram modificados
    saveUninitialized: false, // evita salvar sessões que ainda não tem informação
    cookie: {
        httpOnly: true, // impede o acesso o cookie pelo javascript pelo navegador
        secure: false, // quando se tornar verdadeiro, exige https para enviar o cookie
        sameSite: "lax",//restringe o envio do cookie em determinados contextos do site
        maxAge: 1000 * 60 * 30 // define o tempo de validade do cookie em milissegundos (30min)
    }
}))
/** 
 *  @swagger
 *  /:
 *      get:
 *          summary: acesse a pagina inicial
 *          description: redieciona o usuario para a tela de login
 *          tags: [Navegação]
 *          response:
 *              302:
 *                  description: redirecionamento para o login
 */
//rota inicial: redireciona para a tela de login
app.get("/", (req, res) => {
    res.redirect("/login.html")
})
/**
 * @swagger
 * /cadastro:
 *  post:
 *      summary: Cadastra um novo usurio
 *      tags: [Autenticação]
 *      description: cadastra um usuario e protege sua senha com bcrypt
 *      requestBody:
 *          required: true
 *          content:
 *              application/x-ww-form-urlencoded:
 *                  schema:
 *                      type: object
 *                      required:
 *                          - nome
 *                          - email
 *                          - senha
 *                      properties:
 *                          nome:
 *                              type: string
 *                              example: maria silva
 *                          email:
 *                              type: string
 *                              format: email
 *                              example: maria@email.com
 *                          senha:
 *                              type: string
 *                              format: password
 *                              example: senha1234
 *      responses:
 *          302:
 *              description: redirecionamento após cadastro ou e-mail dublicado
 *          200:
 *              description: mensagem de validação ou erro de cadastro
 * 
 */
app.post("/cadastro", cadastrarUsuario)
// rota que recebe os dados do formulario de login
app.post("/login", realizarLogin)
// rota de sucesso após o login
//app.get("/sucesso", exibirSucesso)
app.get("/sucesso", verificarAutenticacao, exibirSucesso);

// endpoint responsável por derrubar a sessão e limpar os cookies do navegador
app.post("/logout", verificarAutenticacao, realizarLogout);

app.listen(PORT, () => {
    console.log(`servidor rodando em http://localhost:${PORT}`)
})