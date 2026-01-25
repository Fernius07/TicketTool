module.exports = {
    name: 'interactionCreate',
    async execute(interaction, client) {
        if (interaction.isChatInputCommand()) {
            const { commands } = client;
            const command = commands.get(interaction.commandName);
            if (!command) return;

            try {
                await command.execute(interaction, client);
            } catch (error) {
                console.error(error);
                await interaction.reply({
                    content: 'Something went wrong while executing this command...',
                    ephemeral: true
                });
            }
        } else if (interaction.isButton()) {
            const { buttons } = client;
            // Handle dynamic IDs (e.g., ticket-create, close-123)
            // Simplified match: check if ID starts with key, or exact match
            // For now, let's assume exact match or special logic in handler
            const { customId } = interaction;
            const button = buttons.get(customId);

            if (!button) {
                // If not found, maybe it's dynamic?
                // We'll handle that logic later or inside specific buttons
                // For now, return error
                return new Error('There is no code for this button.');
            }

            try {
                await button.execute(interaction, client);
            } catch (err) {
                console.error(err);
            }
        } else if (interaction.isStringSelectMenu()) {
            const { selectMenus } = client;
            const { customId } = interaction;
            const menu = selectMenus.get(customId);
            if (!menu) return new Error('There is no code for this select menu.');

            try {
                await menu.execute(interaction, client);
            } catch (err) {
                console.error(err);
            }
        }
    }
};
