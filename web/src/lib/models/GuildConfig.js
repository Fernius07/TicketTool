import mongoose from 'mongoose';

const guildConfigSchema = new mongoose.Schema({
    guildId: { type: String, required: true, unique: true },
    ticketCategory: { type: String, default: null },
    adminRole: { type: String, default: null },
    supportRole: { type: String, default: null },
    transcriptChannel: { type: String, default: null },
    ticketCounter: { type: Number, default: 0 },
});

export default mongoose.models.GuildConfig || mongoose.model('GuildConfig', guildConfigSchema);
