const {
  CommandInteraction
} = require("discord.js");
const BOT = require("../../../handlers/Client");

const moment = require("moment");
require("moment-duration-format");

module.exports = {
  // options
  name: "uptime",
  aliases: ["up"],
  description: `Veja o tempo que o BOT está online.`,
  userPermissions: ["SEND_MESSAGES"],
  botPermissions: ["SEND_MESSAGES"],
  category: "Information",
  cooldown: 10,
  
  // command start
  /**
   *
   * @param {BOT} client
   * @param {CommandInteraction} interaction
   */
  run: async (client, interaction) => {
      const duration = moment
          .duration(client.uptime)
          .format(" D [dias], H [horas], m [mins], s [secs]");

      interaction.followUp({
          content: `eu estou online à ${duration}`,
      });
  },
};