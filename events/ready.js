const client = require("../index");
const {
    colors
} = require("foguetecolors");
const {
    ActivityType
} = require("discord.js");
const {
    status
  } = require("../settings/config");

client.on("ready", async () => {

    console.log(
        colors.gray(`Conectado como:  ${client.user.tag} / ${client.user.id}`)
    );

    client.user.setActivity({
        name: status,
        type: ActivityType.Watching,
    });
});