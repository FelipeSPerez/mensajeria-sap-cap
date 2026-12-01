// USERID es el miembro afectado; quien hace el cambio sale del token.
@impl: 'src/controllers/channels_users_controller.js'
@requires: 'authenticated-user'
service ChannelsUsersRoutes @(path: '/api/v1/channel-members') {

  action getChannelMembers(
    CHANNELID: String
  ) returns String;

  action addUserToChannel(
    CHANNELID: String,
    USERID: String
  ) returns String;

  action removeUserFromChannel(
    CHANNELID: String,
    USERID: String
  ) returns String;
}
