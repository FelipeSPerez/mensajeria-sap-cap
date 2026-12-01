// El usuario que hace la petición sale del token (req.user.id), no de los parámetros.
@impl: 'src/controllers/channels_controller.js'
@requires: 'authenticated-user'
service ChannelsRoutes @(path: '/api/v1/channels') {

  action getAllChannels() returns String;

  action getChannelsSummary() returns String;

  action createChannel(
    ZTCHANNEL: {
      CHANNELNAME: String;
      DESCRIPTION: String;
    }
  ) returns String;

  action updateChannel(
    CHANNELID: String,
    ZTCHANNEL: {
      CHANNELNAME: String;
      DESCRIPTION: String;
    }
  ) returns String;

  action deleteChannel(
    CHANNELID: String
  ) returns String;
}
