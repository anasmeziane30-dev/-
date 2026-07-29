const { Client, GatewayIntentBits } = require('discord.js');
const { joinVoiceChannel, createAudioPlayer, createAudioResource } = require('@discordjs/voice');
const ytdl = require('ytdl-core');
const ytSearch = require('yt-search');

const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates
    ]
});

client.on('ready', () => {
    console.log(`✅ البوت شغال كـ ${client.user.tag}`);
});

client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith('!')) return;

    const args = message.content.slice(1).trim().split(' ');
    const command = args.shift().toLowerCase();

    if (command === 'play') {
        if (!args[0]) return message.reply('❌ اكتب اسم الأغنية');
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ لازم تكون في قناة صوتية');

        try {
            const video = await ytSearch(args.join(' '));
            if (!video) return message.reply('❌ ما لقيت الأغنية');

            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
            });

            const stream = ytdl(video.url, { filter: 'audioonly' });
            const resource = createAudioResource(stream);
            const player = createAudioPlayer();
            player.play(resource);
            connection.subscribe(player);

            message.reply(`🎵 يشغل: **${video.title}**`);
        } catch (err) {
            console.error(err);
            message.reply('❌ حدث خطأ');
        }
    }

    if (command === 'stop') {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ لازم تكون في قناة صوتية');
        const connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator,
        });
        connection.destroy();
        message.reply('⏹️ توقفت');
    }
});

client.login(process.env.TOKEN);
