const mongoose = require('mongoose');

const transcriptSchema = new mongoose.Schema({
    ticketId: { type: String, required: true, unique: true }, // UUID or ChannelID-Time
    guildId: { type: String, required: true },
    channelName: { type: String },
    openerId: { type: String },
    closedBy: { type: String },
    messages: [{
        authorId: String,
        authorName: String,
        authorAvatar: String,
        content: String,
        timestamp: Date,
        attachments: [String],
        embeds: [Object] // Basic store of embed data
    }],
    createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Transcript', transcriptSchema);
