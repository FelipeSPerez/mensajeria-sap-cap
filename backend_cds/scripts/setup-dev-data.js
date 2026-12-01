// Script para crear datos de desarrollo
import mongoose from 'mongoose';
import { config } from '@dotenvx/dotenvx';
import { fileURLToPath } from 'url';
import { dirname, join } from 'path';

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

config({ path: join(__dirname, '../.env') });

// Importar modelos
import Channel from '../src/models/mongodb/ztchannels.js';
import ChannelUser from '../src/models/mongodb/ztchannels_users.js';
import User from '../src/models/mongodb/ztusers.js';

const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/ChannelsModel';

async function setupDevData() {
  try {
    console.log('🔗 Conectando a MongoDB...');
    await mongoose.connect(MONGODB_URI);
    console.log('✅ Conectado a MongoDB');

    // 1. Verificar si jdoe tiene userid
    const jdoe = await User.findOne({ username: 'jdoe' });
    
    if (!jdoe) {
      console.log('❌ Usuario jdoe no encontrado. Debes registrarlo primero.');
      process.exit(1);
    }

    console.log('👤 Usuario jdoe encontrado:', {
      username: jdoe.username,
      userid: jdoe.userid,
      email: jdoe.email
    });

    if (!jdoe.userid) {
      console.log('⚠️ jdoe no tiene userid. Asignando JDOE temporalmente...');
      jdoe.userid = 'JDOE';
      await jdoe.save();
      console.log('✅ userid asignado');
    }

    // 2. Crear un canal de desarrollo si no existe
    const existingChannel = await Channel.findOne({
      CHANNELNAME: 'Canal de Desarrollo',
      ACTIVED: true,
      DELETED: false
    });

    let devChannel;
    if (existingChannel) {
      devChannel = existingChannel;
      console.log('✅ Canal de Desarrollo ya existe:', devChannel.CHANNELID);
    } else {
      devChannel = await Channel.create({
        CHANNELNAME: 'Canal de Desarrollo',
        DESCRIPTION: 'Canal para pruebas de desarrollo',
        REGUSER: jdoe.userid,
        REGDATE: new Date().toISOString().split('T')[0],
        REGTIME: new Date().toTimeString().substring(0, 5),
        ACTIVED: true,
        DELETED: false
      });
      devChannel.CHANNELID = devChannel._id.toString();
      await devChannel.save();
      console.log('✅ Canal creado:', devChannel.CHANNELID);
    }

    // 3. Agregar jdoe al canal si no está
    const existingRelation = await ChannelUser.findOne({
      CHANNELID: devChannel.CHANNELID,
      USERID: jdoe.userid,
      ACTIVED: true,
      DELETED: false
    });

    if (existingRelation) {
      console.log('✅ jdoe ya es miembro del canal');
    } else {
      await ChannelUser.create({
        CHANNELID: devChannel.CHANNELID,
        USERID: jdoe.userid,
        REGUSER: jdoe.userid,
        REGDATE: new Date().toISOString().split('T')[0],
        REGTIME: new Date().toTimeString().substring(0, 5),
        ACTIVED: true,
        DELETED: false
      });
      console.log('✅ jdoe agregado al canal');
    }

    console.log('\n🎉 Datos de desarrollo configurados correctamente:');
    console.log('   Usuario:', jdoe.username, '(userid:', jdoe.userid + ')');
    console.log('   Canal:', devChannel.CHANNELNAME);
    console.log('   CHANNELID:', devChannel.CHANNELID);

    process.exit(0);
  } catch (error) {
    console.error('❌ Error:', error);
    process.exit(1);
  }
}

setupDevData();
