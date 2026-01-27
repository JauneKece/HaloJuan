const { REST, Routes, SlashCommandBuilder, ChannelType } = require('discord.js');

const TOKEN = 'MTQ0Nzk0NTcxNDQ3MzYzMTgyNQ.GgYI7p.WEYrxiulby08HjyqR7OchJi2LQyIBdNyUJxddA';
const CLIENT_ID = '1447945714473631825';

const commands = [
  new SlashCommandBuilder()
    .setName('rules')
    .setDescription('Tampilkan rules server Discord'),

  new SlashCommandBuilder()
    .setName('serverinfo')
    .setDescription('Lihat informasi server'),

  new SlashCommandBuilder()
    .setName('about')
    .setDescription('Tentang server — deskripsi panjang dan sambutan'),

  new SlashCommandBuilder()
    .setName('userinfo')
    .setDescription('Lihat informasi user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User yang ingin dilihat (kosongkan untuk diri sendiri)')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('avatar')
    .setDescription('Lihat avatar user')
    .addUserOption(option =>
      option.setName('user')
        .setDescription('User yang ingin dilihat avatarnya')
        .setRequired(false)
    ),

  new SlashCommandBuilder()
    .setName('ping')
    .setDescription('Cek latency bot'),

  new SlashCommandBuilder()
    .setName('clear')
    .setDescription('Hapus pesan di channel (Admin)')
    .addIntegerOption(option =>
      option.setName('amount')
        .setDescription('Jumlah pesan yang ingin dihapus (1-100)')
        .setRequired(true)
        .setMinValue(1)
        .setMaxValue(100)
    ),

  new SlashCommandBuilder()
    .setName('announce')
    .setDescription('Kirim pengumuman (Admin)')
    // message option removed: using modal for multi-line input
    .addChannelOption(option =>
      option.setName('channel')
        .setDescription('Channel tujuan pengumuman')
        .addChannelTypes(ChannelType.GuildText)
        .setRequired(false)
    ),
].map(cmd => cmd.toJSON());

const rest = new REST({ version: '10' }).setToken(TOKEN);

// Ganti dengan Guild/Server ID kamu (Developer Mode > Klik kanan server > Copy Server ID)
const GUILD_ID = '1379862243499315260';

(async () => {
  try {
    // Hapus semua global commands lama
    console.log('🗑️ Menghapus global commands lama...');
    await rest.put(
      Routes.applicationCommands(CLIENT_ID),
      { body: [] }
    );
    console.log('✅ Global commands dihapus!');

    // Register commands ke guild spesifik (update instan)
    if (GUILD_ID !== '1379862243499315260') {
      console.log('⏳ Registering guild commands...');
      await rest.put(
        Routes.applicationGuildCommands(CLIENT_ID, GUILD_ID),
        { body: commands }
      );
      console.log('✅ Guild commands registered!');
    } else {
      // Fallback ke global commands jika GUILD_ID belum diisi
      console.log('⏳ Registering global commands (butuh ~1 jam untuk sync)...');
      await rest.put(
        Routes.applicationCommands(CLIENT_ID),
        { body: commands }
      );
      console.log('✅ Global commands registered! (Tunggu ~1 jam untuk update di Discord)');
    }
  } catch (err) {
    console.error(err);
  }
})();
