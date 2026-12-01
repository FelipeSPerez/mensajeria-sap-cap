@impl: 'src/controllers/channels_controller.js'

service ChannelsRoutes @(path: '/api/v1/channels') {

  action getAllChannels(
  USERID: String,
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
  ) returns String;

  action deleteChannel(
    CHANNELID: String,
    USERID: String,
  ) returns String;

  action getChannelsSummary(
    USERID: String,
  ) returns String;

}
