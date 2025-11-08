const {
    EmbedBuilder,
    ApplicationCommandType,
    ActionRowBuilder,
    StringSelectMenuBuilder, 
    ChannelType,
  } = require("discord.js");
  
  module.exports = {
    // options
    name: "ticket",
    aliases: [],
    description: "Abre um ticket no servidor.",
    userPermissions: ["ManageGuild"],
    botPermissions: ["ManageGuild"],
    category: "Config",
    cooldown: 10,
    type: ApplicationCommandType.ChatInput,
  
    // command start
    /**
     *
     * @param {BOT} client
     * @param {CommandInteraction} interaction
     */
    run: async (client, interaction) => {
  
      const painel = new ActionRowBuilder().addComponents(
        new StringSelectMenuBuilder()
          .setCustomId("painel_ticket")
          .setPlaceholder("➡️ Clique aqui para selecionar...")
          .addOptions(
            {
              label: "Recrutamento Mecânica",
              description: "Quer Trabalhar para Melhor Mecanica da Cidade? Clique Aqui!",
              value: "opc1",
              emoji: '<:4298eventer:1355183463350931477>',
            },
            {
              label: "Parcerias Cidade",
              description: "Quer ser Nosso Parceiro e Ter Beneficios Exclusivos? Clique Aqui!",
              value: "opc4",
              emoji: '<:4298eventer:1355183463350931477>',
            },
            {
              label: "Reclamações ou Denuncias",
              description: "Quer Relatar um Caso Errado que Ocorreu conosco! Clique Aqui",
              value: "opc2",
              emoji: '<:4298eventer:1355183463350931477>',
            },
            {
              label: "Solicitar UP",
              description: "Quer Solicitar seu UP dentro da Mecanica? Clique Aqui!",
              value: "opc3",
              emoji: '<:4298eventer:1355183463350931477>',
            },
            {
              label: "Fale com o Alto Escalão",
              description: "Quer Falar Diretamente com Alto Escalão? Clique Aqui!",
              value: "opc5",
              emoji: '<:4298eventer:1355183463350931477>',
            },
            {
              label: "Resetar Escolha",
              description: "Resetar Seus Escolha.",
              value: "opc6",
              emoji: '<:1297948394047799398:1341854261214183496>',
            }
          )
      );
  
      interaction.followUp({
        content: `**${interaction.user}**, a mensagem foi enviada!`,
        ephemeral: true,
      }).then(i => setTimeout(() => i.delete(), 2500))
  
      const embed = new EmbedBuilder()
        .setAuthor({
            name: interaction.guild.name,
            iconURL: interaction.guild.iconURL({ dynamic: true })
        })
        .setDescription(`**Sistema de Ticket Automatico da AutoSport Norte! **\n\nPara obter **ATENDIMENTO** abra um ticket selecionando no menu abaixo. Lembrando que o Atendimento não é de imediato, então por favor tenha paciência!`)
  
      interaction.channel.send({ embeds: [embed], components: [painel] });
    },
  };
  