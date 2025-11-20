// API Proxy para usuarios externos

@impl: 'src/controllers/external_users_controller.js'

service ExternalUsersRoutes @(path: '/api/v1/external-users') {

  action getAllUsers(
    LOGGEDUSER: String
  ) returns String;

  action getUserById(
    USERID: String
  ) returns String;

  action getUsersByIds(
    USERIDS: array of String,
    LOGGEDUSER: String
  ) returns String;

  action updateUser(
    USERID: String,
    ALIAS: String,
    PHONENUMBER: String,
    USERNAME: String,
    LOGGEDUSER: String
  ) returns String;

}
