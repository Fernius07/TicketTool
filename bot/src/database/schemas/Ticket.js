const mongoose = require('mongoose');

const ticketSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true, unique: true },
    starterId: { type: String, required: true }, // User who created ticket
    ticketId: { type: Number, required: true }, // Simple ID like #001
    panelId: { type: String }, // Which panel it came from
    type: { type: String, default: 'support' },
    claimedBy: { type: String, default: null },
    closed: { type: Boolean, default: false },
    closedBy: { type: String, default: null },
    createdAt: { type: Date, default: Date.now },
});

module.exports = mongoose.model('Ticket', ticketSchema);
