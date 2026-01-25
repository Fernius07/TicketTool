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
            // Fetch Panel Config
            // We need to find the panel document associated with this message/channel
            // For now, we assume standard panel creation. 
            // In a robust app, we'd query by messageId or pass panelId in customId (e.g., create-ticket_PANELID)
            // Since we don't have panelId in button, we have to rely on generic query or update button structure.
            // OPTIMIZATION: Updated button structure IS NEEDED. But for now, let's query by channelId and guildId assuming one panel per channel or similar.
            // Better: Let's fetch the Panel by matching the messageId if possible, but interaction doesn't give messageId easily for ephemeral.
            // FALLBACK: Query Panel by channelId (last created) or use default settings if not found.

            const panel = await require('../../database/schemas/Panel').findOne({
                guildId: guild.id,
                channelId: interaction.channelId
            });

            // 1. Resolve Permissions
            const permissionOverwrites = [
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
            ];

            // Add Allowed Roles from Panel
            if (panel && panel.allowedRoles && panel.allowedRoles.length > 0) {
                panel.allowedRoles.forEach(roleId => {
                    permissionOverwrites.push({
                        id: roleId,
                        allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
                    });
                });
            }

            // Add Support Role from Guild Config
            const guildConfig = await GuildConfig.findOne({ guildId: guild.id });
            if (guildConfig && guildConfig.supportRole) {
                permissionOverwrites.push({
                    id: guildConfig.supportRole,
                    allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
                });
            }

            // 2. Resolve Naming Pattern
            // Pattern: ticket-{id}, help-{username}, etc.
            let ticketName = `ticket-${Date.now().toString().slice(-4)}`;
            if (panel && panel.namingPattern) {
                ticketName = panel.namingPattern
                    .replace('{id}', Date.now().toString().slice(-4))
                    .replace('{username}', user.username);
            }

            // 3. Resolve Category
            let parentCategory = null;
            if (panel && panel.categoryTarget) {
                parentCategory = panel.categoryTarget;
            } else if (guildConfig && guildConfig.ticketCategory) {
                parentCategory = guildConfig.ticketCategory;
            }

            // Create Channel
            const ticketChannel = await guild.channels.create({
                name: ticketName,
                type: ChannelType.GuildText,
                parent: parentCategory,
                permissionOverwrites: permissionOverwrites,
            });

            // Create DB Entry
            const newTicket = new Ticket({
                guildId: guild.id,
                channelId: ticketChannel.id,
                starterId: user.id,
                ticketId: Date.now(),
                type: 'support',
                panelId: panel ? panel._id : null,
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
