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

    // ---- أمر الاختبار (اللي اشتغل عندك) ----
    if (command === 'test') {
        return message.reply('✅ البوت شغال!');
    }

    // ---- أمر تشغيل الصوت ----
    if (command === 'play') {
        if (!args[0]) return message.reply('❌ اكتب اسم الأغنية بعد !play');

        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ لازم تكون في قناة صوتية!');

        try {
            // 1. البحث عن الأغنية
            const video = await ytSearch(args.join(' '));
            if (!video || !video.url) return message.reply('❌ ما لقيت الأغنية');

            // 2. الدخول للقناة الصوتية
            const connection = joinVoiceChannel({
                channelId: voiceChannel.id,
                guildId: message.guild.id,
                adapterCreator: message.guild.voiceAdapterCreator,
            });

            // 3. تحميل الصوت وتشغيله
            const stream = ytdl(video.url, { filter: 'audioonly' });
            const resource = createAudioResource(stream);
            const player = createAudioPlayer();
            player.play(resource);
            connection.subscribe(player);

            message.reply(`🎵 الآن يشغل: **${video.title}**`);
        } catch (err) {
            console.error(err);
            message.reply('❌ حدث خطأ أثناء التشغيل (تأكد من الرابط أو اسم الأغنية)');
        }
    }

    // ---- أمر إيقاف الصوت ----
    if (command === 'stop') {
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ لازم تكون في قناة صوتية');
        
        const connection = joinVoiceChannel({
            channelId: voiceChannel.id,
            guildId: message.guild.id,
            adapterCreator: message.guild.voiceAdapterCreator,
        });
        connection.destroy();
        message.reply('⏹️ غادرت القناة الصوتية');
    }
});

client.login(process.env.TOKEN);
