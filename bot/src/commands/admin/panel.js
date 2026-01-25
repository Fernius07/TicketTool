const { SlashCommandBuilder, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionFlagsBits, ChannelType } = require('discord.js');
const Panel = require('../../database/schemas/Panel');
const GuildConfig = require('../../database/schemas/GuildConfig');

module.exports = {
    data: new SlashCommandBuilder()
        .setName('panel')
        .setDescription('Manage ticket panels')
        .addSubcommand(subcommand =>
            subcommand
                .setName('create')
                .setDescription('Create a new ticket panel')
                .addChannelOption(option => option.setName('channel').setDescription('Channel to send the panel to').setRequired(true).addChannelTypes(ChannelType.GuildText))
                .addStringOption(option => option.setName('title').setDescription('Title of the embed'))
                .addStringOption(option => option.setName('description').setDescription('Description of the embed'))
                .addStringOption(option => option.setName('button_text').setDescription('Text on the button'))
                .addStringOption(option => option.setName('emoji').setDescription('Emoji for the button'))
        ),
    async execute(interaction, client) {
        const subcommand = interaction.options.getSubcommand();

        if (subcommand === 'create') {
            await interaction.deferReply({ ephemeral: true });

            const channel = interaction.options.getChannel('channel');
            const title = interaction.options.getString('title') || 'Create a Ticket';
            const description = interaction.options.getString('description') || 'Click the button below to open a ticket for support.';
            const buttonText = interaction.options.getString('button_text') || 'Open Ticket';
            const emoji = interaction.options.getString('emoji') || '🎫';

            try {
                const embed = new EmbedBuilder()
                    .setTitle(title)
                    .setDescription(description)
                    .setColor('Blue')
                    .setFooter({ text: interaction.guild.name, iconURL: interaction.guild.iconURL() });

                const button = new ButtonBuilder()
                    .setCustomId('create-ticket')
                    .setLabel(buttonText)
                    .setStyle(ButtonStyle.Primary)
                    .setEmoji(emoji);

                const row = new ActionRowBuilder().addComponents(button);

                const message = await channel.send({ embeds: [embed], components: [row] });

                // Save to DB
                // We use message ID as a unique identifier for the panel in this context or create a UUID
                // Ideally we also want to configure what "category" this panel opens tickets in.
                // For now, simple default implementation.

                await new Panel({
                    guildId: interaction.guild.id,
                    channelId: channel.id,
                    messageId: message.id,
                    title: title,
                    description: description,
                    buttonText: buttonText,
                    emoji: emoji,
                    // Default values for now
                }).save();

                await interaction.editReply({ content: `Panel created successfully in ${channel}!` });

            } catch (err) {
                console.error(err);
                await interaction.editReply({ content: 'Failed to create panel. Ensure I have permissions.' });
            }
        }
    }
};
