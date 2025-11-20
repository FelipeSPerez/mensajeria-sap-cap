@impl: 'src/controllers/auth_controller.js'

service AuthRoutes @(path: '/api/v1/auth') {
    
    action login(
        email: String,
        alias: String
    ) returns String;
}
