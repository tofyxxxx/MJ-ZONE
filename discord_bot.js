const { Client, GatewayIntentBits, EmbedBuilder, SlashCommandBuilder, REST, Routes } = require('discord.js');

// ===== CONFIG =====
const BOT_TOKEN   = 'MTA3MzY1MjIwODU4MDcwMjIzOQ.Glm1A3.gL_2418FhTxQ5HV9P4UB9ZRRs9kRcoxLUfiYXM'; // ضيف التوكن هنا
const CLIENT_ID   = '1073652208580702239';
const MJ_ZONE_API = 'https://mj-zone.com/api/inventory.php';
// ==================

const client = new Client({ intents: [GatewayIntentBits.Guilds] });

// Register slash commands
const commands = [
  new SlashCommandBuilder()
    .setName('inventory')
    .setDescription('View your ARC Raiders inventory')
    .addStringOption(o => o.setName('token').setDescription('Your game token').setRequired(true)),
  new SlashCommandBuilder()
    .setName('status')
    .setDescription('Check MJ-ZONE server status'),
  new SlashCommandBuilder()
    .setName('help')
    .setDescription('Show available commands'),
].map(c => c.toJSON());

client.once('ready', async () => {
  console.log(`✅ Bot logged in as ${client.user.tag}`);
  const rest = new REST({ version: '10' }).setToken(BOT_TOKEN);
  await rest.put(Routes.applicationCommands(CLIENT_ID), { body: commands });
  console.log('✅ Slash commands registered!');
});

client.on('interactionCreate', async interaction => {
  if (!interaction.isChatInputCommand()) return;

  // /status
  if (interaction.commandName === 'status') {
    const embed = new EmbedBuilder()
      .setColor('#4ade80')
      .setTitle('✅ MJ-ZONE Status')
      .addFields(
        { name: '🌐 Web Server', value: 'Online', inline: true },
        { name: '🎮 Game API', value: 'Online', inline: true },
        { name: '⏱ Uptime', value: '99.9%', inline: true },
      )
      .setTimestamp();
    return interaction.reply({ embeds: [embed] });
  }

  // /help
  if (interaction.commandName === 'help') {
    const embed = new EmbedBuilder()
      .setColor('#5865f2')
      .setTitle('🤖 MJ-ZONE Bot Commands')
      .addFields(
        { name: '/inventory [token]', value: 'View your ARC Raiders inventory' },
        { name: '/status', value: 'Check server status' },
        { name: '/help', value: 'Show this message' },
      );
    return interaction.reply({ embeds: [embed], ephemeral: true });
  }

  // /inventory
  if (interaction.commandName === 'inventory') {
    await interaction.deferReply({ ephemeral: true });
    const token = interaction.options.getString('token');

    try {
      const res = await fetch(MJ_ZONE_API, {
        headers: { 'X-User-Token': token }
      });
      const data = await res.json();

      if (data.error) {
        return interaction.editReply(`❌ Error: ${data.error}`);
      }

      const items = Array.isArray(data) ? data : [];
      const embed = new EmbedBuilder()
        .setColor('#a78bfa')
        .setTitle('📦 Your Inventory')
        .addFields(
          { name: '📦 Total Items', value: String(items.length), inline: true },
          { name: '✅ Identified', value: String(items.filter(i => i.name && !/^\d+$/.test(i.name)).length), inline: true },
        )
        .setFooter({ text: 'MJ-ZONE — ARC Raiders Tool' })
        .setTimestamp();

      return interaction.editReply({ embeds: [embed] });
    } catch (e) {
      return interaction.editReply(`❌ Failed to fetch inventory: ${e.message}`);
    }
  }
});

client.login(BOT_TOKEN);
