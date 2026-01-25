import mongoose from 'mongoose';

const ticketSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    starterId: { type: String, required: true },
    ticketId: { type: Number, required: true },
    panelId: { type: String },
    type: { type: String, default: 'support' },
    claimedBy: { type: String, default: null },
    closed: { type: Boolean, default: false },
    closedBy: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
});

export default mongoose.models.Ticket || mongoose.model('Ticket', ticketSchema);
