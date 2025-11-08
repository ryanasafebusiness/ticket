const { EmbedBuilder } = import("discord.js");
const fs = require("fs");
const BOT = require("./Client");
const { colors } = require("foguetecolors");

/**
*
* @param {BOT} client
*/

module.exports = async (client) => {
  var startTime = Date.now();
  const { guildID } = client.config;

  try {
      console.log(colors.blue("Iniciando a Handler de SlashCommands"));

      var cmdSlashTime = Date.now();

      let arrayOfcommands = [];
      fs.readdirSync("./Commands/Slash").forEach((cmd) => {
          let commands = fs
              .readdirSync(`./Commands/Slash/${cmd}/`)
              .filter((file) => file.endsWith(".js"));
          for (cmds of commands) {
              let pull = require(`../Commands/Slash/${cmd}/${cmds}`);
              if (pull.name) {
                  client.commands.set(pull.name, pull);
                  arrayOfcommands.push(pull);
              } else {
                  continue;
              }
          }
      });
      client.on("ready", async () => {
          // pra comandos globais:
          // await client.application.commands.set(arrayOfcommands);
          
          // for guild commands
          if (guildID) {
              client.guilds.cache.get(guildID).commands.set(arrayOfcommands);
          }
      });
      cmdSlashTime = ((Date.now() - cmdSlashTime) / 60).toFixed(5);
      console.log(
          colors.blue(`Handler de SlashsCommands iniciada com `) +
          colors.cyan(
              `${cmdSlashTime}s. Foram carregados ${client.commands.size} Slashs`
          )
      );
  } catch (e) {
      console.log(
          colors.pink("Ocorreu um erro ao iniciar a Handler de SlashCommands: "),
          colors.red(e)
      );
  }

  try {
      console.log(colors.blue("Iniciando a Handler de eventos"));

      var eventTime = Date.now();

      fs.readdirSync("./events/").forEach((file) => {
          const events = fs
              .readdirSync("./events/")
              .filter((file) => file.endsWith(".js"));
          for (let file of events) {
              let pull = require(`../events/${file}`);
              if (pull) {
                  client.events.set(file, pull);
              }
          }
      });

      eventTime = ((Date.now() - eventTime) / 60).toFixed(5);

      console.log(
          colors.blue(`Handler de eventos iniciada com `) +
          colors.cyan(`${eventTime}s.`)
      );
  } catch (e) {
      console.log(
          colors.pink("Ouve um erro ao executar a Handler de Eventos: "),
          colors.red(e)
      );
    }

  try {
    console.log(colors.blue("Iniciando a conexão com a Database"));

    var dbTime = Date.now();

    dbTime = ((Date.now() - dbTime) / 60).toFixed(5);

    console.log(
        colors.blue(`Conexão com a Database iniciada com `) +
        colors.cyan(`${dbTime}s.`)
    );
} catch (e) {
    console.log(
        colors.pink("Ouve um erro ao iniciar a conexão com a Database: "),
        colors.red(e)
    );
}

  startTime = ((Date.now() - startTime) / 60).toFixed(5);

  console.log(
      colors.green(`Motor do bot completada com `) + colors.cyan(startTime)
  );
};