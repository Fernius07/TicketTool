const { REST } = require('@discordjs/rest');
const { Routes } = require('discord-api-types/v9');
const fs = require('fs');

module.exports = (client) => {
    client.handleCommands = async () => {
        const commandFolders = fs.readdirSync('./src/commands');
        for (const folder of commandFolders) {
            const commandFiles = fs.readdirSync(`./src/commands/${folder}`).filter(file => file.endsWith('.js'));

            const { commands, commandArray } = client;
            for (const file of commandFiles) {
                const command = require(`../../commands/${folder}/${file}`);
                commands.set(command.data.name, command);
                commandArray.push(command.data.toJSON());
                console.log(`Command: ${command.data.name} has been loaded!`);
            }
        }

        const clientId = process.env.CLIENT_ID;
        const guildId = process.env.GUILD_ID;
        const rest = new REST({ version: '9' }).setToken(process.env.DISCORD_TOKEN);

        try {
            console.log('Started refreshing application (/) commands.');

            // If GUILD_ID is provided, register properly for dev, else global
            if (guildId) {
                await rest.put(Routes.applicationGuildCommands(clientId, guildId), {
                    body: client.commandArray,
                });
            } else {
                await rest.put(Routes.applicationCommands(clientId), {
                    body: client.commandArray,
                });
            }

            console.log('Successfully reloaded application (/) commands.');
        } catch (error) {
            console.error(error);
        }
    };
};
