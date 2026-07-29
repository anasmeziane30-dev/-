const { Client, GatewayIntentBits, ActivityType } = require('discord.js');
const { DisTube } = require('distube');
const { YouTubePlugin } = require('@distube/youtube');
const { SpotifyPlugin } = require('@distube/spotify');

// إنشاء العميل
const client = new Client({
    intents: [
        GatewayIntentBits.Guilds,
        GatewayIntentBits.GuildMessages,
        GatewayIntentBits.MessageContent,
        GatewayIntentBits.GuildVoiceStates,
    ],
});

// إعداد Distube مع المشغلات
const distube = new DisTube(client, {
    emitNewSongOnly: true,
    leaveOnStop: true,
    leaveOnFinish: true,
    leaveOnEmpty: true,
    plugins: [
        new YouTubePlugin(),
        new SpotifyPlugin({
            emitEventsAfterFetching: true,
        }),
    ],
});

// عند تشغيل البوت
client.on('ready', () => {
    console.log(`✅ البوت شغال كـ ${client.user.tag}`);
    client.user.setActivity('🎵 !play', { type: ActivityType.Listening });
});

// الاستماع للأوامر
client.on('messageCreate', async (message) => {
    if (message.author.bot) return;
    if (!message.content.startsWith('!')) return;

    const args = message.content.slice(1).trim().split(/ +/);
    const command = args.shift().toLowerCase();

    if (command === 'play') {
        if (!args[0]) return message.reply('❌ اكتب اسم الأغنية أو الرابط');
        const voiceChannel = message.member.voice.channel;
        if (!voiceChannel) return message.reply('❌ لازم تكون في قناة صوتية');

        try {
            await distube.play(voiceChannel, args.join(' '), {
                member: message.member,
                textChannel: message.channel,
            });
            message.reply(`🎵 جاري تشغيل: **${args.join(' ')}**`);
        } catch (err) {
            console.error(err);
            message.reply('❌ حدث خطأ أثناء التشغيل');
        }
    }

    if (command === 'skip') {
        const queue = distube.getQueue(message.guild.id);
        if (!queue) return message.reply('❌ ما فيه شي يشغل');
        await distube.skip(message.guild.id);
        message.reply('⏭️ تخطيت الأغنية');
    }

    if (command === 'stop') {
        const queue = distube.getQueue(message.guild.id);
        if (!queue) return message.reply('❌ ما فيه شي يشغل');
        await distube.stop(message.guild.id);
        message.reply('⏹️ أوقفت التشغيل');
    }

    if (command === 'queue') {
        const queue = distube.getQueue(message.guild.id);
        if (!queue) return message.reply('❌ ما فيه شي يشغل');
        const q = queue.songs.map((song, i) => `${i + 1}. **${song.name}** - ${song.formattedDuration}`).join('\n');
        message.reply(`📋 قائمة التشغيل:\n${q}`);
    }
});

// أحداث Distube
distube.on('playSong', (queue, song) => {
    queue.textChannel.send(`🎵 الآن يشغل: **${song.name}** - \`${song.formattedDuration}\``);
});

distube.on('addSong', (queue, song) => {
    queue.textChannel.send(`📥 تمت الإضافة: **${song.name}** - \`${song.formattedDuration}\``);
});

distube.on('error', (channel, error) => {
    console.error(error);
    if (channel) channel.send('❌ حدث خطأ في التشغيل');
});

// تسجيل الدخول
client.login(process.env.TOKEN);
