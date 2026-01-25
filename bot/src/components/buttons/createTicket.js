const { ChannelType, PermissionsBitField, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle } = require('discord.js');
const Ticket = require('../../database/schemas/Ticket');
const GuildConfig = require('../../database/schemas/GuildConfig');

module.exports = {
    data: {
        name: 'create-ticket'
    },
    async execute(interaction, client) {
        await interaction.deferReply({ ephemeral: true });

        const { guild, user } = interaction;

        // Check for existing tickets if we want to limit (omitted for now)

        try {
            // Get Guild Config for roles/categories
            // const config = await GuildConfig.findOne({ guildId: guild.id });
            // const category = config?.ticketCategory;

            // Create Channel
            const ticketChannel = await guild.channels.create({
                name: `ticket-${user.username}`,
                type: ChannelType.GuildText,
                parent: null, // or category
                permissionOverwrites: [
                    {
                        id: guild.id,
                        deny: [PermissionsBitField.Flags.ViewChannel],
                    },
                    {
                        id: user.id,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.AttachFiles],
                    },
                    {
                        id: client.user.id,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
                    },
                    // Add support roles here
                ],
            });

            // Create DB Entry
            const newTicket = new Ticket({
                guildId: guild.id,
                channelId: ticketChannel.id,
                starterId: user.id,
                ticketId: Date.now(), // Simple unique ID
                type: 'support',
            });
            await newTicket.save();

            // Send Embed in Ticket
            const embed = new EmbedBuilder()
                .setTitle(`Welcome ${user.username}`)
                .setDescription('Support will be with you shortly.\nTo close this ticket, interact with 🔒')
                .setColor('Green');

            const buttons = new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                    .setCustomId('close-ticket')
                    .setLabel('Close')
                    .setStyle(ButtonStyle.Danger)
                    .setEmoji('🔒'),
                new ButtonBuilder()
                    .setCustomId('claim-ticket')
                    .setLabel('Claim')
                    .setStyle(ButtonStyle.Secondary)
                    .setEmoji('👋')
            );

            await ticketChannel.send({ content: `${user}`, embeds: [embed], components: [buttons] });

            await interaction.editReply({ content: `Ticket created! ${ticketChannel}` });

        } catch (error) {
            console.error(error);
            await interaction.editReply({ content: 'Error creating ticket.' });
        }
    }
};
