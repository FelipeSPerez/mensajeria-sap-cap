// Proxy al microservicio de usuarios
@impl: 'src/controllers/external_users_controller.js'
@requires: 'authenticated-user'
service ExternalUsersRoutes @(path: '/api/v1/external-users') {

  action getAllUsers() returns String;

  action getUserById(
    USERID: String
  ) returns String;

  action getUsersByIds(
    USERIDS: array of String
  ) returns String;

  // Actualiza el perfil del usuario de la sesión
  action updateUser(
    ALIAS: String,
    PHONENUMBER: String,
    USERNAME: String
  ) returns String;
}
