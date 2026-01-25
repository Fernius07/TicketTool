import mongoose from 'mongoose';

const transcriptSchema = new mongoose.Schema({
    ticketId: { type: String, required: true, unique: true },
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
        embeds: [Object]
    }],
    createdAt: { type: Date, default: Date.now }
});

export default mongoose.models.Transcript || mongoose.model('Transcript', transcriptSchema);
