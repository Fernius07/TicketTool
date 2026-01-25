const mongoose = require('mongoose');

const guildConfigSchema = new mongoose.Schema({
    guildId: { type: String, required: true, unique: true },
    ticketCategory: { type: String, default: null }, // Default category for tickets
    adminRole: { type: String, default: null }, // Role to manage bot
    supportRole: { type: String, default: null }, // Role to see tickets
    transcriptChannel: { type: String, default: null }, // Channel to send transcripts
    ticketCounter: { type: Number, default: 0 },
});

module.exports = mongoose.model('GuildConfig', guildConfigSchema);
