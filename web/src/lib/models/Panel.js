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
    form: [{
        id: { type: String }, // simple unique id for the question
        question: { type: String, required: true },
        type: { type: String, enum: ['short', 'long', 'select', 'multiselect'], default: 'short' },
        options: [{ type: String }], // For select/multiselect
        required: { type: Boolean, default: true }
    }],
});

export default mongoose.models.Panel || mongoose.model('Panel', panelSchema);
