const { EmbedBuilder } = require('discord.js');
const Ticket = require('../../database/schemas/Ticket');

module.exports = {
    data: {
        name: 'claim-ticket'
    },
    async execute(interaction, client) {
        await interaction.deferReply({ ephemeral: true });

        const ticket = await Ticket.findOne({ channelId: interaction.channel.id });
        if (!ticket) return interaction.editReply('This ticket is not in the database.');

        if (ticket.claimedBy) {
            return interaction.editReply(`Ticket is already claimed by <@${ticket.claimedBy}>.`);
        }

        ticket.claimedBy = interaction.user.id;
        await ticket.save();

        // Update Permissions: Add Claimer (if not already), maybe remove others or update embed
        // For now, just announce

        await interaction.channel.send({ content: `👋 Ticket claimed by ${interaction.user}!` });
        await interaction.editReply({ content: 'You claimed this ticket.' });
    }
};
