// using { zt } from '../models/ztmodels';

@impl: 'src/controllers/channels_controller.js'

service ChannelsRoutes @(path: '/api/v1/channels') {

  action getAllChannels(
  USERID: String,
  DBTYPE: String,
) returns String;

  action getChannelById(
    CHANNELID: String,
    DBTYPE: String,
  ) returns String;

  action createChannel(
    ZTCHANNEL: {
      CHANNELNAME: String;
      DESCRIPTION: String;
      REGUSER: String;
    }
  ) returns String;

  action updateChannel(
    CHANNELID: String,
    ZTCHANNEL: {
      CHANNELNAME: String;
      DESCRIPTION: String;
    },
    USERID: String,
    DBTYPE: String
  ) returns String;

  action deleteChannel(
    CHANNELID: String,
    USERID: String,
    DBTYPE: String,
  ) returns String;

    action addUserToChannel(
    CHANNELID: String,
    USERID: String,
    REGUSER: String,
    DBTYPE: String,
  ) returns String;

  action removeUserFromChannel(
    CHANNELID: String,
    USERID: String,
    MODUSER: String,
    DBTYPE: String,
  ) returns String;

  action getChannelsSummary(
    USERID: String,
    DBTYPE: String,
  ) returns String;

}
