import mongoose from 'mongoose';

const panelSchema = new mongoose.Schema({
    guildId: { type: String, required: true },
    channelId: { type: String, required: true },
    messageId: { type: String, required: true },
    title: { type: String, default: "Create a Ticket" },
    description: { type: String, default: "Click the button below to open a ticket." },
    buttonText: { type: String, default: "Open Ticket" },
    buttonStyle: { type: String, default: "Primary" },
    emoji: { type: String, default: "🎫" },
    categoryTarget: { type: String, default: null },
    namingPattern: { type: String, default: "ticket-{id}" },
    allowedRoles: [{ type: String }],
});

export default mongoose.models.Panel || mongoose.model('Panel', panelSchema);
