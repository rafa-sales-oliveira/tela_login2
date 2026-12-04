// middleware = fica entre a requisição e o servidor --- Ele é reponsável por verificar a autenticação
function verificarAutenticacao(req, res, next) {
    // Verifica se existe um usuário na sessão
    if (!req.session.usuario) {
        return res.redirect("/login.hmtl")
    }
    // Permite que a requisição continue
    next();
}
// Exporta o middleware
module.exports = verificarAutenticacao;