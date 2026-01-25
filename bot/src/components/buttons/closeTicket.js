const { EmbedBuilder, AttachmentBuilder } = require('discord.js');
const Ticket = require('../../database/schemas/Ticket');
const Transcript = require('../../database/schemas/Transcript');

module.exports = {
    data: {
        name: 'close-ticket'
    },
    async execute(interaction, client) {
        await interaction.deferReply();

        const channel = interaction.channel;
        const ticketConfig = await Ticket.findOne({ channelId: channel.id });

        if (!ticketConfig) {
            return interaction.editReply({ content: 'Ticket not found in database. You can manually delete this channel.' });
        }

        if (ticketConfig.closed) {
            return interaction.editReply({ content: 'Ticket is already closed.' });
        }

        // Generate Transcript (Basic)
        // In a real app, we would fetch all messages.
        // Discord limit: fetch only fetches last 100. Need loop for full history.
        // For this demo, we fetch last 100.

        const messages = await channel.messages.fetch({ limit: 100 });
        const transcriptMessages = messages.reverse().map(m => ({
            authorId: m.author.id,
            authorName: m.author.username, // Should store current name
            content: m.content,
            timestamp: m.createdAt,
            attachments: m.attachments.map(a => a.url),
        }));

        const transcript = new Transcript({
            ticketId: ticketConfig.ticketId,
            guildId: interaction.guild.id,
            channelName: channel.name,
            openerId: ticketConfig.starterId,
            closedBy: interaction.user.id,
            messages: transcriptMessages
        });

        await transcript.save();

        // Update Ticket
        ticketConfig.closed = true;
        ticketConfig.closedBy = interaction.user.id;
        await ticketConfig.save();

        await interaction.editReply({ content: 'Ticket closed. Creating transcript and deleting channel in 5 seconds...' });

        // Delete channel
        setTimeout(() => {
            channel.delete().catch(err => console.log('Channel likely already deleted.'));
        }, 5000);
    }
};
