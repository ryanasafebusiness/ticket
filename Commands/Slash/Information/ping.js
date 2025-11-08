const {
  CommandInteraction
} = require("discord.js");
const BOT = require("../../../handlers/Client");

module.exports = {
  // options
  name: "ping",
  description: `Veja o Ping que o BOT está!`,
  userPermissions: ["SendMessages"],
  botPermissions: ["SendMessages"],
  category: "Information",
  cooldown: 10,
  // command start
  /**
   *
   * @param {BOT} client
   * @param {CommandInteraction} interaction
   */
  run: async (client, interaction) => {

      let start = Date.now();

      await interaction.followUp({
          content: `aguarde um momento!`,
      });
      let end = Date.now();

      interaction
          .editReply({
              content: `O meu ping é: **${Math.round(client.ws.ping)}ms**.\nO ping da mensagem é: **${end - start}ms**.`,}).catch((e) => interaction.followUp(e));
            },
          };