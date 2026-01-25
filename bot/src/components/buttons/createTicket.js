const {
    ChannelType, PermissionsBitField, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle,
    StringSelectMenuBuilder, ModalBuilder, TextInputBuilder, TextInputStyle, InteractionType
} = require('discord.js');
const Ticket = require('../../database/schemas/Ticket');
const GuildConfig = require('../../database/schemas/GuildConfig');

module.exports = {
    data: {
        name: 'create-ticket'
    },
    async execute(interaction, client) {
        if (!interaction.isButton()) return;

        try {
            await interaction.deferReply({ ephemeral: true });

            const { guild, user } = interaction;
            const panel = await require('../../database/schemas/Panel').findOne({
                guildId: guild.id,
                channelId: interaction.channelId
            });

            // 1. Resolve Permissions
            const permissionOverwrites = [
                { id: guild.id, deny: [PermissionsBitField.Flags.ViewChannel] },
                { id: user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.AttachFiles] },
                { id: client.user.id, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] },
            ];

            if (panel && panel.allowedRoles && panel.allowedRoles.length > 0) {
                panel.allowedRoles.forEach(roleId => {
                    permissionOverwrites.push({ id: roleId, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] });
                });
            }

            const guildConfig = await GuildConfig.findOne({ guildId: guild.id });
            if (guildConfig && guildConfig.supportRole) {
                permissionOverwrites.push({ id: guildConfig.supportRole, allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages] });
            }

            // 2. Resolve Naming & Category
            let ticketName = `ticket-${Date.now().toString().slice(-4)}`;
            if (panel && panel.namingPattern) {
                ticketName = panel.namingPattern.replace('{id}', Date.now().toString().slice(-4)).replace('{username}', user.username);
            }

            let parentCategory = null;
            if (panel && panel.categoryTarget) parentCategory = panel.categoryTarget;
            else if (guildConfig && guildConfig.ticketCategory) parentCategory = guildConfig.ticketCategory;

            // 3. Create Channel
            const ticketChannel = await guild.channels.create({
                name: ticketName,
                type: ChannelType.GuildText,
                parent: parentCategory,
                permissionOverwrites: permissionOverwrites,
            });

            // 4. Create DB Entry
            const newTicket = new Ticket({
                guildId: guild.id,
                channelId: ticketChannel.id,
                starterId: user.id,
                ticketId: Date.now(),
                type: 'support',
                panelId: panel ? panel._id : null,
                createdAt: Date.now()
            });
            await newTicket.save();

            await interaction.editReply({ content: `Ticket created! ${ticketChannel}` });

            // 5. Check for FORM
            if (panel && panel.form && panel.form.length > 0) {
                // START FORM FLOW
                await handleFormFlow(ticketChannel, user, panel.form);
            } else {
                // STANDARD WELCOME
                const embed = new EmbedBuilder()
                    .setTitle(`Welcome ${user.username}`)
                    .setDescription('Support will be with you shortly.\nTo close this ticket, interact with 🔒')
                    .setColor('Green');

                const keyButtons = new ActionRowBuilder().addComponents(
                    new ButtonBuilder().setCustomId('close-ticket').setLabel('Close').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
                    new ButtonBuilder().setCustomId('claim-ticket').setLabel('Claim').setStyle(ButtonStyle.Secondary).setEmoji('👋')
                );

                await ticketChannel.send({ content: `${user}`, embeds: [embed], components: [keyButtons] });

                // Ping Staff
                if (guildConfig && guildConfig.supportRole) {
                    await ticketChannel.send({ content: `<@&${guildConfig.supportRole}>` }).then(msg => setTimeout(() => msg.delete().catch(() => { }), 1000));
                }
            }

        } catch (error) {
            console.error(error);
            if (!interaction.replied) {
                await interaction.reply({ content: 'Error creating ticket.', ephemeral: true });
            }
        }
    }
};

async function handleFormFlow(channel, user, questions) {
    const answers = [];

    // Initial Message
    await channel.send({
        content: `${user}`,
        embeds: [new EmbedBuilder().setTitle("Ticket System").setDescription("Please answer the following questions to help us support you.").setColor('Blue')]
    });

    for (const q of questions) {
        // We will maintain a simple loop. 
        // NOTE: Discord doesn't allow "awaiting" messages easily without an interaction collector.
        // And Select Menus require a message component.
        // Modals can ONLY be triggered from button clicks.

        // STRATEGY: 
        // 1. Send Question Embed with a "Answer" button.
        // 2. User clicks "Answer".
        // 3. If Type=Short/Long -> Show Modal.
        // 4. If Type=Select -> Show Ephemeral Select Menu (Actually Select Menu can be sent in step 1 directly).

        let answer = null;

        if (q.type === 'select' || q.type === 'multiselect') {
            // Send Select Menu
            const select = new StringSelectMenuBuilder()
                .setCustomId(`q_${q.id}`)
                .setPlaceholder('Select an option')
                .addOptions(q.options.map(opt => ({ label: opt, value: opt })));

            if (q.type === 'multiselect') select.setMaxValues(q.options.length);

            const msg = await channel.send({
                embeds: [new EmbedBuilder().setDescription(`**${q.question}**`).setColor('Yellow')],
                components: [new ActionRowBuilder().addComponents(select)]
            });

            try {
                const response = await msg.awaitMessageComponent({ filter: i => i.user.id === user.id, time: 60000 });
                answer = response.values.join(', ');
                await response.update({ content: `✅ **${q.question}**: ${answer}`, embeds: [], components: [] });
            } catch (e) {
                answer = "No response (Timed out)";
                await msg.edit({ content: `❌ **${q.question}**: Timed out`, components: [] });
            }

        } else {
            // Text Question -> Need a button to trigger modal
            const btn = new ButtonBuilder().setCustomId(`btn_${q.id}`).setLabel('Answer Question').setStyle(ButtonStyle.Primary);

            const msg = await channel.send({
                embeds: [new EmbedBuilder().setDescription(`**${q.question}**`).setColor('Yellow')],
                components: [new ActionRowBuilder().addComponents(btn)]
            });

            try {
                const btnInteraction = await msg.awaitMessageComponent({ filter: i => i.user.id === user.id, time: 60000 });

                // Show Modal
                const modal = new ModalBuilder().setCustomId(`modal_${q.id}`).setTitle("Question");
                const input = new TextInputBuilder()
                    .setCustomId('answer')
                    .setLabel(q.question.substring(0, 45))
                    .setStyle(q.type === 'long' ? TextInputStyle.Paragraph : TextInputStyle.Short)
                    .setRequired(q.required);

                modal.addComponents(new ActionRowBuilder().addComponents(input));

                await btnInteraction.showModal(modal);

                // Wait for Modal Submit
                const modalSubmit = await btnInteraction.awaitModalSubmit({ time: 60000 }).catch(() => null);

                if (modalSubmit) {
                    answer = modalSubmit.fields.getTextInputValue('answer');
                    await modalSubmit.reply({ content: `✅ Saved`, ephemeral: true });
                    await msg.edit({ content: `✅ **${q.question}**: ${answer}`, embeds: [], components: [] });
                } else {
                    answer = "No response";
                    await msg.edit({ content: `❌ **${q.question}**: Timed out`, components: [] });
                }

            } catch (e) {
                answer = "No response (Timed out)";
                await msg.edit({ content: `❌ **${q.question}**: Timed out`, components: [] });
            }
        }

        answers.push({ question: q.question, answer });
    }

    // FINAL SUMMARY
    const summaryEmbed = new EmbedBuilder()
        .setTitle(`Ticket Application: ${user.username}`)
        .setColor('Green')
        .setDescription("Thank you. Staff will review your answers shortly.");

    answers.forEach(a => {
        summaryEmbed.addFields({ name: a.question, value: a.answer || "N/A" });
    });

    const closeButton = new ActionRowBuilder().addComponents(
        new ButtonBuilder().setCustomId('close-ticket').setLabel('Close').setStyle(ButtonStyle.Danger).setEmoji('🔒'),
        new ButtonBuilder().setCustomId('claim-ticket').setLabel('Claim').setStyle(ButtonStyle.Secondary).setEmoji('👋')
    );

    await channel.send({ embeds: [summaryEmbed], components: [closeButton] });

    // Ping Staff at the end
    // We assume guildConfig is fetched or we fetch again. Optimization: Pass config.
    const guildConfig = await GuildConfig.findOne({ guildId: channel.guild.id });
    if (guildConfig && guildConfig.supportRole) {
        await channel.send({ content: `<@&${guildConfig.supportRole}>` }).then(msg => setTimeout(() => msg.delete().catch(() => { }), 1000));
    }
}
