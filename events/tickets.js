const Discord = require("discord.js");
const {
  ApplicationCommandOptionType,
  messageLink, AttachmentBuilder, StringSelectMenuBuilder, ChannelType, EmbedBuilder, ActionRowBuilder, ButtonBuilder, ButtonStyle, PermissionsBitField
} = require("discord.js");
const client = require("..");
const { ticket } = require("../settings/config");
const transcript = require('discord-html-transcripts')

client.on("interactionCreate", async (interaction) => {

  var db = client.db;

  if (interaction.isStringSelectMenu()) {
    if (interaction.customId === "painel_ticket") {
      let opc = interaction.values[0]
      if (opc === "opc1") {

        const ticketUserSnapshotSup = await db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserSup = ticketUserSnapshotSup.val();
        
        const ticketUserSnapshotVip = await db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserVip = ticketUserSnapshotVip.val();
        
        const ticketUserSnapshotDenuncia = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenuncia = ticketUserSnapshotDenuncia.val();
        
        const ticketUserSnapshotRevisao = await db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserRevisao = ticketUserSnapshotRevisao.val();
        
        const ticketUserSnapshotDenunciaStaff = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenunciaStaff = ticketUserSnapshotDenunciaStaff.val();
        
        // Verifica se algum dos valores retornados é igual ao ID do usuário
        const hasOpenTicket = [ticketUserSup, ticketUserVip, ticketUserDenuncia, ticketUserRevisao, ticketUserDenunciaStaff].includes(interaction.user.id);
        
        if (hasOpenTicket) {
          await interaction.reply({
            content: `Você já tem um ticket aberto, encerre ele primeiro para iniciar um novo`,
            ephemeral: true
          });
        } else {
          interaction.guild.channels.create({
            name: "Recrutamento-" + interaction.user.username,
            type: ChannelType.GuildText,
            parent: ticket.CategoriaSup,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel], 
              },
              {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.SendVoiceMessages, PermissionsBitField.Flags.AttachFiles],  
              },
              ...ticket.CargosSuporte.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages], 
              })),
              ...ticket.CargosVerTicket.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
              }))
              
            ],
          }).then((ch) => {
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ user_id: interaction.user.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ channel_id: ch.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ inicio: Math.floor(Date.now() / 1000)})

            interaction.reply({ content: `${interaction.user}, seu ticket foi aberto em: ${ch}!`, ephemeral: true });
            let embed = new EmbedBuilder()
              .setAuthor({
                name: `Ticket criado com sucesso! 📌`,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true })
              })
              .setDescription(`Todos os responsáveis pelo ticket já estão cientes da abertura
                Evite chamar alguém via DM, basta aguardar alguém já irá lhe atender...
                
                **__Categoria Escolhida:__**
                \`\`\`INI
                [🙋 Recrutamento AutoSport Norte]\`\`\`
                
                Caso deseje cancelar ou sair, basta __clicar no botão vermelho__.
                Lembrando que __botões cinzas__ são exclusivos para staffs!
                
                \`DESCREVA O MOTIVO DO CONTATO COM O MÁXIMO DE DETALHES POSSÍVEIS QUE ALGUM RESPONSÁVEL JÁ IRÁ LHE ATENDER!\``);

            let components = [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("chamar_membro")
                  .setEmoji(ticket.EmojiChamar_Membro)
                  .setLabel("Chamar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("adicionar_membro")
                  .setEmoji(ticket.EmojiAdicionar_Membro)
                  .setLabel("Adicionar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("remover_membro")
                  .setEmoji(ticket.EmojiRemover_Membro)
                  .setLabel("Remover Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("mover_ticket")
                  .setEmoji(ticket.EmojiMover_Ticket)
                  .setLabel("Mover Ticket")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("trocar_nome_canal")
                  .setEmoji(ticket.EmojiTrocar_Nome_Canal)
                  .setLabel("Trocar Nome do Canal")
                  .setStyle(ButtonStyle.Secondary)
              ),
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("sair_ou_cancelar")
                  .setEmoji(ticket.EmojiSair_ou_Cancelar)
                  .setLabel("Sair ou Cancelar")
                  .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                  .setCustomId("assumir")
                  .setEmoji(ticket.EmojiAssumir)
                  .setLabel("Assumir")
                  .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                  .setCustomId("finalizar_ticket")
                  .setEmoji(ticket.EmojiFinalizar_Ticket)
                  .setLabel("Finalizar Ticket")
                  .setStyle(ButtonStyle.Success)
              )
            ];

            ch.send({
              content: `${interaction.user}`,
              embeds: [embed],
              components: components
            }).then(m => {
              m.pin();
            });
          });
        }
      } else if (opc === "opc2") {
        
        const ticketUserSnapshotSup = await db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserSup = ticketUserSnapshotSup.val();
        
        const ticketUserSnapshotVip = await db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserVip = ticketUserSnapshotVip.val();
        
        const ticketUserSnapshotDenuncia = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenuncia = ticketUserSnapshotDenuncia.val();
        
        const ticketUserSnapshotRevisao = await db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserRevisao = ticketUserSnapshotRevisao.val();
        
        const ticketUserSnapshotDenunciaStaff = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenunciaStaff = ticketUserSnapshotDenunciaStaff.val();
        
        // Verifica se algum dos valores retornados é igual ao ID do usuário
        const hasOpenTicket = [ticketUserSup, ticketUserVip, ticketUserDenuncia, ticketUserRevisao, ticketUserDenunciaStaff].includes(interaction.user.id);
        
        if (hasOpenTicket) {
          await interaction.reply({
            content: `Você já tem um ticket aberto, encerre ele primeiro para iniciar um novo`,
            ephemeral: true
          });
        } else {
          interaction.guild.channels.create({
            name: "Denuncia-" + interaction.user.username,
            type: ChannelType.GuildText,
            parent: ticket.CategoriaVip,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel], 
              },
              {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.SendVoiceMessages, PermissionsBitField.Flags.AttachFiles], 
              },
              ...ticket.CargoVipsDonate.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages], 
              })),
              
            ],
          }).then((ch) => {
            db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/`).update({ user_id: interaction.user.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/`).update({ channel_id: ch.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ inicio: Math.floor(Date.now() / 1000)})

            interaction.reply({ content: `${interaction.user}, seu ticket foi aberto em: ${ch}!`, ephemeral: true });
            let embed = new EmbedBuilder()
              .setAuthor({
                name: `Ticket criado com sucesso! 📌`,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true })
              })
              .setDescription(`Todos os responsáveis pelo ticket já estão cientes da abertura
                Evite chamar alguém via DM, basta aguardar alguém já irá lhe atender...
                
                **__Categoria Escolhida:__**
                \`\`\`INI
                [💰 Denuncias ou Reclamações]\`\`\`
                
                Caso deseje cancelar ou sair, basta __clicar no botão vermelho__.
                Lembrando que __botões cinzas__ são exclusivos para staffs!
                
                \`DESCREVA O MOTIVO DO CONTATO COM O MÁXIMO DE DETALHES POSSÍVEIS QUE ALGUM RESPONSÁVEL JÁ IRÁ LHE ATENDER!\``);

            let components = [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("chamar_membro")
                  .setEmoji(ticket.EmojiChamar_Membro)
                  .setLabel("Chamar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("adicionar_membro")
                  .setEmoji(ticket.EmojiAdicionar_Membro)
                  .setLabel("Adicionar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("remover_membro")
                  .setEmoji(ticket.EmojiRemover_Membro)
                  .setLabel("Remover Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("mover_ticket")
                  .setEmoji(ticket.EmojiMover_Ticket)
                  .setLabel("Mover Ticket")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("trocar_nome_canal")
                  .setEmoji(ticket.EmojiTrocar_Nome_Canal)
                  .setLabel("Trocar Nome do Canal")
                  .setStyle(ButtonStyle.Secondary)
              ),
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("sair_ou_cancelar")
                  .setEmoji(ticket.EmojiSair_ou_Cancelar)
                  .setLabel("Sair ou Cancelar")
                  .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                  .setCustomId("assumir")
                  .setEmoji(ticket.EmojiAssumir)
                  .setLabel("Assumir")
                  .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                  .setCustomId("finalizar_ticket")
                  .setEmoji(ticket.EmojiFinalizar_Ticket)
                  .setLabel("Finalizar Ticket")
                  .setStyle(ButtonStyle.Success)
              )
            ];

            ch.send({
              content: `${interaction.user}`,
              embeds: [embed],
              components: components
            }).then(m => {
              m.pin();
            });
          });
        }

      } else if (opc === "opc3") {
        
        const ticketUserSnapshotSup = await db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserSup = ticketUserSnapshotSup.val();
        
        const ticketUserSnapshotVip = await db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserVip = ticketUserSnapshotVip.val();
        
        const ticketUserSnapshotDenuncia = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenuncia = ticketUserSnapshotDenuncia.val();
        
        const ticketUserSnapshotRevisao = await db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserRevisao = ticketUserSnapshotRevisao.val();
        
        const ticketUserSnapshotDenunciaStaff = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenunciaStaff = ticketUserSnapshotDenunciaStaff.val();
        
        // Verifica se algum dos valores retornados é igual ao ID do usuário
        const hasOpenTicket = [ticketUserSup, ticketUserVip, ticketUserDenuncia, ticketUserRevisao, ticketUserDenunciaStaff].includes(interaction.user.id);
        
        if (hasOpenTicket) {
          await interaction.reply({
            content: `Você já tem um ticket aberto, encerre ele primeiro para iniciar um novo`,
            ephemeral: true
          });
        } else {
          interaction.guild.channels.create({
            name: "Upamento-" + interaction.user.username,
            type: ChannelType.GuildText,
            parent: ticket.CategoriaDenuncia,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel], 
              },
              {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.SendVoiceMessages, PermissionsBitField.Flags.AttachFiles], 
              },
              ...ticket.CargosSuporte.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages], 
              })),
              ...ticket.CargosVerTicket.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages],
              }))
              
            ],
          }).then((ch) => {
            db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/`).update({ user_id: interaction.user.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/`).update({ channel_id: ch.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ inicio: Math.floor(Date.now() / 1000)})
            
            interaction.reply({ content: `${interaction.user}, seu ticket foi aberto em: ${ch}!`, ephemeral: true });
            let embed = new EmbedBuilder()
              .setAuthor({
                name: `Ticket criado com sucesso! 📌`,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true })
              })
              .setDescription(`Todos os responsáveis pelo ticket já estão cientes da abertura
                Evite chamar alguém via DM, basta aguardar alguém já irá lhe atender...
                
                **__Categoria Escolhida:__**
                \`\`\`INI
                [🚨 Solicitação UP]\`\`\`
                
                Caso deseje cancelar ou sair, basta __clicar no botão vermelho__.
                Lembrando que __botões cinzas__ são exclusivos para staffs!
                
                \`DESCREVA O MOTIVO DO CONTATO COM O MÁXIMO DE DETALHES POSSÍVEIS QUE ALGUM RESPONSÁVEL JÁ IRÁ LHE ATENDER!\``);

            let components = [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("chamar_membro")
                  .setEmoji(ticket.EmojiChamar_Membro)
                  .setLabel("Chamar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("adicionar_membro")
                  .setEmoji(ticket.EmojiAdicionar_Membro)
                  .setLabel("Adicionar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("remover_membro")
                  .setEmoji(ticket.EmojiRemover_Membro)
                  .setLabel("Remover Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("mover_ticket")
                  .setEmoji(ticket.EmojiMover_Ticket)
                  .setLabel("Mover Ticket")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("trocar_nome_canal")
                  .setEmoji(ticket.EmojiTrocar_Nome_Canal)
                  .setLabel("Trocar Nome do Canal")
                  .setStyle(ButtonStyle.Secondary)
              ),
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("sair_ou_cancelar")
                  .setEmoji(ticket.EmojiSair_ou_Cancelar)
                  .setLabel("Sair ou Cancelar")
                  .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                  .setCustomId("assumir")
                  .setEmoji(ticket.EmojiAssumir)
                  .setLabel("Assumir")
                  .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                  .setCustomId("finalizar_ticket")
                  .setEmoji(ticket.EmojiFinalizar_Ticket)
                  .setLabel("Finalizar Ticket")
                  .setStyle(ButtonStyle.Success)
              )
            ];

            ch.send({
              content: `${interaction.user}`,
              embeds: [embed],
              components: components
            }).then(m => {
              m.pin();
            });
          });
        }

      } else if (opc === "opc4") {
        
        const ticketUserSnapshotSup = await db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserSup = ticketUserSnapshotSup.val();
        
        const ticketUserSnapshotVip = await db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserVip = ticketUserSnapshotVip.val();
        
        const ticketUserSnapshotDenuncia = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenuncia = ticketUserSnapshotDenuncia.val();
        
        const ticketUserSnapshotRevisao = await db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserRevisao = ticketUserSnapshotRevisao.val();
        
        const ticketUserSnapshotDenunciaStaff = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenunciaStaff = ticketUserSnapshotDenunciaStaff.val();
        
        // Verifica se algum dos valores retornados é igual ao ID do usuário
        const hasOpenTicket = [ticketUserSup, ticketUserVip, ticketUserDenuncia, ticketUserRevisao, ticketUserDenunciaStaff].includes(interaction.user.id);
        
        if (hasOpenTicket) {
          await interaction.reply({
            content: `Você já tem um ticket aberto, encerre ele primeiro para iniciar um novo`,
            ephemeral: true
          });
        } else {
          interaction.guild.channels.create({
            name: "Parcerias-" + interaction.user.username,
            type: ChannelType.GuildText,
            parent: ticket.CategoriaRevisaoPunicao,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel], 
              },
              {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.SendVoiceMessages, PermissionsBitField.Flags.AttachFiles], 
              },
              ...ticket.CargoRevisarPunicao.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages], 
              })),
              
            ],
          }).then((ch) => {
            db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/`).update({ user_id: interaction.user.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/`).update({ channel_id: ch.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ inicio: Math.floor(Date.now() / 1000)})
            
            interaction.reply({ content: `${interaction.user}, seu ticket foi aberto em: ${ch}!`, ephemeral: true });
            let embed = new EmbedBuilder()
              .setAuthor({
                name: `Ticket criado com sucesso! 📌`,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true })
              })
              .setDescription(`Todos os responsáveis pelo ticket já estão cientes da abertura
                Evite chamar alguém via DM, basta aguardar alguém já irá lhe atender...
                
                **__Categoria Escolhida:__**
                \`\`\`INI
                [👮‍♂️ Parceria AutoSport Norte]\`\`\`
                
                Caso deseje cancelar ou sair, basta __clicar no botão vermelho__.
                Lembrando que __botões cinzas__ são exclusivos para staffs!
                
                \`DESCREVA O MOTIVO DO CONTATO COM O MÁXIMO DE DETALHES POSSÍVEIS QUE ALGUM RESPONSÁVEL JÁ IRÁ LHE ATENDER!\``);

            let components = [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("chamar_membro")
                  .setEmoji(ticket.EmojiChamar_Membro)
                  .setLabel("Chamar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("adicionar_membro")
                  .setEmoji(ticket.EmojiAdicionar_Membro)
                  .setLabel("Adicionar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("remover_membro")
                  .setEmoji(ticket.EmojiRemover_Membro)
                  .setLabel("Remover Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("mover_ticket")
                  .setEmoji(ticket.EmojiMover_Ticket)
                  .setLabel("Mover Ticket")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("trocar_nome_canal")
                  .setEmoji(ticket.EmojiTrocar_Nome_Canal)
                  .setLabel("Trocar Nome do Canal")
                  .setStyle(ButtonStyle.Secondary)
              ),
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("sair_ou_cancelar")
                  .setEmoji(ticket.EmojiSair_ou_Cancelar)
                  .setLabel("Sair ou Cancelar")
                  .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                  .setCustomId("assumir")
                  .setEmoji(ticket.EmojiAssumir)
                  .setLabel("Assumir")
                  .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                  .setCustomId("finalizar_ticket")
                  .setEmoji(ticket.EmojiFinalizar_Ticket)
                  .setLabel("Finalizar Ticket")
                  .setStyle(ButtonStyle.Success)
              )
            ];

            ch.send({
              content: `${interaction.user}`,
              embeds: [embed],
              components: components
            }).then(m => {
              m.pin();
            });
          });
        }

      } else if (opc === "opc5") {

        const ticketUserSnapshotSup = await db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserSup = ticketUserSnapshotSup.val();
        
        const ticketUserSnapshotVip = await db.ref(`servidores/${interaction.guild.id}/tickets/vip_e_donate/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserVip = ticketUserSnapshotVip.val();
        
        const ticketUserSnapshotDenuncia = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncia/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenuncia = ticketUserSnapshotDenuncia.val();
        
        const ticketUserSnapshotRevisao = await db.ref(`servidores/${interaction.guild.id}/tickets/revisao_puni/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserRevisao = ticketUserSnapshotRevisao.val();
        
        const ticketUserSnapshotDenunciaStaff = await db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/user_id`).once('value');
        const ticketUserDenunciaStaff = ticketUserSnapshotDenunciaStaff.val();
        
        // Verifica se algum dos valores retornados é igual ao ID do usuário
        const hasOpenTicket = [ticketUserSup, ticketUserVip, ticketUserDenuncia, ticketUserRevisao, ticketUserDenunciaStaff].includes(interaction.user.id);
        
        if (hasOpenTicket) {
          await interaction.reply({
            content: `Você já tem um ticket aberto, encerre ele primeiro para iniciar um novo`,
            ephemeral: true
          });
        } else {
          interaction.guild.channels.create({
            name: "staff-" + interaction.user.username,
            type: ChannelType.GuildText,
            parent: ticket.CategoriaDenuncieStaff,
            permissionOverwrites: [
              {
                id: interaction.guild.id,
                deny: [PermissionsBitField.Flags.ViewChannel], 
              },
              {
                id: interaction.user.id,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages, PermissionsBitField.Flags.SendVoiceMessages, PermissionsBitField.Flags.AttachFiles], 
              },
              ...ticket.CargoDenunciaStaff.map(roleId => ({
                id: roleId,
                allow: [PermissionsBitField.Flags.ViewChannel, PermissionsBitField.Flags.SendMessages], 
              })),
              
            ],
          }).then((ch) => {
            db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/`).update({ user_id: interaction.user.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/denuncias_staff/${interaction.user.id}/infos/`).update({ channel_id: ch.id})
            db.ref(`servidores/${interaction.guild.id}/tickets/sup_e_duvidas/${interaction.user.id}/infos/`).update({ inicio: Math.floor(Date.now() / 1000)})
            
            interaction.reply({ content: `${interaction.user}, seu ticket foi aberto em: ${ch}!`, ephemeral: true });
            let embed = new EmbedBuilder()
              .setAuthor({
                name: `Ticket criado com sucesso! 📌`,
                iconURL: interaction.user.displayAvatarURL({ dynamic: true })
              })
              .setDescription(`Todos os responsáveis pelo ticket já estão cientes da abertura
                Evite chamar alguém via DM, basta aguardar alguém já irá lhe atender...
                
                **__Categoria Escolhida:__**
                \`\`\`INI
                [📢 Alto Escalão - STAFF]\`\`\`
                
                Caso deseje cancelar ou sair, basta __clicar no botão vermelho__.
                Lembrando que __botões cinzas__ são exclusivos para staffs!
                
                \`DESCREVA O MOTIVO DO CONTATO COM O MÁXIMO DE DETALHES POSSÍVEIS QUE ALGUM RESPONSÁVEL JÁ IRÁ LHE ATENDER!\``);

            let components = [
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("chamar_membro")
                  .setEmoji(ticket.EmojiChamar_Membro)
                  .setLabel("Chamar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("adicionar_membro")
                  .setEmoji(ticket.EmojiAdicionar_Membro)
                  .setLabel("Adicionar Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("remover_membro")
                  .setEmoji(ticket.EmojiRemover_Membro)
                  .setLabel("Remover Membro")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("mover_ticket")
                  .setEmoji(ticket.EmojiMover_Ticket)
                  .setLabel("Mover Ticket")
                  .setStyle(ButtonStyle.Secondary),
                new ButtonBuilder()
                  .setCustomId("trocar_nome_canal")
                  .setEmoji(ticket.EmojiTrocar_Nome_Canal)
                  .setLabel("Trocar Nome do Canal")
                  .setStyle(ButtonStyle.Secondary)
              ),
              new ActionRowBuilder().addComponents(
                new ButtonBuilder()
                  .setCustomId("sair_ou_cancelar")
                  .setEmoji(ticket.EmojiSair_ou_Cancelar)
                  .setLabel("Sair ou Cancelar")
                  .setStyle(ButtonStyle.Danger),
                new ButtonBuilder()
                  .setCustomId("assumir")
                  .setEmoji(ticket.EmojiAssumir)
                  .setLabel("Assumir")
                  .setStyle(ButtonStyle.Primary),
                new ButtonBuilder()
                  .setCustomId("finalizar_ticket")
                  .setEmoji(ticket.EmojiFinalizar_Ticket)
                  .setLabel("Finalizar Ticket")
                  .setStyle(ButtonStyle.Success)
              )
            ];

            ch.send({
              content: `${interaction.user}`,
              embeds: [embed],
              components: components
            }).then(m => {
              m.pin();
            });
          });
        }
      } else if (opc === "opc6") {
        interaction.reply({ content: `${interaction.user}, as categorias foram resetadas, você já pode escolher uma nova!`, ephemeral: true });
      }
    }
  } else if (interaction.isButton()) {

    function hasAnyRole(member, rolesArray) {
      return rolesArray.some(roleId => member.roles.cache.has(roleId));
    }

    
    if (interaction.customId === "chamar_membro") {

      if (interaction.customId === "chamar_membro") {
        const member = await interaction.guild.members.fetch(interaction.user.id);
      
        if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate)|| hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
          try {
            await interaction.reply({
              content: `${interaction.user}, chamando o membro...`,
              ephemeral: true,
            });
      
            const ticketTypes = ["sup_e_duvidas", "vip_e_donate", "denuncia", "revisao_puni", "denuncias_staff"];
      
            const interactionChannelId = interaction.channel.id;
      
            let foundUser = null;
      
            for (const ticketType of ticketTypes) {
              const snapshot = await db.ref(`servidores/${interaction.guild.id}/tickets/${ticketType}`)
                .orderByChild('infos/channel_id')
                .equalTo(interactionChannelId)
                .once('value');
      
              const tickets = snapshot.val();
      
              if (tickets) {
                for (const userId in tickets) {
                  const ticketData = tickets[userId];
                  const ticketUserChannel = ticketData.infos.channel_id;
      
                  if (ticketUserChannel === interactionChannelId) {
                    foundUser = ticketData.infos.user_id;
                    break;
                  }
                }
              }
      
              if (foundUser) {
                break;
              }
            }
      
            if (foundUser) {
              const user = await interaction.guild.members.fetch(foundUser).catch(() => null);
      
              if (user) {
                await user.send(`Você está sendo chamado no seu ticket: <#${interactionChannelId}>`);
                await interaction.editReply({
                  content: `Mensagem enviada para o usuário: ${user.user.tag}`,
                  ephemeral: true
                });
              } else {
                await interaction.editReply({
                  content: `Usuário com ID ${foundUser} não encontrado no servidor.`,
                  ephemeral: true
                });
              }
            } else {
              await interaction.editReply({
                content: 'Nenhum ticket correspondente encontrado.',
                ephemeral: true
              });
            }
          } catch (error) {
            console.error(`Erro ao processar a interação: ${error}`);
            await interaction.editReply({
              content: 'Houve um erro ao processar sua solicitação.',
              ephemeral: true
            });
          }
      
        } else {
          await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
        }
      }
    }
    

    if (interaction.customId === "adicionar_membro") {

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate)|| hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
        
await interaction.reply({
        content: `${interaction.user}, mande o id de um membro para adicionar...`,
        ephemeral: true
      });

      const filter = m => m.author.id === interaction.user.id;
      const collector = interaction.channel.createMessageCollector({ filter, time: 60000, max: 1 });

      collector.on('collect', async m => {
        const memberId = m.content.trim();
        const member = interaction.guild.members.cache.get(memberId) || await interaction.guild.members.fetch(memberId).catch(() => null);

        if (member) {
          interaction.channel.permissionOverwrites.create(member, {
            ViewChannel: true,
            SendMessages: true
          }).then(() => {
            interaction.followUp({
              content: `Membro <@${member.id}> adicionado ao ticket!`,
              ephemeral: true
            });
          }).catch(err => {
            interaction.followUp({
              content: `Erro ao adicionar membro: ${err.message}`,
              ephemeral: true
            });
          });
        } else {
          interaction.followUp({
            content: `Membro não encontrado. Certifique-se de que o ID está correto.`,
            ephemeral: true
          });
        }

        m.delete();
      });

      collector.on('end', collected => {
        if (collected.size === 0) {
          interaction.followUp({
            content: `Tempo esgotado. Por favor, tente novamente.`,
            ephemeral: true
          });
        }
      });

      } else {
        await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
      }

      
    }

    if (interaction.customId === "remover_membro") {

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate)|| hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
      
        await interaction.reply({
        content: `${interaction.user}, mande o id de um membro para remover...`,
        ephemeral: true
      });

      const filter = m => m.author.id === interaction.user.id;
      const collector = interaction.channel.createMessageCollector({ filter, time: 60000, max: 1 });

      collector.on('collect', async m => {
        const memberId = m.content.trim();
        const member = interaction.guild.members.cache.get(memberId) || await interaction.guild.members.fetch(memberId).catch(() => null);

        if (member) {
          interaction.channel.permissionOverwrites.create(member, {
            ViewChannel: false,
            SendMessages: false
          }).then(() => {
            interaction.followUp({
              content: `Membro <@${member.id}> removido do ticket!`,
              ephemeral: true
            });
          }).catch(err => {
            interaction.followUp({
              content: `Erro ao remover o membro: ${err.message}`,
              ephemeral: true
            });
          });
        } else {
          interaction.followUp({
            content: `Membro não encontrado. Certifique-se de que o ID está correto.`,
            ephemeral: true
          });
        }

        m.delete();
      });

      collector.on('end', collected => {
        if (collected.size === 0) {
          interaction.followUp({
            content: `Tempo esgotado. Por favor, tente novamente.`,
            ephemeral: true
          });
        }
      });
        
      } else {
        await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
      }
    }

    if (interaction.customId === "mover_ticket") {
      const member = await interaction.guild.members.fetch(interaction.user.id);
    
      if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate)|| hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
        const categories = Array.from(
          interaction.guild.channels.cache
            .filter(c => c.type === ChannelType.GuildCategory && ticket.CategoriaAparece.includes(c.id))
            .values()
        );
    
        const categoryChunks = [];
    
        for (let i = 0; i < categories.length; i += 25) {
          categoryChunks.push(categories.slice(i, i + 25));
        }
    
        const menus = categoryChunks.map((chunk, index) => {
          return new StringSelectMenuBuilder()
            .setCustomId(`categoria_select_${index}`)
            .setPlaceholder("Selecione uma categoria")
            .addOptions(
              chunk.map(category => ({
                label: category.name,
                value: category.id
              }))
            );
        });
    
        const actionRows = menus.map(menu => new ActionRowBuilder().addComponents(menu));
    
        await interaction.reply({
          content: "Selecione a nova categoria para mover o ticket:",
          components: actionRows,
          ephemeral: true,
          fetchReply: true
        });
      } else {
        await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
      }
    }
    
    client.on('interactionCreate', async interaction => {
      if (!interaction.isStringSelectMenu()) return;
    
      if (interaction.customId.startsWith("categoria_select")) {
        if (interaction.replied || interaction.deferred) {
          console.warn('Tentativa de responder a uma interação que já foi reconhecida.');
          return;
        }
    
        try {
          await interaction.deferReply();
    
          const newCategoryId = interaction.values[0];
          const newCategory = interaction.guild.channels.cache.get(newCategoryId);
    
          if (!newCategory || newCategory.type !== ChannelType.GuildCategory) {
            const msg = await interaction.editReply({ content: "Categoria inválida selecionada." });
            setTimeout(() => {
              msg.delete().catch(console.error);
            }, 10000);
            return;
          }
    
      try {

        const channel = interaction.channel;
        const permissionsOverwrites = channel.permissionOverwrites.cache;

        for (const [roleId, permissionOverwrite] of permissionsOverwrites) {
            if (channel.guild.roles.cache.has(roleId)) {
                await channel.permissionOverwrites.delete(roleId);
            }
        }

        await channel.permissionOverwrites.edit(interaction.guild.id, {
          ViewChannel: false
      });

        const updatedChannel = await channel.setParent(newCategoryId, { lockPermissions: false });

        if (!updatedChannel) {
            throw new Error('Não foi possível mover o canal para a nova categoria.');
        }

        const categoryPermissions = {
          [ ticket.CategoriaVip ]: ticket.CargoVipsDonate,
          [ ticket.CategoriaRevisaoPunicao ]: ticket.CargoRevisarPunicao,
          [ ticket.CategoriaDenuncieStaff ]: ticket.CargoDenunciaStaff
      };

      const rolesToAdd = categoryPermissions[newCategoryId] || [];

      for (const roleId of rolesToAdd) {
          await updatedChannel.permissionOverwrites.edit(roleId, {
            ViewChannel: true,
            SendMessages: true,
            ManageMessages: true,
            EmbedLinks: true,
            AttachFiles: true,
            ReadMessageHistory: true,
          });
      }

        const msg = await interaction.editReply({ content: `O canal foi movido para a nova categoria: ${updatedChannel.parent.name}` });

        setTimeout(() => {
            msg.delete().catch(console.error);
        }, 10000);
          } catch (err) {
            console.error('Erro ao mover o canal:', err);
            if (!interaction.replied && !interaction.deferred) {
              const msg = await interaction.editReply({ content: "Ocorreu um erro ao mover o canal." });
              setTimeout(() => {
                msg.delete().catch(console.error);
              }, 10000);
            }
          }
        } catch (err) {
          if (err.code === 10062) {
            console.error('Erro: Interação desconhecida.');
          } else {
            console.error('Erro ao processar a interação:', err);
          }
        }
      }
    });
    

    if (interaction.customId === "trocar_nome_canal") {

      const member = await interaction.guild.members.fetch(interaction.user.id);

      if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate)|| hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
        
await interaction.reply({
        content: `${interaction.user}, por favor, digite o novo nome do canal em 30 segundos.`,
        ephemeral: true
      });

      const filter = m => m.author.id === interaction.user.id;

      const collector = interaction.channel.createMessageCollector({
        filter,
        time: 30000,
      });
    
      collector.on('collect', async message => {
        const newChannelName = "Ticket - " + message.content;
    
        try {
          await interaction.channel.setName(newChannelName);

          const successMessage = await interaction.channel.send({
            content: `Nome do canal alterado para: ${newChannelName}`,
          });
          
          setTimeout(() => {
            successMessage.delete().catch(console.error);
          }, 10000); 
   
          await message.delete();
        } catch (error) {
          console.error('Erro ao alterar o nome do canal:', error);
          const errorMessage = await interaction.channel.send({
            content: `Ocorreu um erro ao alterar o nome do canal.`,
          });
          
          setTimeout(() => {
            errorMessage.delete().catch(console.error);
          }, 10000); 
        }
      
        collector.stop();
      });
    
      collector.on('end', (collected, reason) => {
        if (reason === 'time') {
          interaction.channel.send({
            content: 'Tempo esgotado',
          }).then(msg => {
          
            setTimeout(() => {
              msg.delete().catch(console.error);
            }, 10000); 
          });
        }
      });
        
      } else {
        await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
      }

      
    }
    

    if (interaction.customId === "sair_ou_cancelar") {
      
      const member = interaction.guild.members.cache.get(interaction.user.id);
      if (member) {
        const channel = interaction.channel;
        channel.permissionOverwrites.edit(member, {
          ViewChannel: false,
          SendMessages: false,
        }).catch(error => {
          console.error('Erro ao remover permissões:', error);
        });
      }

      interaction.reply({ content: `${interaction.user} voce saiu do canal...`, ephemeral: true });

      interaction.channel.send(`${interaction.user} saiu do canal...`)
    }

    if (interaction.customId === "assumir") {
      const member = await interaction.guild.members.fetch(interaction.user.id);
    
      if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate) || hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
        
        try {
          const ticketTypes = ["sup_e_duvidas", "vip_e_donate", "denuncia", "revisao_puni", "denuncias_staff"];
          
          const initialReply = await interaction.reply({
            content: `${interaction.user}, assumindo o ticket...`,
            ephemeral: true,
          });
    
          let ticketFound = false;
    
          for (const ticketType of ticketTypes) {
         
            const ticketsSnapshot = await db.ref(`servidores/${interaction.guild.id}/tickets/${ticketType}`).once('value');
            const tickets = ticketsSnapshot.val();
    
            if (tickets) {
              
              for (const [userId, ticketData] of Object.entries(tickets)) {
                
                if (ticketData.infos.channel_id === interaction.channel.id) {
                  
                  await db.ref(`servidores/${interaction.guild.id}/tickets/${ticketType}/${userId}/infos/assumido`).update({
                    user: interaction.user.id,
                    username: interaction.user.username
                  });
    
                  const assumidoButton = new ButtonBuilder()
                    .setCustomId("assumir")
                    .setLabel(`Assumido por: ${interaction.user.username}`)
                    .setStyle(ButtonStyle.Primary)
                    .setDisabled(true);
    
                  const row = new ActionRowBuilder().addComponents(assumidoButton);
    
                  const message = await interaction.message.fetch();
                  await message.edit({
                    components: message.components.map(row => {
                      return new ActionRowBuilder().addComponents(
                        row.components.map(button => {
                          if (button.customId === "assumir") return assumidoButton;
                          return button;
                        })
                      );
                    })
                  });
    
                  await interaction.followUp({ content: `💡 Ticket assumido por: ${interaction.user} para melhorar o atendimento descreva o máximo de detalhes possível!` });
    
                  const logChannel = client.channels.cache.get(ticket.logsTicketsAssumidos);
                  if (logChannel) {
                    // Fetch user details
                    const ticketOwner = await client.users.fetch(userId);
                    await logChannel.send({
                      content: `${interaction.user} assumiu o ticket de ${ticketOwner} em: ${interaction.channel}`
                    });
                  } else {
                    console.error(`Canal de logs não encontrado: ${ticket.logsTicketsAssumidos}`);
                  }
    
                  ticketFound = true;
                  break;
                }
              }
            }
    
            if (ticketFound) break;
          }
    
          if (!ticketFound) {
            await interaction.editReply({
              content: 'Nenhum ticket correspondente encontrado.',
              ephemeral: true
            });
          }
        } catch (error) {
          console.error(`Erro ao processar a interação: ${error}`);
          await interaction.editReply({
            content: 'Houve um erro ao processar sua solicitação.',
            ephemeral: true
          });
        }
    
      } else {
        await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
      }
    }

    if (interaction.customId === "finalizar_ticket") {
      const member = await interaction.guild.members.fetch(interaction.user.id);
    
      if (hasAnyRole(member, ticket.CargosSuporte) || hasAnyRole(member, ticket.CargosVerTicket) || hasAnyRole(member, ticket.CargoVipsDonate) || hasAnyRole(member, ticket.CargoDenunciaStaff) || hasAnyRole(member, ticket.CargoRevisarPunicao)) {
        try {
          const ticketTypes = ["sup_e_duvidas", "vip_e_donate", "denuncia", "revisao_puni", "denuncias_staff"];
          const canalTranscript = interaction.channel;
          const channelId = canalTranscript.id;
    
          await interaction.reply({ content: 'Por favor, forneça um motivo para o fechamento do ticket.', ephemeral: true });
    
          const filter = response => response.author.id === interaction.user.id;
          const collectedMessages = await interaction.channel.awaitMessages({ filter, max: 1, time: 30000, errors: ['time'] });
    
          const reason = collectedMessages.first().content;
          await collectedMessages.first().delete();
    
          await interaction.followUp({ content: `Você forneceu o seguinte motivo: ${reason}`, ephemeral: true });
    
          let responsavel = { user: "N/A", username: "N/A" };
          let abertoPor = "N/A";
          let inicioTicket = "N/A";
    
          for (const ticketType of ticketTypes) {
            const ticketSnapshot = await db.ref(`servidores/${interaction.guild.id}/tickets/${ticketType}`).once('value');
            const tickets = ticketSnapshot.val();
    
            if (tickets) {
              for (const [userId, userData] of Object.entries(tickets)) {
                const channelIdInDB = userData.infos?.channel_id;
                if (channelIdInDB === channelId) {
                  responsavel = userData.infos?.assumido || { user: "N/A", username: "N/A" };
                  abertoPor = userData.infos?.user_id || "N/A";
                  inicioTicket = userData.infos?.inicio || "N/A";
    
                  await db.ref(`servidores/${interaction.guild.id}/tickets/${ticketType}/${userId}`).remove();
                  break;
                }
              }
            }
          }
    
          const totalTicketsSnapshot = await db.ref(`servidores/${interaction.guild.id}/TotalTickets`).once('value');
          let totalTickets = totalTicketsSnapshot.val() || 0;
          totalTickets += 1;
    
          await db.ref(`servidores/${interaction.guild.id}/TotalTickets`).set(totalTickets);
    
          const attachment = await transcript.createTranscript(canalTranscript, {
            limit: -1,
            returnBuffer: false,
            filename: `${canalTranscript.name}-transcript.html`,
            saveImages: true,
            footerText: 'Foram exportadas {number} mensagen{s}!',
            poweredBy: false
          });
    
          const logChannel = client.channels.cache.get(ticket.logsTranscript);
          if (logChannel) {
            let backupMsg = await logChannel.send({
              content: `Isso é apenas um backup caso o botão não esteja funcionando!`,
              files: [attachment]
            });
    
            const button = new ActionRowBuilder()
              .addComponents(
                new ButtonBuilder()
                  .setLabel('Abrir Transcript')
                  .setURL(`https://mahto.id/chat-exporter?url=${backupMsg.attachments.first()?.url}`)
                  .setStyle(ButtonStyle.Link),
                new ButtonBuilder()
                  .setLabel('Download Transcript')
                  .setURL(`${backupMsg.attachments.first()?.url}`)
                  .setStyle(ButtonStyle.Link)
              );
    
            const embed = new EmbedBuilder()
              .setTitle('🗞️ Ticket Fechado! 🗞️')
              .setColor("#008000")
              .setDescription(
                `Total de Tickets: ${totalTickets}°\n` +
                `Aberto por: ${abertoPor === "N/A" ? "Não consegui identificar quem abriu o ticket" : `<@${abertoPor}> / ${abertoPor}`}\n` +
                `Data de abertura: ${inicioTicket === "N/A" ? "Não consegui identificar a data que foi aberto" : `<t:${inicioTicket}:f>`}\n` +
                `Fechado por: <@${interaction.user.id}> / ${interaction.user.id}\n` +
                `Data do fechamento: <t:${Math.floor(Date.now() / 1000)}:f>\n` +
                `Responsável: ${responsavel.user === "N/A" ? "Ninguém assumiu esse ticket!" : `<@${responsavel.user}> / ${responsavel.user}`}\n` +
                `Motivo do fechamento: ${reason}`
              )
              .setFooter({
                text: `・${interaction.guild.name}`,
                iconURL: interaction.guild.iconURL({ dynamic: true })
              });
    
            await logChannel.send({
              embeds: [embed],
              components: [button]
            });
    
            const embedUser = new EmbedBuilder()
              .setTitle('🗞️ Ticket Fechado! 🗞️')
              .setColor("#008000")
              .setDescription(
                `Data de abertura: ${inicioTicket === "N/A" ? "Não consegui identificar a data que foi aberto" : `<t:${inicioTicket}:f>`}\n` +
                `\nFechado por: <@${interaction.user.id}> / ${interaction.user.id}\n` +
                `Responsável: ${responsavel.user === "N/A" ? "Ninguém assumiu esse ticket!" : `<@${responsavel.user}> / ${responsavel.user}`}\n` +
                `\n> **Motivo do fechamento:**\n\`\`\`${reason}\`\`\``
              )
              .setFooter({
                text: `・${interaction.guild.name}`,
                iconURL: interaction.guild.iconURL({ dynamic: true })
              });
    
            const abertoPorUser = await client.users.fetch(abertoPor);
            await abertoPorUser.send({
              embeds: [embedUser],
              components: [button]
            });
    
            // CASO QUEIRA APAGAR A MENSAGEM DO TRANSCRIPT (não recomendo, pode dar erro!)
            /*
            setTimeout(async () => {
              try {
                await backupMsg.delete();
              } catch (deleteError) {
                console.error(`Erro ao excluir a mensagem de backup: ${deleteError.message}`);
              }
            }, 10000); // 10 segundos, adicione mais se quiser (1m = 60000)
            */
    
          } else {
            console.error(`Canal de logs não encontrado: ${ticket.logsTranscript}`);
          }
    
          setTimeout(async () => {
            try {
              await interaction.channel.delete();
            } catch (error) {
              console.error(`Erro ao excluir o canal: ${error}`);
            }
          }, 10000);
        } catch (error) {
          console.error(`Erro ao processar a finalização do ticket: ${error}`);
          await interaction.editReply({
            content: 'Houve um erro ao processar sua solicitação.',
            ephemeral: true
          });
        }
      } else {
        await interaction.reply({ content: 'Você não tem permissão para usar este botão.', ephemeral: true });
      }
    }
    

    }
  }
); 