const Discord = require("discord.js");
const { ApplicationCommandOptionType } = require("discord.js");
const client = require("..");
const { cooldown } = require("../handlers/functions");
const { firebase } = require("../settings/config.json");

client.on("interactionCreate", async (interaction) => {

    if (interaction.isChatInputCommand()) {
        await interaction.deferReply({
            ephemeral: false
        }).catch((e) => {});
        const cmd = client.commands.get(interaction.commandName);
        if (!cmd)
            return interaction.followUp({
                content: `${interaction.user}, o comando \`${interaction.commandName}\` não foi encontrado!`,
            });
        const args = [];
        for (let option of interaction.options.data) {
            if (option.type === ApplicationCommandOptionType.Subcommand) {
                if (option.name) args.push(option.name);
                option.options?.forEach((x) => {
                    if (x.value) args.push(x.value);
                });
            } else if (option.value) args.push(option.value);
        }
        interaction.member = interaction.guild.members.cache.get(
            interaction.user.id
        );
        if (cmd) {
            // checking user perms
            if (!interaction.member.permissions.has(cmd.userPermissions || [])) {
                return message.reply({
                    content: `${message.author}, você deve ter a permissão \`${cmd.userPermissions}\` para usar o comando \`${cmd.name}\`!`,
                });
            } else if (
                !interaction.guild.members.me.permissions.has(cmd.botPermissions || [])
            ) {
                return interaction.followUp({
                    content: `${interaction.user}, eu devo ter a permissão \`${cmd.botPermissions}\` para usar o comando \`${cmd.name}\`!`,
                });
            } else if (cooldown(interaction, cmd)) {
                return interaction.followUp({
                    content: `${interaction.user}, você deve esperar \`${cooldown(interaction, cmd).toFixed()}\` segundos para usar outro comando!`,
                });
            } else {
                cmd.run(client, interaction, args);
            }
        }
    }

    if (interaction.isContextMenuCommand()) {
        await interaction.deferReply({
            ephemeral: true
        }).catch((e) => {});
        const command = client.commands.get(interaction.commandName);
        if (command) command.run(client, interaction, firebase);
    }
});