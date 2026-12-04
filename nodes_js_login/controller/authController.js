
// Função
// importamos a conexão com banco de dados
const conexao = require("../config/database")
const bcrypt = require("bcrypt");

//função responsavel por cadastrar  um novo usuário
async function cadastrarUsuario(req, res) {
    try {
        //captura os dados enviados pelo formulário de cadastro
        const { nome, email, senha } = req.body
        if (!nome || !email || !senha) {
            return res.send(`
                <h1>Erro ao cadastrar</h1>
                <p>Preencha todos os campos</p>
                <a href="/cadastro.html">Voltar</a>
                `);
        }
        // verifica se já existe um usuário com o mesmo e-mail
        const [usuarioExistente] = await conexao.query(
            "SELECT * FROM usuario WHERE email = ?", [email]
        );
        //se o e-mail já existir redirecionamos o usuário para o cadaastro com uma mensagem de erro
        if (usuarioExistente.length > 0) {
            return res.redirect("/cadastro.html?erro=email");
        }
        const senhaHash = await bcrypt.hash(senha, 10);

        //cadastramos o usuário no banco de dados
        await conexao.query(
            "INSERT INTO usuario (nome, email, senha) VALUES (?,?,?)", [nome, email, senhaHash]
        );


        //redirecionamos o usuário para o login com mensagem de sucesso para o cadastro
        res.redirect("/login.html?cadastro=sucesso")
    } catch (erro) {
        console.log("Erro ao cadastrar usuário:", erro);
        res.send("Erro ao cadastrar usuário");
    }
}
//função responsavel por realizar o login do usuário cadastrado
async function realizarLogin(req, res) {
    try {
        //captura os dados vindos do formulário de login
        const { email, senha } = req.body;
        const [usuarios] = await conexao.query(
            "SELECT * FROM usuario WHERE email = ?", [email]
        );
        if (usuarios.length === 0) {
            return res.redirect("/login.html/erro=login");
        }
        const usuario = usuarios[0];
        const senhaValida = await bcrypt.compare(senha, usuario.senha)
        if (!senhaValida) {
            return res.redirect("/login.html?erro=login");
        }
        req.session.regenerate((erro) => {
            if (erro) {
                return res.status(500).send("erro ao criar sessão")
            }
            req.session.usuario = { //armazena dados do usuario
                id: usuario.id,
                nome: usuario.nome,
                email: usuario.email
            }
        })
        req.session.save((erro) => { // salva a sessão antes de redirecionar a tela

            if (erro) {
                return res.status(500).send("erro ao salvar sessão")
            }
            res.redirect("/sucesso")
        })
        // Redireciona para a página de sucesso
    } catch (erro) {
        console.log("Erro ao realizar login: ", erro);
        res.send("Erro ao realizar login");
    }
}

function escapeHTML(valor) {
    const caracteres = {
        "&": "&amp;",
        "<": "&it;",
        ">": "&gt;",
        '"': "&quot;",
        "'": "&#39;"
    }
    return String(valor).replace(
        /[&<>""']/g,
        caractere => caracteres[caractere]
    )
}

// Função reponsavel por encerrar a sessão
function realizarLogout(req, res){
    // Destrói a sessão do usuario
    req.session.destroy((erro) => {
        // Tratamento do erro caso não seja possível realizar o logout
        if (erro) {
            return res.status(500).send("Erro ao realizar logout");
        }
        // remove o cookie de identificação
        res.clearCookie("connect.sid");
        // Redireciona para a tela de login
        res.redirect("/login.html");
    })
}


// função responsável por exibir a página de sucesso
function exibirSucesso(req, res) {
    if (!req.session.usuario) {
        return res.redirect("/login.html")
    }
    const nome = escapeHTML(req.session.usuario.nome)

    res.send(`
        <!DOCTYPE html>
        <html lang ="pt-br">
        <head>
        <meta charset="UTF-8">
        <meta name="viewport" content="width=device-width, initial-scale=1.0">
        <title>Login realizado</title>
        <link rel="stylesheet" href="css/style.css">
        <body>
        <main class="container">
        <section class="card">
        <h1>Login realizado com sucesso</h1>
        <p>Bem-vindo(a) ${nome}.</p>
      <form action="/logout" method="POST">
      <button type="submit">sair</button>
      </form>
        </section>
        </main>
        </body>
        </html>`)
}

module.exports = {
    cadastrarUsuario,
    realizarLogin,
    exibirSucesso,
    realizarLogout
}




