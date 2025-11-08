const client = require("..");
const { guildMemberAdd } = require("../settings/config");
const { EmbedBuilder } = require("discord.js");

client.on('guildMemberAdd', async (member) => {
    const db = client.db;
    const accountAgeLimit = 5 * 24 * 60 * 60 * 1000; // 5 dias
    const accountAge = Date.now() - member.user.createdTimestamp;

    // Obter a lista de usuários aprovados do banco de dados
    const approvedSnapshot = await db.ref(`servidores/${member.guild.id}/usuariosAprovados`).once('value');
    const approvedUsers = approvedSnapshot.val() ? Object.keys(approvedSnapshot.val()) : [];

    // Verificar se o usuário está na lista de aprovados
    if (approvedUsers.includes(member.user.id)) {
        return; // Usuário está aprovado, não faz nada
    }

    // Verificar a idade da conta
    if (accountAge < accountAgeLimit) {
        // Enviar mensagem para o canal de logs
        const logChannel = client.channels.cache.get(`${guildMemberAdd.logs}`);
        if (logChannel) {
            await logChannel.send(`Usuário ${member.user.tag} foi removido por ter uma conta muito nova.`).catch(error => {
                console.error('Erro ao enviar a mensagem de log:', error);
            });
        } else {
            console.error('Canal de logs não encontrado.');
        }

        // Enviar mensagem privada para o membro
        const embed = new EmbedBuilder()
            .setTitle(`Verificação de contas recentes!`)
            .setDescription(`Olá,\n\nNosso servidor conta com um sistema que barra contas recém criadas!\n\nE você foi expulso do mesmo por isso, sugiro que entre na sua conta original!`)
            .setFooter({
                text: `・Sistema de verificação de contas recém criadas by o0cafe (793310332172238849)`,
                iconURL: member.guild.iconURL({ dynamic: true })
            });

        await member.send({ embeds: [embed] }).catch(e => {
            console.log(`O ${member.user} está impossibilitado de receber mensagem!`);
        });

        // Expulsar o membro
        await member.kick(`Sistema de AutoProteção - ${member.user.tag} era muito novo (-5d)`);
    }
});