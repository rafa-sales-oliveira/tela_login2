//importa 
const swaggerjsdoc = require("swagger-jsdoc")

const options = {
    definition: {
        openapi: "3.0.3",
        info: {
            title: "sistema de cadastro e login",
            version: "1.0.0",
            description: "documentação do sistema de autemticação"
        },
        server: [
            {
                url: `http://localhost:${process.env.PORT || 3000}`,
                description: "servidor local"
            }
        ]
    },
    // arquivo que possui a documentação das rotas
    apis: ["./server.js"]
}
//gera a documentação
const swaggerSpec = swaggerjsdoc(options)
// exporta a documentação

module.exports = swaggerSpec