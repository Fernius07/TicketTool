const mongoose = require('mongoose');

const panelSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true },
    title: { type: String, default: "Create a Ticket" },
    description: { type: String, default: "Click the button below to open a ticket." },
    buttonText: { type: String, default: "Open Ticket" },
    buttonStyle: { type: String, default: "Primary" }, // Primary, Secondary, Success, Danger
    emoji: { type: String, default: "🎫" },
    categoryTarget: { type: String, default: null }, // Override default category if set
    namingPattern: { type: String, default: "ticket-{id}" },
    allowedRoles: [{ type: String }],
    form: [{
        id: { type: String },
        question: { type: String, required: true },
        type: { type: String, enum: ['short', 'long', 'select', 'multiselect'], default: 'short' },
        options: [{ type: String }],
        required: { type: Boolean, default: true }
    }], // Roles allowed to open this type
});

module.exports = mongoose.model('Panel', panelSchema);
