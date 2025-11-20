// using { zt } from '../models/ztmodels';

@impl: 'src/controllers/channels_users_controller.js'

service ChannelsUsersRoutes @(path: '/api/v1/channel-members') {

  action getChannelMembers(
    CHANNELID: String
  ) returns String;

  action addUserToChannel(
    CHANNELID: String,
    USERID: String,
    REGUSER: String
  ) returns String;

  action removeUserFromChannel(
    CHANNELID: String,
    USERID: String,
    MODUSER: String
  ) returns String;
}
