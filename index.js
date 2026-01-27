const { Client, GatewayIntentBits, EmbedBuilder, PermissionFlagsBits, ModalBuilder, TextInputBuilder, TextInputStyle, ActionRowBuilder } = require('discord.js');

const client = new Client({
  intents: [GatewayIntentBits.Guilds, GatewayIntentBits.GuildMembers]
});

const TOKEN = 'MTQ0Nzk0NTcxNDQ3MzYzMTgyNQ.GgYI7p.WEYrxiulby08HjyqR7OchJi2LQyIBdNyUJxddA';

client.on('ready', () => {
  console.log(`✅ Bot aktif sebagai ${client.user.tag}`);
});

client.on('interactionCreate', async interaction => {
  try {
    // Handle modal submit for announce (multi-line input)
    if (interaction.isModalSubmit && interaction.isModalSubmit()) {
      if (interaction.customId && interaction.customId.startsWith('announce_modal')) {
        const parts = interaction.customId.split(':');
        const channelId = parts[1] && parts[1] !== 'none' ? parts[1] : null;

        if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
          await interaction.reply({ content: '❌ Hanya Admin yang bisa mengirim pengumuman!', ephemeral: true });
          return;
        }

        const message = interaction.fields.getTextInputValue('announce_message');
        let channel = null;
        if (channelId && interaction.guild) {
          channel = await interaction.guild.channels.fetch(channelId).catch(() => null);
        }
        if (!channel) channel = interaction.channel;

        if (!channel) {
          await interaction.reply({ content: '❌ Channel tujuan tidak ditemukan.', ephemeral: true });
          return;
        }

        const announceEmbed = new EmbedBuilder()
          .setColor(0xFEE75C)
          .setTitle('📢 Pengumuman')
          .setDescription(message)
          .setFooter({ text: `Diumumkan oleh ${interaction.user.tag}` })
          .setTimestamp();

        await channel.send({ embeds: [announceEmbed] }).catch(err => {
          console.error('Failed to send announce embed:', err);
        });

        await interaction.reply({ content: `✅ Pengumuman berhasil dikirim ke ${channel}!`, ephemeral: true });
        return;
      }
    }

    console.log(`[Interaction] type=${interaction.type} user=${interaction.user?.tag || 'unknown'} isChat=${interaction.isChatInputCommand()}`);
    if (!interaction.isChatInputCommand()) return;

    const { commandName } = interaction;
    console.log(`[Command] /${commandName} invoked by ${interaction.user.tag} in ${interaction.guild ? interaction.guild.name : 'DM'}`);

    // ✅ RULES COMMAND
    if (commandName === 'rules') {
      const rulesEmbed = new EmbedBuilder()
      .setColor(0x5865F2) // Warna Discord Blurple
      .setTitle('📜 Rules Server')
      .setDescription('Selamat datang! Harap patuhi aturan berikut agar server tetap nyaman untuk semua orang.')
      .addFields(
        { 
          name: '1️⃣ Hormati Semua Member', 
          value: 'Dilarang menghina, merendahkan, atau melakukan bullying terhadap member lain.' 
        },
        { 
          name: '2️⃣ Tidak Spam', 
          value: 'Jangan spam pesan, emoji, mention, atau link secara berlebihan.' 
        },
        { 
          name: '3️⃣ Tidak NSFW', 
          value: 'Dilarang mengirim konten dewasa/NSFW di semua channel.' 
        },
        { 
          name: '4️⃣ Tidak Promosi Tanpa Izin', 
          value: 'Dilarang promosi server/channel/produk tanpa izin dari admin.' 
        },
        { 
          name: '5️⃣ Gunakan Channel Sesuai Fungsinya', 
          value: 'Pastikan kamu chat di channel yang sesuai dengan topiknya.' 
        },
        { 
          name: '6️⃣ Tidak Doxxing/Sharing Data Pribadi', 
          value: 'Dilarang menyebarkan informasi pribadi orang lain tanpa izin.' 
        },
        { 
          name: '7️⃣ Patuhi ToS Discord', 
          value: 'Ikuti aturan Terms of Service dan Community Guidelines Discord.' 
        }
      )
      .setFooter({ text: 'Pelanggaran dapat mengakibatkan warn, mute, atau ban!' })
      .setTimestamp();

      return interaction.reply({ embeds: [rulesEmbed] });
    }

  // ✅ SERVER INFO COMMAND
  if (commandName === 'serverinfo') {
    const guild = interaction.guild;
    const serverEmbed = new EmbedBuilder()
      .setColor(0x57F287)
      .setTitle(`📊 Info Server: ${guild.name}`)
      .setDescription(
        `Selamat datang di **${guild.name}**! Ini adalah tempat yang hangat dan santai untuk berkumpul bersama teman-teman, ngobrol, dan bersenang-senang sepuasnya. Di sini kamu dapat:

  - Chill di channel umum sambil mendengarkan musik dan berbagi meme.
  - Ikut event dan game bersama, mulai dari casual gaming hingga kompetisi kecil antar-member.
  - Berbagi karya kreatif seperti gambar, video, dan musik; dapatkan dukungan dan saran dari komunitas.
  - Mencari teman baru, diskusi santai, atau sekadar curhat ringan — semua dengan suasana yang ramah.

  Kami berharap setiap member menjaga sikap saling menghormati, membantu menciptakan lingkungan yang aman, dan mematuhi aturan yang berlaku agar semua orang dapat menikmati waktu di server ini. Selamat bergabung dan have fun!`
      )
      .setThumbnail(guild.iconURL({ dynamic: true }))
      .addFields(
        { name: '👑 Owner', value: `<@${guild.ownerId}>`, inline: true },
        { name: '📅 Dibuat Pada', value: `<t:${Math.floor(guild.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '🔒 Verification Level', value: `${guild.verificationLevel}`, inline: true }
      )
      .setFooter({ text: `Server ID: ${guild.id}` })
      .setTimestamp();

    return interaction.reply({ embeds: [serverEmbed] });
  }

    // ✅ ABOUT COMMAND (descriptive server info)
    if (commandName === 'about') {
      const aboutEmbed = createAboutEmbed(interaction.guild);
      await interaction.reply({ embeds: [aboutEmbed] });
      return;
    }

  // ✅ USER INFO COMMAND
  if (commandName === 'userinfo') {
    const user = interaction.options.getUser('user') || interaction.user;
    const member = await interaction.guild.members.fetch(user.id).catch(() => null);

    const userEmbed = new EmbedBuilder()
      .setColor(0x5865F2)
      .setTitle(`👤 Info User: ${user.tag}`)
      .setThumbnail(user.displayAvatarURL({ dynamic: true }))
      .addFields(
        { name: '🆔 User ID', value: user.id, inline: true },
        { name: '📅 Akun Dibuat', value: `<t:${Math.floor(user.createdTimestamp / 1000)}:D>`, inline: true },
        { name: '📥 Bergabung Server', value: member ? `<t:${Math.floor(member.joinedTimestamp / 1000)}:D>` : 'N/A', inline: true },
        { name: '🎭 Roles', value: member ? member.roles.cache.map(r => r.name).slice(0, 10).join(', ') || 'Tidak ada' : 'N/A' }
      )
      .setTimestamp();

    return interaction.reply({ embeds: [userEmbed] });
  }

  // ✅ AVATAR COMMAND
  if (commandName === 'avatar') {
    const user = interaction.options.getUser('user') || interaction.user;
    const avatarEmbed = new EmbedBuilder()
      .setColor(0xEB459E)
      .setTitle(`🖼️ Avatar ${user.tag}`)
      .setImage(user.displayAvatarURL({ dynamic: true, size: 512 }))
      .setTimestamp();

    return interaction.reply({ embeds: [avatarEmbed] });
  }

  // ✅ PING COMMAND
  if (commandName === 'ping') {
    const sent = await interaction.reply({ content: '🏓 Pinging...', fetchReply: true });
    const latency = sent.createdTimestamp - interaction.createdTimestamp;
    const apiLatency = Math.round(client.ws.ping);
    
    return interaction.editReply(`🏓 **Pong!**\n📡 Latency: ${latency}ms\n💻 API Latency: ${apiLatency}ms`);
  }

  // ✅ CLEAR COMMAND (Admin only)
  if (commandName === 'clear') {
    if (!interaction.member.permissions.has(PermissionFlagsBits.ManageMessages)) {
      return interaction.reply({ content: '❌ Kamu tidak punya izin untuk menghapus pesan!', ephemeral: true });
    }

    const amount = interaction.options.getInteger('amount');
    
    try {
      const deleted = await interaction.channel.bulkDelete(amount, true);
      return interaction.reply({ content: `🗑️ Berhasil menghapus **${deleted.size}** pesan!`, ephemeral: true });
    } catch (error) {
      return interaction.reply({ content: '❌ Tidak bisa menghapus pesan yang lebih dari 14 hari!', ephemeral: true });
    }
  }

    // ✅ ANNOUNCE COMMAND (Admin only) - open modal for multi-line input
    if (commandName === 'announce') {
      if (!interaction.member.permissions.has(PermissionFlagsBits.Administrator)) {
        await interaction.reply({ content: '❌ Hanya Admin yang bisa menggunakan command ini!', ephemeral: true });
        return;
      }

      const channelOption = interaction.options.getChannel('channel');
      const channelId = channelOption ? channelOption.id : null;

      const modal = new ModalBuilder()
        .setCustomId(`announce_modal:${channelId || 'none'}`)
        .setTitle('Kirim Pengumuman');

      const input = new TextInputBuilder()
        .setCustomId('announce_message')
        .setLabel('Isi pengumuman (tekan Enter untuk baris baru)')
        .setStyle(TextInputStyle.Paragraph)
        .setRequired(true);

      const row = new ActionRowBuilder().addComponents(input);
      modal.addComponents(row);

      await interaction.showModal(modal);
      return;
    }
  } catch (err) {
    console.error('Interaction handler error:', err);
    try {
      if (interaction && !interaction.replied && !interaction.deferred && typeof interaction.isChatInputCommand === 'function' && interaction.isChatInputCommand()) {
        await interaction.reply({ content: '❌ Terjadi error saat memproses command. Cek console untuk detail.', ephemeral: true });
      }
    } catch (replyErr) {
      console.error('Failed to send error reply:', replyErr);
    }
  }
});

client.login(TOKEN);
